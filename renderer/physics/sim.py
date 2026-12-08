"""Map experiments simulated in code (geography channel, `map_experiment` format, 2026-12-08): each country is a
flat rigid cut-out of its real outline (renderer/physics/shapes.py) and a small deterministic solver moves it.

  roll     every country stands on a hill (north up, its lowest point on the slope) and is let go: it tips,
           rolls or slides under gravity with friction until it stops. Result: how far each one got along the
           ground, the order, who reached the bottom.
  balance  every country is a flat plate laid on a pin at a point (its capital): it tips toward its centre of
           mass until its edge touches the floor, unless the centre of mass sits on the pin's cap. Result: how
           far the centre of mass is from the pin, the direction it tips, the tilt.

Pure Python floats, a fixed time step, no randomness except a seeded start nudge: the same inputs give the same
track and the same figures on every machine. Each country is scaled to the same size by default (`size: "equal"`,
so shape decides, as in the videos people watch), or kept at its true size (`size: "true"`).

`run(m)` takes a maths entry (`kind: "physics"`) and returns the maths result: values, figures (the only way a
result reaches the screen) and the series `track` (shapes and poses at 30 fps of sim time) for
remotion/src/flat/physics.tsx.
"""
from __future__ import annotations

import json
import math
import random

from renderer.physics.shapes import Shape, hull, outline, simplify, slug

FPS = 30
STEPS = 8                  # solver steps per sampled frame (240 Hz)
DT = 1/(FPS*STEPS)
ITERATIONS = 12
G = 9.81                   # m/s², on a cut-out `unit_m` metres across
SLOP, BAUMGARTE = 0.002, 0.15
EXPERIMENTS = ("roll", "balance")
COMPASS = ("east", "north-east", "north", "north-west", "west", "south-west", "south", "south-east")
_cache: dict[str, dict] = {}


def _num(m: dict, key: str, default: float, lo: float, hi: float) -> float:
    v = m.get(key, default)
    if not isinstance(v, (int, float)) or isinstance(v, bool) or not lo <= v <= hi:
        raise ValueError(f"maths {m.get('name')!r}: {key} must be a number from {lo:g} to {hi:g} (not {v!r})")
    return float(v)


def _length(v: float, unit: str) -> str:
    """A distance as shown: "3.4 m", "12 m", "1,240 km"."""
    if unit == "km":
        return f"{round(v):,} km" if v >= 10 else f"{v:.1f} km"
    return f"{v:.1f} m" if v < 10 else f"{round(v):,} m"


def _ordinal(n: int) -> str:
    return f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"


def _r(x: float, d: int = 3) -> float:
    v = round(x, d)
    return 0.0 if v == 0 else v


def _body_shape(s: Shape, scale: float, origin: tuple[float, float], tol: float) -> list[list[list[float]]]:
    """The outline in sim units round `origin` (km), thinned for drawing, rounded."""
    return [[[_r((x - origin[0])*scale), _r((y - origin[1])*scale)] for x, y in simplify(r, tol/scale)] for r in s.rings]


# ------------------------------------------------------------------ roll

def _roll_one(s: Shape, scale: float, slope: float, hill: float, frames: int, mu: float, bounce: float, nudge: float, steps: int = STEPS) -> dict:
    """One cut-out let go on the hill. Units: the sim's (1 = one equal-size country), y up; the slope runs down to
    the right from (0, H) to (B, 0), then flat ground."""
    B, H = hill*math.cos(slope), hill*math.sin(slope)
    ground = [((-50.0, H), (0.0, H)), ((0.0, H), (B, 0.0)), ((B, 0.0), (B + 1e4, 0.0))]
    segs = []
    for (ax, ay), (bx, by) in ground:
        ln = math.hypot(bx - ax, by - ay)
        tx, ty = (bx - ax)/ln, (by - ay)/ln
        segs.append((ax, ay, tx, ty, -ty, tx, ln))       # normal (-ty, tx) points up for a left-to-right segment
    cx, cy = s.com
    verts = [((x - cx)*scale, (y - cy)*scale) for x, y in hull([p for r in s.rings for p in r])]
    m = s.area*scale*scale
    inertia = (s.ixx + s.iyy)*scale**4
    a = nudge
    # stand it on the slope near the top: every hull point right of the hill's top edge, the lowest touching
    ca, sa = math.cos(a), math.sin(a)
    rot = [(vx*ca - vy*sa, vx*sa + vy*ca) for vx, vy in verts]
    nx, ny = segs[1][4], segs[1][5]
    x = 0.02 - min(rx for rx, _ in rot) + 0.05
    # height so that the lowest point (along the slope's normal) sits on the slope line
    line_y = H - x*math.tan(slope)
    y = line_y - min(rx*nx + ry*ny for rx, ry in rot)/ny + 0.001
    vx = vy = w = 0.0
    g, tan = G, math.tan(slope)
    poses, x0 = [], x
    still, stop = 0, None
    for f in range(frames):
        poses += [_r(x), _r(y), _r(a, 4)]
        for _ in range(steps):
            vy -= g*DT
            ca, sa = math.cos(a), math.sin(a)
            contacts = []
            for ux, uy in verts:
                rx, ry = ux*ca - uy*sa, ux*sa + uy*ca
                px, py = x + rx, y + ry
                if py - (H if px <= 0 else H - px*tan if px <= B else 0.0) > 0.05:
                    continue      # well above the ground: no contact
                for ax, ay, tx, ty, gx, gy, ln in segs:
                    t = (px - ax)*tx + (py - ay)*ty
                    if -1e-4 <= t <= ln + 1e-4:
                        d = (px - ax)*gx + (py - ay)*gy
                        if d < 0.01:
                            tgx, tgy = gy, -gx           # the ground's tangent
                            rn, rt = rx*gy - ry*gx, rx*tgy - ry*tgx
                            vn0 = (vx - w*ry)*gx + (vy + w*rx)*gy
                            contacts.append([rx, ry, gx, gy, tgx, tgy, 1/(1/m + rn*rn/inertia), 1/(1/m + rt*rt/inertia),
                                             max(BAUMGARTE/DT*max(-d - SLOP, 0.0), -bounce*vn0 if vn0 < -0.5 else 0.0), 0.0, 0.0])
            for _ in range(ITERATIONS if contacts else 0):
                for c in contacts:
                    rx, ry, gx, gy, tgx, tgy, kn, kt, target, ln_, lt = c
                    pvx, pvy = vx - w*ry, vy + w*rx
                    vn = pvx*gx + pvy*gy
                    new = max(ln_ + kn*(target - vn), 0.0)
                    dl = new - ln_
                    c[9] = new
                    vx += dl*gx/m
                    vy += dl*gy/m
                    w += dl*(rx*gy - ry*gx)/inertia
                    pvx, pvy = vx - w*ry, vy + w*rx
                    vt = pvx*tgx + pvy*tgy
                    lim = mu*new
                    newt = min(max(lt - kt*vt, -lim), lim)
                    dt_ = newt - lt
                    c[10] = newt
                    vx += dt_*tgx/m
                    vy += dt_*tgy/m
                    w += dt_*(rx*tgy - ry*tgx)/inertia
            x += vx*DT
            y += vy*DT
            a += w*DT
        moving = math.hypot(vx, vy) > 0.01 or abs(w) > 0.03
        still = 0 if moving else still + 1
        if stop is None and still >= FPS//2:
            stop = f - FPS//2 + 1
        elif moving:
            stop = None
    def arc(px: float) -> float:
        return px/math.cos(slope) if px <= B else B/math.cos(slope) + (px - B)
    return {"poses": poses, "dist": max(0.0, arc(x) - arc(x0)), "x": x, "bottom": x > B, "stop": stop}


def roll(m: dict) -> dict:
    names = m["countries"]
    if not isinstance(names, list) or not 1 <= len(names) <= 12 or not all(isinstance(n, str) for n in names):
        raise ValueError(f"maths {m.get('name')!r}: countries is a list of 1 to 12 Natural Earth names")
    slope = math.radians(_num(m, "slope_deg", 25, 3, 60))
    hill = _num(m, "hill", 6, 1, 30)                  # slope length, in equal-size countries
    seconds = _num(m, "seconds", 8, 1, 20)          # of the experiment's own time
    slowmo = _num(m, "slowmo", 1, 0.125, 1)          # shown at this speed: 0.5 is half speed
    mu = _num(m, "friction", 0.6, 0.05, 2)
    bounce = _num(m, "bounce", 0.05, 0, 0.8)
    jitter = _num(m, "jitter_deg", 0, 0, 30)
    unit_m = _num(m, "unit_m", 1, 0.01, 1000)        # how many metres one equal-size country is across
    size = m.get("size", "equal")
    parts = m.get("parts", "main")
    if size not in ("equal", "true"):
        raise ValueError(f"maths {m.get('name')!r}: size is \"equal\" (same size, shape decides) or \"true\"")
    shapes = [outline(n, parts) for n in names]
    if len({s.name for s in shapes}) != len(shapes):
        raise ValueError(f"maths {m.get('name')!r}: a country is named twice")
    big = max(s.diameter for s in shapes)
    rng = random.Random(f"physics:{m.get('seed', 0)}")
    steps = max(1, round(STEPS*slowmo))
    frames = round(seconds*STEPS/steps*FPS)
    bodies, unit = [], "m" if size == "equal" else "km"
    for n, s in zip(names, shapes):
        scale = 1/s.diameter if size == "equal" else 1/big
        nudge = math.radians(rng.uniform(-jitter, jitter)) if jitter else 0.0
        r = _roll_one(s, scale, slope, hill, frames, mu, bounce, nudge, steps)
        per_unit = unit_m if size == "equal" else big       # metres (equal) or km (true) per sim unit
        bodies.append({"label": n, "shape": s, "scale": scale, "res": r, "shown": r["dist"]*per_unit})
    order = sorted(range(len(bodies)), key=lambda i: (-round(bodies[i]["shown"], 6), i))
    values: dict = {"count": len(bodies), "bottom": sum(1 for b in bodies if b["res"]["bottom"])}
    figures: dict = {"count": str(len(bodies)), "bottom": str(values["bottom"]), "slope": f"{round(math.degrees(slope))}°",
                     "hill": _length(hill*(unit_m if size == "equal" else big), unit), "winner": bodies[order[0]]["label"],
                     "last": bodies[order[-1]]["label"]}
    for place, i in enumerate(order, 1):
        b = bodies[i]
        k = slug(b["shape"].name)
        figures[f"rank_{place}"] = b["label"]
        figures[f"distance_{k}"] = _length(b["shown"], unit)
        figures[f"place_{k}"] = _ordinal(place)
        figures[f"rank_{place}_distance"] = figures[f"distance_{k}"]
        values[f"distance_{k}"] = b["shown"]
        values[f"place_{k}"] = place
        values[f"bottom_{k}"] = 1 if b["res"]["bottom"] else 0
        turns = abs(b["res"]["poses"][-1])/(2*math.pi)
        figures[f"turns_{k}"] = f"{turns:.1f}"
        values[f"turns_{k}"] = turns
    B = hill*math.cos(slope)
    track = {
        "kind": "physics", "experiment": "roll", "name": m.get("name"), "fps": FPS, "frames": frames, "unit": unit,
        "ground": [[-50, _r(hill*math.sin(slope))], [0, _r(hill*math.sin(slope))], [_r(B), 0], [_r(B + 1e4), 0]],
        "bottom": _r(B), "slope": _r(slope, 5), "hill": hill,
        "bodies": [{
            "name": b["shape"].name, "label": b["label"], "slug": slug(b["shape"].name), "place": order.index(i) + 1,
            "bottom": b["res"]["bottom"], "stop": b["res"]["stop"],
            "shape": _body_shape(b["shape"], b["scale"], b["shape"].com, 0.004), "poses": b["res"]["poses"],
        } for i, b in enumerate(bodies)],
    }
    return {"values": values, "figures": figures, "series": {"track": track}}


# ------------------------------------------------------------------ balance

def _balance_one(s: Shape, pin: tuple[float, float], cap: float, pin_h: float, frames: int, bounce: float, steps: int) -> dict:
    """A plate (scaled to diameter 1, `pin_h` high pin, `cap` the pin's flat top radius) let go on the pin."""
    scale = 1/s.diameter
    px, py = s.project(*pin)
    dx, dy = (s.com[0] - px)*scale, (s.com[1] - py)*scale
    d = math.hypot(dx, dy)
    u = math.atan2(dy, dx) if d > 0 else 0.0
    ux, uy = math.cos(u), math.sin(u)
    # the plate's reach past the pin in the tipping direction: its edge comes down to the floor there
    reach = max(((x - px)*ux + (y - py)*uy)*scale for r in s.rings for x, y in r)
    tilt_max = math.asin(min(1.0, pin_h/max(reach, 1e-6)))
    # moment of inertia about the in-plane axis through the pin, perpendicular to u (a thin plate):
    # ∫ ((p - pin)·u)² dA, from the second moments about the centre of mass, then moved to the pin
    a = s.area*scale*scale
    i_c = (s.iyy*ux*ux + 2*s.ixy*ux*uy + s.ixx*uy*uy)*scale**4
    inertia = i_c + a*d*d
    th = om = 0.0
    tips = d > cap
    tilt, settle = [], None
    for f in range(frames):
        tilt.append(_r(th, 4))
        for _ in range(steps):
            if not tips:
                break
            om += a*G*d*math.cos(th)/inertia*DT
            th += om*DT
            if th >= tilt_max:
                th, om = tilt_max, -bounce*om if om > 0.2 else 0.0
        if tips and settle is None and th >= tilt_max - 1e-6 and om == 0.0:
            settle = f
    return {"d": d, "u": u, "tilt_max": tilt_max if tips else 0.0, "tilt": tilt, "tips": tips, "settle": settle,
            "pin": (px, py), "scale": scale, "reach": reach}


def balance(m: dict) -> dict:
    names = m["countries"]
    if not isinstance(names, list) or not 1 <= len(names) <= 12 or not all(isinstance(n, str) for n in names):
        raise ValueError(f"maths {m.get('name')!r}: countries is a list of 1 to 12 Natural Earth names")
    pins = m.get("pins")
    if not isinstance(pins, dict) or set(pins) != set(names):
        raise ValueError(f"maths {m.get('name')!r}: pins gives each country its [lon, lat] (its capital): "
                         "{\"France\": [2.35, 48.86], ...}, one per country")
    for n, p in pins.items():
        if not (isinstance(p, list) and len(p) == 2 and all(isinstance(v, (int, float)) for v in p)
                and -180 <= p[0] <= 180 and -90 <= p[1] <= 90):
            raise ValueError(f"maths {m.get('name')!r}: pins[{n!r}] is [lon, lat]")
    cap = _num(m, "cap", 0.02, 0, 0.2)                 # the pin's flat top, as a share of the country's size
    pin_h = _num(m, "pin_height", 0.3, 0.02, 0.6)     # the pin's height, as a share of the country's size
    seconds = _num(m, "seconds", 1.5, 0.5, 6)       # of the experiment's own time (a 1 m plate tips in a moment)
    slowmo = _num(m, "slowmo", 0.25, 0.125, 1)      # shown slowed down: 0.25 is quarter speed
    bounce = _num(m, "bounce", 0.3, 0, 0.8)
    steps = max(1, round(STEPS*slowmo))
    frames = round(seconds*STEPS/steps*FPS)
    rows = []
    for n in names:
        s = outline(n, m.get("parts", "main"))
        r = _balance_one(s, (float(pins[n][0]), float(pins[n][1])), cap, pin_h, frames, bounce, steps)
        rows.append({"label": n, "shape": s, "r": r, "km": r["d"]*s.diameter})
    order = sorted(range(len(rows)), key=lambda i: (round(rows[i]["r"]["d"], 9), i))
    values: dict = {"count": len(rows), "balanced": sum(1 for x in rows if not x["r"]["tips"])}
    figures: dict = {"count": str(len(rows)), "balanced": str(values["balanced"]),
                     "best": rows[order[0]]["label"], "worst": rows[order[-1]]["label"]}
    for place, i in enumerate(order, 1):
        row, r = rows[i], rows[i]["r"]
        k = slug(row["shape"].name)
        sector = round(math.degrees(r["u"])/45) % 8
        figures[f"rank_{place}"] = row["label"]
        figures[f"offset_{k}"] = _length(row["km"], "km")
        figures[f"pct_{k}"] = f"{r['d']*100:.0f}%" if r["d"] >= 0.01 else f"{r['d']*100:.1f}%"
        figures[f"dir_{k}"] = COMPASS[sector] if r["tips"] else "nowhere"
        figures[f"tilt_{k}"] = f"{round(math.degrees(r['tilt_max']))}°"
        figures[f"place_{k}"] = _ordinal(place)
        figures[f"verdict_{k}"] = "balanced" if not r["tips"] else "tips over"
        values[f"offset_{k}"] = row["km"]
        values[f"share_{k}"] = r["d"]
        values[f"tilt_{k}"] = math.degrees(r["tilt_max"])
        values[f"place_{k}"] = place
    track = {
        "kind": "physics", "experiment": "balance", "name": m.get("name"), "fps": FPS, "frames": frames,
        "pinHeight": pin_h, "cap": cap,
        "bodies": [{
            "name": row["shape"].name, "label": row["label"], "slug": slug(row["shape"].name),
            "place": order.index(i) + 1, "tips": row["r"]["tips"], "settle": row["r"]["settle"],
            # pin at the origin, north up, 1 = the country's equal-area diameter
            "shape": _body_shape(row["shape"], row["r"]["scale"], row["r"]["pin"], 0.004),
            "com": [_r((row["shape"].com[0] - row["r"]["pin"][0])*row["r"]["scale"]),
                    _r((row["shape"].com[1] - row["r"]["pin"][1])*row["r"]["scale"])],
            "dir": _r(row["r"]["u"], 4), "tiltMax": _r(row["r"]["tilt_max"], 4), "tilt": row["r"]["tilt"],
        } for i, row in enumerate(rows)],
    }
    return {"values": values, "figures": figures, "series": {"track": track}}


def run(m: dict) -> dict:
    """The maths result of one `kind: "physics"` entry (cached: the build and the number check run it alike)."""
    exp = m.get("experiment")
    if exp not in EXPERIMENTS:
        raise ValueError(f"maths {m.get('name')!r}: experiment must be one of {', '.join(EXPERIMENTS)}")
    key = json.dumps(m, sort_keys=True, default=str)
    if key not in _cache:
        _cache[key] = roll(m) if exp == "roll" else balance(m)
    hit = _cache[key]
    return {"values": dict(hit["values"]), "figures": dict(hit["figures"]), "series": hit["series"]}


def clock(beats: list[dict], tempo: float) -> None:
    """Give every timeline beat that shows a simulation (`params.sim`, an "@name.track") `params.simAt`: the story
    frame, counted from the beat's start, where the experiment's frame 0 falls. The experiment starts in the first
    beat that shows it, on that beat's `params.simStart` event (default: its first frame), and runs on across the
    beats after it, so a roll begun on "go" keeps rolling through the next line. Python owns the timing; the kit
    only reads `simAt`."""
    starts: dict[str, float] = {}
    for b in beats:
        sim = (b.get("params") or {}).get("sim")
        if not (isinstance(sim, dict) and sim.get("kind") == "physics"):
            continue
        key = str(sim.get("name"))
        if key not in starts:
            ev = b["params"].get("simStart")
            if ev is not None and ev not in b["events"]:
                raise ValueError(f"beat {b['id']!r}: params.simStart {ev!r} is not one of this beat's events")
            starts[key] = b["from"] + (b["events"][ev] if ev is not None else 0)
        b["params"]["simAt"] = round((starts[key] - b["from"])*tempo, 2)
