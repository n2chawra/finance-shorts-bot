"""Country outlines as flat rigid shapes for the physics kit.

Reads renderer/physics/countries.json (Natural Earth 1:50m, exported once by export_shapes.py; never the
network), projects a country with an azimuthal equal-area projection centred on it (true areas and nearly true
shapes, the same projection `Lift` in remotion/src/flat/map.tsx uses), and gives its area, centre of mass,
second moments and convex hull. Units: kilometres, x east, y north.
"""
from __future__ import annotations

import json
import math
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

DATA = Path(__file__).resolve().parent/"countries.json"
R_EARTH = 6371.0088   # km, mean radius

Pt = tuple[float, float]
Ring = list[Pt]

# what scripts and lines call a country -> Natural Earth's name (as renderer/remotion.py FLAG_ALIASES)
ALIASES = {"usa": "United States of America", "us": "United States of America", "united states": "United States of America",
           "america": "United States of America", "uk": "United Kingdom", "britain": "United Kingdom",
           "czech republic": "Czechia", "bosnia and herzegovina": "Bosnia and Herz.", "drc": "Dem. Rep. Congo",
           "dr congo": "Dem. Rep. Congo", "central african republic": "Central African Rep.",
           "dominican republic": "Dominican Rep.", "south sudan": "S. Sudan", "ivory coast": "Côte d'Ivoire",
           "equatorial guinea": "Eq. Guinea", "north macedonia": "Macedonia", "eswatini": "eSwatini"}


@lru_cache(maxsize=1)
def _all() -> dict[str, list[list[list[float]]]]:
    return json.loads(DATA.read_text(encoding="utf-8"))["countries"]


def names() -> list[str]:
    return list(_all())


def natural_earth_name(name: str) -> str:
    """The Natural Earth name for `name` (case-insensitive, a few common aliases); ValueError if none."""
    table = _all()
    low = name.strip().lower()
    for n in table:
        if n.lower() == low:
            return n
    alias = ALIASES.get(low)
    if alias and alias in table:
        return alias
    close = [n for n in table if low[:4] and n.lower().startswith(low[:4])]
    raise ValueError(f"physics: no country {name!r} in Natural Earth's 1:50m outlines"
                     + (f"; did you mean {', '.join(close[:5])}?" if close else " (names are Natural Earth's: 'Bosnia and Herz.', 'Dem. Rep. Congo')"))


def slug(name: str) -> str:
    """A placeholder-safe key: "Bosnia and Herz." -> "bosnia_and_herz"."""
    s = "".join(c if c.isalnum() and c.isascii() else "_" for c in name.lower())
    s = "_".join(p for p in s.split("_") if p)
    return s if s and s[0].isalpha() else f"c_{s}"


def _ring_area(r: Ring) -> float:
    return sum(a[0]*b[1] - b[0]*a[1] for a, b in zip(r, r[1:] + r[:1]))/2


def _project(lon: float, lat: float, lon0: float, lat0: float) -> Pt:
    l, p, p0 = math.radians(((lon - lon0 + 540) % 360) - 180), math.radians(lat), math.radians(lat0)
    c = 1 + math.sin(p0)*math.sin(p) + math.cos(p0)*math.cos(p)*math.cos(l)
    k = math.sqrt(2/max(c, 1e-12))
    return (R_EARTH*k*math.cos(p)*math.sin(l), R_EARTH*k*(math.cos(p0)*math.sin(p) - math.sin(p0)*math.cos(p)*math.cos(l)))


@dataclass(frozen=True)
class Shape:
    name: str
    rings: list[Ring]          # km, CCW, in the projection centred on (lon0, lat0)
    lon0: float
    lat0: float
    area: float                # km²
    com: Pt                    # centre of mass (a flat cut-out of even thickness), km
    ixx: float                 # ∫y² dA about the centre of mass
    iyy: float                 # ∫x² dA
    ixy: float                 # ∫xy dA

    @property
    def diameter(self) -> float:
        """The diameter of a circle of the same area (km): the shape's size."""
        return 2*math.sqrt(self.area/math.pi)

    def project(self, lon: float, lat: float) -> Pt:
        return _project(lon, lat, self.lon0, self.lat0)


def outline(name: str, parts: str = "main") -> Shape:
    """A country as a flat shape: `parts` "main" (its biggest polygon, the mainland: a cut-out is one piece) or
    "all" (every polygon the export kept, held together rigidly)."""
    nm = natural_earth_name(name)
    if parts not in ("main", "all"):
        raise ValueError("physics: parts is \"main\" or \"all\"")
    rings_ll = _all()[nm]
    if parts == "main":
        rings_ll = [max(rings_ll, key=lambda r: abs(_ring_area([(p[0], p[1]) for p in r])))]
    # a first centre: the biggest ring's middle, longitudes unwrapped round its first point (Russia, Fiji)
    big = max(rings_ll, key=lambda r: abs(_ring_area([(p[0], p[1]) for p in r])))
    ref = big[0][0]
    lon0 = sum(((p[0] - ref + 540) % 360) - 180 + ref for p in big)/len(big)
    lat0 = sum(p[1] for p in big)/len(big)
    for _ in range(2):   # re-centre on the projected centre of mass, so the projection is true round the shape
        rings = [[_project(p[0], p[1], lon0, lat0) for p in r] for r in rings_ll]
        rings = [r if _ring_area(r) > 0 else r[::-1] for r in rings]
        a, cx, cy, *_ = _moments(rings)
        lon0, lat0 = _inverse(cx, cy, lon0, lat0)
    rings = [[_project(p[0], p[1], lon0, lat0) for p in r] for r in rings_ll]
    rings = [r if _ring_area(r) > 0 else r[::-1] for r in rings]
    a, cx, cy, ixx, iyy, ixy = _moments(rings)
    return Shape(nm, rings, lon0, lat0, a, (cx, cy), ixx - a*cy*cy, iyy - a*cx*cx, ixy - a*cx*cy)


def _inverse(x: float, y: float, lon0: float, lat0: float) -> tuple[float, float]:
    rho = math.hypot(x, y)
    if rho < 1e-9:
        return lon0, lat0
    c = 2*math.asin(min(1.0, rho/(2*R_EARTH)))
    p0 = math.radians(lat0)
    lat = math.asin(math.cos(c)*math.sin(p0) + y*math.sin(c)*math.cos(p0)/rho)
    lon = math.radians(lon0) + math.atan2(x*math.sin(c), rho*math.cos(p0)*math.cos(c) - y*math.sin(p0)*math.sin(c))
    return ((math.degrees(lon) + 540) % 360) - 180, math.degrees(lat)


def _moments(rings: list[Ring]) -> tuple[float, float, float, float, float, float]:
    """Area, centroid and second moments about the origin (∫y², ∫x², ∫xy) of disjoint CCW rings."""
    a = cx = cy = ixx = iyy = ixy = 0.0
    for r in rings:
        for (x0, y0), (x1, y1) in zip(r, r[1:] + r[:1]):
            c = x0*y1 - x1*y0
            a += c/2
            cx += (x0 + x1)*c/6
            cy += (y0 + y1)*c/6
            ixx += (y0*y0 + y0*y1 + y1*y1)*c/12
            iyy += (x0*x0 + x0*x1 + x1*x1)*c/12
            ixy += (x0*y1 + 2*x0*y0 + 2*x1*y1 + x1*y0)*c/24
    if a <= 0:
        raise ValueError("physics: a shape with no area")
    return a, cx/a, cy/a, ixx, iyy, ixy


def hull(points: list[Pt]) -> list[Pt]:
    """Convex hull, counter-clockwise (Andrew's monotone chain)."""
    pts = sorted(set(points))
    if len(pts) < 3:
        return pts

    def cross(o: Pt, a: Pt, b: Pt) -> float:
        return (a[0] - o[0])*(b[1] - o[1]) - (a[1] - o[1])*(b[0] - o[0])
    lower: list[Pt] = []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)
    upper: list[Pt] = []
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)
    return lower[:-1] + upper[:-1]


def simplify(ring: Ring, tol: float) -> Ring:
    """Douglas-Peucker on a closed ring (for drawing: the shape Remotion draws is the one the sim used, thinned)."""
    if len(ring) < 8:
        return ring
    # split at the point farthest from the first, so the closed ring keeps both halves
    far = max(range(len(ring)), key=lambda i: (ring[i][0] - ring[0][0])**2 + (ring[i][1] - ring[0][1])**2)
    out: list[Pt] = []
    for part in (ring[:far + 1], ring[far:] + ring[:1]):
        keep = [False]*len(part)
        keep[0] = keep[-1] = True
        stack = [(0, len(part) - 1)]
        while stack:
            a, b = stack.pop()
            (ax, ay), (bx, by) = part[a], part[b]
            dx, dy = bx - ax, by - ay
            n = math.hypot(dx, dy)
            best, d_best = -1, -1.0
            for i in range(a + 1, b):
                px, py = part[i]
                d = abs(dy*(px - ax) - dx*(py - ay))/n if n else math.hypot(px - ax, py - ay)
                if d > d_best:
                    best, d_best = i, d
            if d_best > tol:
                keep[best] = True
                stack += [(a, best), (best, b)]
        out += [p for p, k in zip(part, keep) if k][:-1]
    return out
