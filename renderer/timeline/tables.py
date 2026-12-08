"""Sourced data tables: one value per country, for a map that colours every country (2026-12-08, the geography
channel's `your_country` Shorts: "every country on one map, find yours").

A script may carry `tables`, each a published table copied from its source the way a sourced fact is:

    "tables": [{"name": "leader", "label": "Longest-serving leader, years", "unit": "count", "as_of": "2025-01-01",
                "source": "…", "url": "https://…", "values": {"India": 17, "Canada": 15, …}, "bins": 5}]

`values` maps Natural Earth country names (the names the map draws: "United States of America", "Bosnia and Herz.")
to a number (a figure) or to a word without digits (a category: "left", "right"). A beat's params pull a table with
`"@table.<name>"` (the maths' "@name.key" syntax: build.py resolves it like a maths value), and Remotion gets it as data,
never typed in a .tsx:

    {"name", "label", "unit", "source", "as_of",
     "values": {country: number | word},
     "text":   {country: "17"}            every value as the screen shows it (renderer.engine.formatting.fact_value),
     "bins":   [{"lo", "hi", "label"}]    `bins` (2..7, default 5) quantile classes with code-made labels ("under 5",
                                           "5–10", "20+"); a category table has none,
     "cats":   ["left", "right"]          a category table's words, in first-seen order,
     "rank":   [country, …]}              numeric tables only: largest first.

Bin edges are computed here (quantiles, rounded to two significant figures), never typed. The table's source joins
the video's "Data: …" line like a fact's.
"""
from __future__ import annotations

import json
import math
import re
from pathlib import Path

from renderer.engine.formatting import fact_value

TABLE_KEYS = ("name", "label", "unit", "as_of", "source", "url", "values")
_NAME = re.compile(r"^[a-z][a-z0-9_]*$")
_WORLD = Path(__file__).resolve().parents[2]/"remotion"/"node_modules"/"world-atlas"/"countries-50m.json"


def map_names() -> set[str]:
    """The country names the flat kit's map draws (world-atlas 50m, Natural Earth); empty when not installed."""
    try:
        topo = json.loads(_WORLD.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return set()
    return {g["properties"]["name"] for g in topo["objects"]["countries"]["geometries"] if g.get("properties")}


def _nice(v: float) -> float:
    """A bin edge rounded to two significant figures (a legend reads "under 2.5", not "under 2.4731")."""
    if v == 0 or not math.isfinite(v):
        return 0.0
    mag = 10 ** (math.floor(math.log10(abs(v))) - 1)
    return round(v / mag) * mag


def bins(values: list[float], n: int, unit: str, currency: str) -> list[dict]:
    """`n` classes over the values: quantile edges, rounded, duplicates merged; labels made by fact_value."""
    xs = sorted(values)
    if not xs:
        return []
    lo, hi = xs[0], xs[-1]
    edges: list[float] = []
    for i in range(1, n):
        q = xs[min(len(xs) - 1, max(0, round(i * len(xs) / n) - 1))]
        e = _nice(q)
        if unit == "year":
            e = float(round(e))
        if lo < e < hi and (not edges or e > edges[-1]):
            edges.append(e)
    fmt = lambda v: fact_value(v, unit, currency)
    out: list[dict] = []
    bounds = [lo, *edges, hi]
    for i in range(len(bounds) - 1):
        a, b = bounds[i], bounds[i + 1]
        if len(bounds) == 2:
            label = f"{fmt(a)}–{fmt(b)}"
        elif i == 0:
            label = f"under {fmt(b)}"
        elif i == len(bounds) - 2:
            label = f"{fmt(a)}+"
        else:
            label = f"{fmt(a)}–{fmt(b)}"
        out.append({"lo": a, "hi": b, "label": label})
    return out


def tables(script: dict, currency: str) -> tuple[dict[str, dict], list[str], list[str]]:
    """The script's tables as {name: payload}, their sources and their as_of dates. Raises on a bad table."""
    out: dict[str, dict] = {}
    sources: list[str] = []
    dates: list[str] = []
    known = map_names()
    for i, t in enumerate(script.get("tables") or []):
        where = f"tables[{i}]"
        missing = [k for k in TABLE_KEYS if k not in t]
        if missing:
            raise ValueError(f"{where} needs {', '.join(missing)}")
        name = str(t["name"])
        if not _NAME.match(name) or name in out:
            raise ValueError(f"{where}.name must be a unique lower-case id (\"leader\", \"drive_side\"), not {name!r}")
        if not str(t["url"]).startswith("http"):
            raise ValueError(f"{where}.url must be the source's address")
        vals = t["values"]
        if not isinstance(vals, dict) or not vals:
            raise ValueError(f"{where}.values maps country names to their values")
        if known and (bad := sorted(k for k in vals if k not in known)):
            raise ValueError(f"{where}.values: not a country name the map draws: {', '.join(bad[:8])} "
                             f"(Natural Earth names: \"United States of America\", \"United Kingdom\", \"Dem. Rep. Congo\")")
        nums = {k: v for k, v in vals.items() if isinstance(v, (int, float)) and not isinstance(v, bool)}
        words = {k: v for k, v in vals.items() if isinstance(v, str)}
        if len(nums) + len(words) != len(vals) or (nums and words):
            raise ValueError(f"{where}.values are all numbers (a figure per country) or all words (a category per country)")
        if any(re.search(r"[0-9₹$£€]", w) for w in words.values()):
            raise ValueError(f"{where}.values: a category is a word without digits; a figure is a number")
        unit = str(t["unit"])
        cur = t.get("currency") or currency
        payload: dict = {"name": name, "label": str(t["label"]), "unit": unit, "source": str(t["source"]), "as_of": str(t["as_of"]),
                         "values": dict(vals)}
        if nums:
            n = int(t.get("bins", 5))
            if not 2 <= n <= 7:
                raise ValueError(f"{where}.bins is how many colour classes, 2 to 7")
            payload["text"] = {k: fact_value(float(v), unit, cur) for k, v in nums.items()}
            payload["bins"] = bins([float(v) for v in nums.values()], n, unit, cur)
            payload["rank"] = sorted(nums, key=lambda k: (-float(nums[k]), k))
        else:
            payload["text"] = dict(words)
            payload["cats"] = list(dict.fromkeys(words.values()))
        out[name] = payload
        if t["source"] not in sources:
            sources.append(str(t["source"]))
        dates.append(str(t["as_of"]))
    return out, sources, dates


def as_results(payloads: dict[str, dict]) -> dict[str, dict]:
    """The tables as a maths-like result named "table", so "@table.<name>" resolves through build._resolve."""
    return {"table": {"values": dict(payloads), "series": {}}} if payloads else {}
