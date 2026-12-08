"""Build the flat kit's disputed areas (remotion/src/flat/data/disputed.json) from Natural Earth (public domain,
naturalearthdata.com, v5.1): ne_10m_admin_0_disputed_areas plus the breakaway regions in
ne_50m_admin_0_breakaway_disputed_areas that the 10m file lacks. Used by `ClaimZone` (remotion/src/flat/claims.tsx) for
the geography channel's war_contested Shorts: each area keeps Natural Earth's note ("Admin. by India; Claimed by
China"), parsed into who administers it and who claims it, so a video labels each side's claim from the data.

Left out on purpose: the areas of the Israeli-Palestinian conflict (Gaza, the West Bank, East Jerusalem and its
no-man's-land pieces), whose maps are religious and ethnic conflict maps the channel never draws (its profile, war rules).

Pure Python (no shapely): rings simplified with Douglas-Peucker at TOL degrees, coordinates rounded to 3 decimals,
outer rings turned clockwise and holes anticlockwise (d3-geo reads a ring the other way round as the whole globe
minus the shape).

Usage: python scripts/build_disputed_areas.py <dir with the two .geojson files>
  (from https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/<name>.geojson)
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
OUT = Path(__file__).resolve().parents[1]/"remotion/src/flat/data/disputed.json"
TOL = 0.01
SKIP = {"Gaza", "West Bank", "East Jerusalem", "No Man's Land (Fort Latrun)", "No Man's Land (Jerusalem)", "Mount Scopus"}
SKIP_IDS = {"B91"}   # Natural Earth's "Israel" piece of the same set
# Natural Earth's short forms in its notes, written out
PARTY = {"U.K": "United Kingdom", "U.K.": "United Kingdom", "U.S.A": "United States", "U.S.A.": "United States",
         "Azer.": "Azerbaijan", "Azer": "Azerbaijan", "UAE": "United Arab Emirates",
         "American Samoa for U.S.A": "United States", "New Caledonia for France": "France"}


def simplify(pts: list[list[float]], tol: float) -> list[list[float]]:
    """Douglas-Peucker on a ring (first == last), iterative."""
    if len(pts) < 5:
        return pts
    keep = [False]*len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (ax, ay), (bx, by) = pts[a][:2], pts[b][:2]
        dx, dy = bx - ax, by - ay
        n2 = dx*dx + dy*dy
        best, idx = -1.0, -1
        for i in range(a + 1, b):
            px, py = pts[i][:2]
            if n2 == 0:
                d = (px - ax)**2 + (py - ay)**2
            else:
                t = max(0.0, min(1.0, ((px - ax)*dx + (py - ay)*dy)/n2))
                d = (px - ax - t*dx)**2 + (py - ay - t*dy)**2
            if d > best:
                best, idx = d, i
        if idx >= 0 and best > tol*tol:
            keep[idx] = True
            stack += [(a, idx), (idx, b)]
    out = [p for p, k in zip(pts, keep) if k]
    if len(out) < 4:   # a tiny island: keep its shape rather than lose it
        step = max(1, len(pts)//4)
        out = pts[::step] + [pts[-1]]
    return out


def area(ring: list[list[float]]) -> float:
    return sum(ring[i][0]*ring[i + 1][1] - ring[i + 1][0]*ring[i][1] for i in range(len(ring) - 1))/2


def polygon(rings: list) -> list:
    out = []
    for i, r in enumerate(rings):
        s = [[round(x, 3), round(y, 3)] for x, y, *_ in simplify(r, TOL)]
        if len(s) < 4:
            continue
        clockwise = area(s) < 0
        if (i == 0) != clockwise:   # outer clockwise, holes anticlockwise
            s.reverse()
        out.append(s)
    return out


def geometry(g: dict) -> dict | None:
    polys = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
    out = [p for p in (polygon(p) for p in polys) if p]
    if not out:
        return None
    return {"type": "Polygon", "coordinates": out[0]} if len(out) == 1 else {"type": "MultiPolygon", "coordinates": out}


def parties(note: str) -> tuple[str | None, list[str]]:
    """'Admin. by India; Claimed by China' -> ('India', ['China']); 'Claimed by A, B, and C' -> (None, [A, B, C])."""
    admin = None
    m = re.search(r"(?:Admin\.?|Admin)\s+by\s+([^;]+)", note, re.I)
    if m:
        admin = m.group(1).strip().rstrip(".")
    elif re.search(r"Self admin", note, re.I):
        admin = "self"
    claims: list[str] = []
    m = re.search(r"Claimed by\s+(.+?)(?:;|$)", note, re.I)
    if m:
        claims = [c.strip().removeprefix("the ").strip() for c in re.split(r",\s*(?:and\s+)?|\s+and\s+", m.group(1)) if c.strip()]
    fix = lambda x: PARTY.get(x, PARTY.get(x.rstrip("."), x))
    return (fix(admin) if admin else None), [fix(c) for c in claims]


def main() -> None:
    feats = []
    seen = set()
    for fname, kind in (("ne_10m_admin_0_disputed_areas", "disputed"), ("ne_50m_admin_0_breakaway_disputed_areas", "breakaway")):
        for f in json.loads((SRC/f"{fname}.geojson").read_text(encoding="utf-8"))["features"]:
            p = f["properties"]
            fid, name = p.get("BRK_A3"), (p.get("BRK_NAME") or p.get("NAME") or "").replace("\ufeff", "").strip()
            if fid in seen or name in SKIP or fid in SKIP_IDS or not f.get("geometry"):
                continue
            g = geometry(f["geometry"])
            if not g:
                continue
            note = p.get("NOTE_BRK") or ""
            admin, claims = parties(note)
            feats.append({"id": fid, "name": name, "sovereign": p.get("SOVEREIGNT"), "note": note,
                          "admin": admin, "claimedBy": claims, "kind": kind, "geometry": g})
            seen.add(fid)
    feats.sort(key=lambda x: x["id"])
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({
        "credit": "Made with Natural Earth (public domain): ne_10m_admin_0_disputed_areas, ne_50m_admin_0_breakaway_disputed_areas, v5.1",
        "features": feats}, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    print(f"{len(feats)} areas, {OUT.stat().st_size//1024} KB -> {OUT}")


if __name__ == "__main__":
    main()
