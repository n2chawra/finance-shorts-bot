"""Export Natural Earth's country outlines (public domain) for the physics kit, once, into the committed
renderer/physics/countries.json, so the renderer reads the shapes from the repo and never the network.

Source: world-atlas 2.0.2's countries-50m.json (the same Natural Earth 1:50m outlines remotion/src/flat/map.tsx
draws), installed under remotion/node_modules by `npm ci`. Each country keeps its polygons' outer rings only (a
cut-out has no holes), simplified to 0.015° (about 1.5 km), islands under 1% of its biggest polygon left out, and rounded to 3 decimals.

    python -m renderer.physics.export_shapes        # rewrites renderer/physics/countries.json
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT/"remotion"/"node_modules"/"world-atlas"/"countries-50m.json"
OUT = Path(__file__).resolve().parent/"countries.json"
TOLERANCE = 0.015   # degrees
MIN_PART = 0.01     # an island smaller than 1% of the country's biggest polygon is left out


def _arcs(topo: dict) -> list[list[tuple[float, float]]]:
    (sx, sy), (tx, ty) = topo["transform"]["scale"], topo["transform"]["translate"]
    out = []
    for arc in topo["arcs"]:
        x = y = 0
        pts = []
        for dx, dy in arc:
            x, y = x + dx, y + dy
            pts.append((x*sx + tx, y*sy + ty))
        out.append(pts)
    return out


def _ring(ids: list[int], arcs: list[list[tuple[float, float]]]) -> list[tuple[float, float]]:
    pts: list[tuple[float, float]] = []
    for i in ids:
        a = arcs[i] if i >= 0 else arcs[~i][::-1]
        pts.extend(a if not pts else a[1:])
    return pts


def _dp(pts: list[tuple[float, float]], tol: float) -> list[tuple[float, float]]:
    """Douglas-Peucker, iterative (long coasts would blow the recursion limit)."""
    if len(pts) < 4:
        return pts
    keep = [False]*len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (ax, ay), (bx, by) = pts[a], pts[b]
        dx, dy = bx - ax, by - ay
        n = (dx*dx + dy*dy) ** 0.5
        far, best = -1.0, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            d = abs(dy*(px - ax) - dx*(py - ay))/n if n else ((px - ax)**2 + (py - ay)**2) ** 0.5
            if d > far:
                far, best = d, i
        if far > tol:
            keep[best] = True
            stack += [(a, best), (best, b)]
    return [p for p, k in zip(pts, keep) if k]


def _area(ring: list[list[float]]) -> float:
    return abs(sum(a[0]*b[1] - b[0]*a[1] for a, b in zip(ring, ring[1:] + ring[:1])))/2


def export() -> dict[str, list[list[list[float]]]]:
    topo = json.loads(SOURCE.read_text(encoding="utf-8"))
    arcs = _arcs(topo)
    out: dict[str, list[list[list[float]]]] = {}
    for g in topo["objects"]["countries"]["geometries"]:
        name = (g.get("properties") or {}).get("name")
        if not name or g.get("type") not in ("Polygon", "MultiPolygon"):
            continue
        polys = [g["arcs"]] if g["type"] == "Polygon" else g["arcs"]
        rings = []
        for poly in polys:
            ring = _dp(_ring(poly[0], arcs), TOLERANCE)
            if len(ring) >= 4:
                rings.append([[round(x, 3), round(y, 3)] for x, y in ring])
        sizes = [_area(r) for r in rings]
        rings = [r for r, a in zip(rings, sizes) if a >= MIN_PART*max(sizes, default=0)]
        if rings:
            out[name] = rings
    return dict(sorted(out.items()))


def main() -> None:
    data = export()
    OUT.write_text(json.dumps({"source": "Natural Earth 1:50m via world-atlas 2.0.2 (public domain)", "countries": data},
                              separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
    print(f"{len(data)} countries -> {OUT} ({OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
