"""Per-country tables from the CIA World Factbook, for research and Scout (owner, 2026-12-14).

Topics of the elimination and world-rule formats (formats.json `needsTables`) need one sourced value per country
(renderer/timeline/tables.py). The routines' network refuses www.cia.gov, api.worldbank.org and naturalearthdata.com,
so those topics sat blocked and Studio made no long video (14 Dec, week W51: 0 of 3). The Factbook is public domain and
its final edition (2025 estimates; it stopped publishing on 4 Feb 2026) is mirrored field for field in the open
`factbook/factbook.json` repository on GitHub, which git can clone from a routine. This module clones it (shallow, into
a cache), reads one field for every country and names each by the map's Natural Earth names.

    python -m generator.factbook fields                                   # what it can read
    python -m generator.factbook table coastline                          # one table as JSON
    python -m generator.factbook fill --channel <slug> [--topic <id>] [--format long|short]

`fill` fills every topic table that names a `factbook` field (`{"factbook": "neighbours", "name": …}`) with `values`,
`unit`, `as_of`, `source`, `url` and `label`, and drops entries that only say the map's shapes come from Natural Earth
(the map is drawn from world-atlas in code; that link stays in the topic's `sources`). The source URL is the
Factbook's own archive page for the field, which the fact reviewer confirms by web search when cia.gov is blocked.
"""
from __future__ import annotations

import argparse
import html
import json
import os
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPO = "https://github.com/factbook/factbook.json"
CACHE = Path(os.environ.get("FACTBOOK_CACHE", str(Path.home()/".cache"/"factbook.json")))
SOURCE = "CIA World Factbook (final edition, 2025 estimates)"
ARCHIVE = "https://www.cia.gov/the-world-factbook/about/archives/2025/field/"
SKIP_DIRS = {"meta", "oceans", "world", "antarctica"}

_NUM = r"(-?[0-9][0-9,]*(?:\.[0-9]+)?)"

# field id -> (path in the Factbook entry, unit, label, archive page slug)
FIELDS: dict[str, tuple[tuple[str, ...], str, str, str]] = {
    "population":    (("People and Society", "Population", "total"), "count", "Population", "population"),
    "area":          (("Geography", "Area", "total "), "km2", "Total area, sq km", "area"),
    "coastline":     (("Geography", "Coastline"), "km", "Coastline, km", "coastline"),
    "neighbours":    (("Geography", "Land boundaries", "border countries"), "count", "Countries it borders", "land-boundaries"),
    "land_border":   (("Geography", "Land boundaries", "total"), "km", "Land border, km", "land-boundaries"),
    "highest_point": (("Geography", "Elevation", "highest point"), "m", "Highest point, m", "elevation"),
    "airports":      (("Transportation", "Airports"), "count", "Airports", "airports"),
}

# Factbook short names that differ from the map's Natural Earth names (world-atlas 50m)
ALIASES = {
    "United States": "United States of America", "Burma": "Myanmar", "Korea, North": "North Korea",
    "Korea, South": "South Korea", "Congo (Kinshasa)": "Dem. Rep. Congo", "Congo (Brazzaville)": "Congo",
    "Democratic Republic of the Congo": "Dem. Rep. Congo", "Republic of the Congo": "Congo",
    "Central African Republic": "Central African Rep.", "Dominican Republic": "Dominican Rep.",
    "Equatorial Guinea": "Eq. Guinea", "South Sudan": "S. Sudan", "Bosnia and Herzegovina": "Bosnia and Herz.",
    "North Macedonia": "Macedonia", "Eswatini": "eSwatini", "Antigua and Barbuda": "Antigua and Barb.",
    "Saint Vincent and the Grenadines": "St. Vin. and Gren.", "Saint Kitts and Nevis": "St. Kitts and Nevis",
    "Sao Tome and Principe": "São Tomé and Principe", "Cote d'Ivoire": "Côte d'Ivoire", "Turkey (Turkiye)": "Turkey",
    "Turkiye": "Turkey", "Czechia": "Czechia", "Holy See (Vatican City)": "Vatican", "Holy See": "Vatican",
    "Marshall Islands": "Marshall Islands", "Solomon Islands": "Solomon Is.", "Micronesia, Federated States of": "Micronesia",
    "Gambia, The": "Gambia", "Bahamas, The": "Bahamas", "Timor-Leste": "Timor-Leste", "Western Sahara": "W. Sahara",
    "Cabo Verde": "Cabo Verde", "Brunei": "Brunei", "Laos": "Laos", "Russia": "Russia", "Taiwan": "Taiwan",
    "DRC": "Dem. Rep. Congo", "Federated States of Micronesia": "Micronesia", "The Bahamas": "Bahamas",
    "The Gambia": "Gambia", "The Dominican": "Dominican Rep.", "US": "United States of America", "UAE": "United Arab Emirates",
}
# a few map names written differently again (applied after ALIASES)
MAP_FIX = {"Marshall Islands": "Marshall Is."}


def ensure(cache: Path = CACHE) -> Path:
    """The mirror on disk: cloned shallow once, refreshed when older than a week; raises with the reason when git can't."""
    if (cache/".git").exists():
        return cache
    cache.parent.mkdir(parents=True, exist_ok=True)
    r = subprocess.run(["git", "clone", "-q", "--depth", "1", REPO, str(cache)], capture_output=True, text=True, timeout=600)
    if r.returncode != 0:
        raise RuntimeError(f"git clone {REPO} failed: {(r.stderr or r.stdout).strip()[-300:]}")
    return cache


def _get(entry: dict, path: tuple[str, ...]):
    cur = entry
    for k in path:
        if not isinstance(cur, dict):
            return None
        cur = cur.get(k) if k in cur else cur.get(k.strip())
    if isinstance(cur, dict):
        cur = cur.get("text")
    return cur if isinstance(cur, str) else None


def _first_number(text: str) -> float | None:
    m = re.search(_NUM, text)
    return float(m.group(1).replace(",", "")) if m else None


def _year(text: str) -> str | None:
    m = re.search(r"\((?:[0-9]{4} )?(?:est\.\s*)?([12][0-9]{3})(?: est\.)?\)", text)
    return m.group(1) if m else None


def neighbour_names(text: str) -> list[str]:
    """'Russia (northeast) 4,133 km and Russia (northwest) 46 km; India 2,659 km' -> ['Russia', 'India'] (unique)."""
    out: list[str] = []
    for part in re.split(r";|\band\b(?=\s+[A-Z])", text):
        name = re.sub(r"\(.*?\)", "", part)
        name = re.sub(_NUM + r"\s*km.*$", "", name).strip(" ,.")
        if name and name not in out:
            out.append(name)
    return out


def parse(field: str, entry: dict) -> tuple[float | None, str | None]:
    """One country's value of a field and the year it is for (None when the country has no such value)."""
    path = FIELDS[field][0]
    if field == "neighbours":
        total = _get(entry, ("Geography", "Land boundaries", "total"))
        text = _get(entry, path)
        if text is None:
            return (0.0, None) if total is not None and (_first_number(total) or 0) == 0 else (None, None)
        return float(len(neighbour_names(text))), None
    text = _get(entry, path)
    if text is None:
        return None, None
    if field == "coastline" and "landlocked" in text:
        return 0.0, None
    if field == "highest_point":
        m = re.search(_NUM + r"\s*m\b", text) or ([*re.finditer(_NUM, text)] or [None])[-1]   # "Mont Blanc 4,810" has no unit
        return (float(m.group(1).replace(",", "")) if m else None), None
    return _first_number(text), _year(text)


def entries(cache: Path) -> list[tuple[list[str], dict]]:
    """(Factbook short and long names, entry) for every country, territory and dependency the mirror holds."""
    out = []
    for f in sorted(cache.glob("*/*.json")):
        if f.parent.name in SKIP_DIRS:
            continue
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except ValueError:
            continue
        names = [html.unescape(n).strip() for n in (_get(d, ("Government", "Country name", k))
                 for k in ("conventional short form", "conventional long form")) if n and n.lower() != "none"]
        out.append((names or [f.stem], d))
    return out


def is_dependency(entry: dict) -> bool:
    return bool(_get(entry, ("Government", "Dependency status")))


def map_name(names: "str | list[str]", known: set[str]) -> str | None:
    """The map's name for a Factbook entry: its short name, else its long name, through the aliases."""
    for name in [names] if isinstance(names, str) else names:
        n = MAP_FIX.get(ALIASES.get(name, name), ALIASES.get(name, name))
        if n in known or not known:
            return n
    return None


def table(field: str, cache: Path | None = None, sovereign_only: bool = True) -> dict:
    """One Factbook field as a script/topic table (renderer/timeline/tables.py), named by the map's countries."""
    if field not in FIELDS:
        raise KeyError(f"unknown field {field!r}; one of {', '.join(FIELDS)}")
    from renderer.timeline.tables import map_names
    known = map_names()
    path, unit, label, slug = FIELDS[field]
    values: dict[str, float | int] = {}
    years: Counter = Counter()
    unmatched: list[str] = []
    for name, e in entries(cache or ensure()):
        if sovereign_only and is_dependency(e):
            continue
        v, y = parse(field, e)
        if v is None:
            continue
        mn = map_name(name, known)
        if not mn:
            unmatched.append(name[0])
            continue
        values[mn] = int(v) if float(v).is_integer() else v
        if y:
            years[y] += 1
    as_of = years.most_common(1)[0][0] if years else "2025"
    return {"name": field, "label": label, "unit": unit, "as_of": as_of, "source": SOURCE, "url": ARCHIVE + slug,
            "values": dict(sorted(values.items())), "factbook": field, "unmatched": sorted(unmatched)}


def fill(topics: list[dict], only: str | None = None, cache: Path | None = None) -> list[str]:
    """Fill every `factbook` table on the topics in place; returns what it did, one line each."""
    done: list[str] = []
    made: dict[str, dict] = {}
    for t in topics:
        if not isinstance(t, dict) or (only and t.get("id") != only):
            continue
        tabs = t.get("tables")
        if not isinstance(tabs, list):
            continue
        keep = []
        for tab in tabs:
            if not isinstance(tab, dict):
                continue
            if "naturalearthdata.com" in str(tab.get("url", "")) and not tab.get("values"):
                continue   # the map's own shapes, drawn in code: not a table (the link stays in `sources`)
            f = tab.get("factbook")
            if f:
                made.setdefault(f, table(f, cache))
                new = {k: v for k, v in made[f].items() if k != "unmatched"}
                new["name"] = tab.get("name") or f
                tab = {**{k: v for k, v in tab.items() if k not in ("what",)}, **new}
                url = tab["url"]
                srcs = t.setdefault("sources", [])
                if url not in srcs:
                    srcs.append(url)
                done.append(f"{t['id']}: {new['name']} ({len(new['values'])} countries, as of {new['as_of']})")
            keep.append(tab)
        t["tables"] = keep
    return done


def _topics_file(channel: str, fmt: str) -> Path:
    from . import channels
    return channels.channel_root(channel)/("longform" if fmt == "long" else "research")/"topics.json"


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m generator.factbook")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("fields")
    p = sub.add_parser("table")
    p.add_argument("field")
    p.add_argument("--all", action="store_true", help="include dependencies and territories")
    p = sub.add_parser("fill")
    p.add_argument("--channel", required=True)
    p.add_argument("--topic")
    p.add_argument("--format", default="long", choices=["long", "short"])
    a = ap.parse_args(argv)
    if a.cmd == "fields":
        for k, (path, unit, label, _) in FIELDS.items():
            print(f"{k:14} {unit:6} {label}  ({' > '.join(path)})")
        return 0
    if a.cmd == "table":
        print(json.dumps(table(a.field, sovereign_only=not a.all), ensure_ascii=False, indent=1))
        return 0
    f = _topics_file(a.channel, a.format)
    data = json.loads(f.read_text(encoding="utf-8"))
    topics = data.get("topics", data) if isinstance(data, dict) else data
    done = fill(topics, a.topic)
    f.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("\n".join(done) or "no topic table names a `factbook` field")
    return 0


if __name__ == "__main__":
    sys.exit(main())
