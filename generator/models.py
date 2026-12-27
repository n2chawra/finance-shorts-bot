"""The models of a 3D Short, built and approved before any beat is drawn (owner, 2026-12-22: "even if the kit we need
to build is new it should be built very well, not basic").

On a channel whose `channel.json` has `models: {"since": "YYYYMMDD", "above": 7}`, the director first builds the
things the video is about (the engine, the bridge, the jet), each with a turntable component
`remotion/src/videos/<id>/Model<Name>.tsx`, and lists them in channels/<slug>/videos/<id>/models.json:

    {"models": [{"name": "WAG-9 engine", "component": "ModelEngine", "kit": ["remotion/src/three/daylight/engine.tsx"],
                 "references": ["https://commons.wikimedia.org/..."], "parts": ["bogie frame", "..."],
                 "score": 8, "problems": []}],
     "rounds": 2, "summary": "..."}

`python -m generator.run models <id>` draws each from VIEWS angles (models/<component>.jpg). A fresh reviewer scores
them against the references (generator/prompts/model_reviewer.md); `record <id> models --passed` refuses until every
one is above the bar and unchanged since its sheet was drawn, and the stills refuse to render before that.

A channel that must not lose its day's video adds `"rounds": 4, "floor": 6` (Body Opened Up, 2026-12-27): once
models.json's `rounds` reaches that many reviews, a score of `floor` is enough. Without both, rounds never end it."""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

from . import pack
from .channels import cpath
from .settings import ROOT

FILE = "models.json"
SHEETS = "models"          # videos/<id>/models/: one sheet per model, and sheets.json (what was drawn)
ABOVE = 7
MIN_PARTS = 12             # the real, visible parts a model must have: a box with wheels has four
VIEWS = ("front 3/4", "side", "rear 3/4", "from above", "close-up 1", "close-up 2")


def rule(root: Path = ROOT) -> dict:
    r = pack.load(root=root).get("models")
    return r if isinstance(r, dict) and r.get("since") else {}


def tired(vid: str, root: Path = ROOT) -> float | None:
    """The lower score that is enough once the channel's review rounds are used up (None: the bar still holds)."""
    r = rule(root)
    done = (load(vid, root) or {}).get("rounds")
    if not r.get("rounds") or r.get("floor") is None or isinstance(done, bool) or not isinstance(done, int):
        return None
    return float(r["floor"]) if done >= r["rounds"] else None


def needed(vid: str, root: Path = ROOT) -> bool:
    """A Short dated on or after the channel's `models.since`."""
    r = rule(root)
    m = re.match(r"v-(\d{8})-", vid)
    return bool(r and m and m.group(1) >= str(r["since"]))


def _dir(vid: str, root: Path) -> Path:
    return cpath(root, "videos") / vid


def load(vid: str, root: Path = ROOT) -> dict | None:
    f = _dir(vid, root) / FILE
    return json.loads(f.read_text(encoding="utf-8")) if f.is_file() else None


def entries(vid: str, root: Path = ROOT) -> list[dict]:
    data = load(vid, root)
    rows = data.get("models") if isinstance(data, dict) else None
    return [m for m in rows if isinstance(m, dict)] if isinstance(rows, list) else []


def code_hash(vid: str, model: dict, root: Path = ROOT) -> str:
    """The model's own code: its turntable component and the kit files it names."""
    h = hashlib.sha256()
    kit = model.get("kit") if isinstance(model.get("kit"), list) else []
    for rel in [f"remotion/src/videos/{vid}/{model.get('component')}.tsx", *map(str, kit)]:
        f = root / rel
        h.update(rel.encode() + b"\0" + (f.read_bytes().replace(b"\r\n", b"\n") if f.is_file() else b"missing"))
    return h.hexdigest()[:16]


def shape_problems(vid: str, root: Path = ROOT) -> list[str]:
    """What must be right before the sheets can be drawn."""
    try:
        data = load(vid, root)
    except (OSError, ValueError) as e:
        return [f"models.json is not valid JSON: {e}"]
    if data is None:
        return [f"no models.json for {vid}: build the video's models first (generator/prompts/routine.md section 3b-0)"]
    rows = entries(vid, root)
    if not rows:
        return ["models.json: `models` must list every thing the video is about (at least one)"]
    out, seen = [], set()
    for i, m in enumerate(rows):
        name = str(m.get("name") or f"models[{i}]")
        comp = m.get("component")
        if not isinstance(comp, str) or not re.fullmatch(r"Model[A-Za-z]+", comp):
            out.append(f"{name}: `component` must be Model<Name>, its turntable in remotion/src/videos/{vid}/")
        elif comp in seen:
            out.append(f"{name}: {comp} is listed twice")
        elif not (root / "remotion" / "src" / "videos" / vid / f"{comp}.tsx").is_file():
            out.append(f"{name}: remotion/src/videos/{vid}/{comp}.tsx is missing")
        else:
            seen.add(comp)
        kit = m.get("kit")
        if not isinstance(kit, list) or not kit or not all(
                isinstance(k, str) and k.startswith("remotion/src/") and ".." not in k and (root / k).is_file() for k in kit):
            out.append(f"{name}: `kit` must list the file(s) the model is built in (remotion/src/three/...)")
        refs = m.get("references")
        if not isinstance(refs, list) or not any(isinstance(r, str) and r.startswith("https://") for r in refs):
            out.append(f"{name}: `references` needs at least one photo or drawing of the real thing (https://)")
        parts = m.get("parts")
        n = len({p.strip().lower() for p in parts if isinstance(p, str) and p.strip()}) if isinstance(parts, list) else 0
        if n < MIN_PARTS:
            out.append(f"{name}: {n} parts listed; model at least {MIN_PARTS} real, visible parts (doors, vents, bolts, pipes, "
                       f"handrails, wheels, couplers...), not a box with a colour")
    return out


def problems(vid: str, root: Path = ROOT) -> list[str]:
    """Why the models are not approved yet (empty: they are)."""
    out = shape_problems(vid, root)
    if out:
        return out
    r = rule(root)
    above, floor = r.get("above", ABOVE), tired(vid, root)
    ends = r.get("rounds") and r.get("floor") is not None
    f = _dir(vid, root) / SHEETS / "sheets.json"
    drawn = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}
    for m in entries(vid, root):
        name, comp = m.get("name") or m["component"], m["component"]
        if not (_dir(vid, root) / SHEETS / f"{comp}.jpg").is_file() or drawn.get(comp) != code_hash(vid, m, root):
            out.append(f"{name}: not drawn since its code last changed: run `python -m generator.run models {vid}` and have it "
                       f"reviewed again")
        s = m.get("score")
        if isinstance(s, bool) or not isinstance(s, (int, float)) or not 1 <= s <= 10:
            # a missing score is the usual case (drawn, not yet reviewed: 16 Kaise Chalta Hai videos, 23 Dec): say the next step
            out.append(f"{name}: no reviewer's `score` (1 to 10) in models.json: have a fresh model reviewer score its sheet "
                       f"(generator/prompts/model_reviewer.md) and write `score` and `problems` before any still renders")
        elif s <= above and (floor is None or s < floor):
            bar = f"above {above:g}" if floor is None else f"at least {floor:g} (its {r['rounds']} rounds are done)"
            limit = f"from round {r['rounds']} on, {r['floor']:g} is enough" if ends else "there is no limit on rounds"
            out.append(f"{name} scores {s:g}: it must be {bar}. Build it better (the reviewer's `problems`), draw it and "
                       f"have it reviewed again; {limit}")
    return out


def save_sheets(vid: str, comps: list[str], root: Path = ROOT) -> None:
    """Note which code each sheet shows, and clear those models' scores: a new picture needs a new review."""
    d = _dir(vid, root)
    f = d / SHEETS / "sheets.json"
    drawn = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}
    data = load(vid, root) or {}
    for m in data.get("models") or []:
        if m.get("component") in comps:
            h = code_hash(vid, m, root)
            if drawn.get(m["component"]) != h:
                m["score"] = None
            drawn[m["component"]] = h
    f.write_text(json.dumps(drawn, indent=1) + "\n", encoding="utf-8")
    (d / FILE).write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
