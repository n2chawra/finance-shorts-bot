"""Every thing on screen is animated its best way (owner, 2026-12-04: "some moments are animated fantastically but
others are not ... every thing which is shown should get animated its best way possible").

Two rules for a new video's own beat code (`remotion/src/videos/<id>/`), checked by `generator.run lint`:

1. **The line's event is shown, not stood in for.** A map beat whose spoken line says a map event (join, collide,
   squeeze shut, crack/split, flood, enclose, drop on, a route that breaks) draws it with the kit's piece for it
   (`remotion/src/flat/moments.tsx`, whose `MOMENT_VERBS` this module reads), never with a glow, a recolour, a
   label, a circle or a stamp alone. A beat may opt out with `params.moment: "none: <why>"`.
2. **Something acts on its word.** Every beat's code makes at least one thing react on a spoken word: a kit
   piece given `hit={m.at("word")}`, a hand-drawn shape wrapped in `<Alive hit=…>` (`remotion/src/flat/life.tsx`),
   or a moment piece. Entrances (`m.pop`) alone leave things sitting still after they arrive.

3. **The Earth turns on a globe, and water moves like water** (owner, 2026-12-06, v-20261206-12: "showing earth
   spinner in the flat map is very bad; how water gets growing also not shown in an engaging way"). A map beat whose
   line says the Earth or the planet spins, rotates, turns or stops spinning draws `WorldMap kind="globe"` turned by
   its `lon0`; a map beat whose line says water, a sea or an ocean moves (rolls in, rises, slides, piles up, pours,
   swallows) draws it with `MapWater` (`remotion/src/flat/water.tsx`) or the `Flood` moment. Same opt-out.

The kit pieces themselves land, idle and leave by default (life.tsx), so old videos look better when re-rendered;
these rules apply only to videos not shipped yet (no manifest.json), so an old video still re-renders.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REMOTION = ROOT / "remotion"
MOMENTS = REMOTION / "src" / "flat" / "moments.tsx"
MAP_IMPORT = re.compile(r"""from\s+['"]\.\./\.\./flat/(?:map|moments|water|india|polar)['"]""")
ACTS = re.compile(r"""\bhit\s*=\s*\{|<Alive\b|\blife\(""")


def moment_verbs(path: Path = MOMENTS) -> dict[str, list[str]]:
    """{piece: [spoken-word stems]} from moments.tsx's MOMENT_VERBS ({} when the kit has none yet)."""
    try:
        code = path.read_text(encoding="utf-8")
    except OSError:
        return {}
    m = re.search(r"MOMENT_VERBS[^=]*=\s*\{(.*?)\n\}", code, re.S)
    if not m:
        return {}
    out: dict[str, list[str]] = {}
    for name, body in re.findall(r"(\w+)\s*:\s*\[([^\]]*)\]", m.group(1)):
        out[name] = [s.lower() for s in re.findall(r"""['"]([^'"]+)['"]""", body)]
    return out


# stems in MOMENT_VERBS too common in ordinary lines to ask for a piece on their own ("One model", "the United
# States", "close to", "it ends"): the piece is still right for them, lint just doesn't demand it
BROAD = {"one", "unit", "together", "open", "push", "press", "ends", "fill", "fits", "clos", "dry", "shrink", "narrow",
         "combin", "surround", "sink", "drop", "break", "gap", "apart", "divid", "separat", "bump", "vanish",
         "disappear", "spill", "seal", "stops", "blocked", "pinch", "hit"}
SUFFIXES = ("", "s", "ed", "ing", "med", "ming", "es")
# another piece that draws the same event (MapWater is the Flood moment's water on a map)
ALSO = {"Flood": ("MapWater",)}

# rule 3: the Earth turning, and water on the move (owner, 2026-12-06)
EARTH = re.compile(r"\b(earth|planet|world|globe)\b")
SPIN = re.compile(r"\b(spin\w*|spun|rotat\w*|stops? turning|stopped turning)\b")
WATER = re.compile(r"\b(water|waters|sea|seas|ocean|oceans|tide|tides|flood\w*)\b")
MOVES = re.compile(r"\b(roll\w*|rise[sn]?|rising|rose|slid\w*|pil\w*|pour\w*|swallow\w*|rush\w*|flow\w*|spread\w*|"
                   r"creep\w*|surg\w*|goes under|go under|sweep\w*|swept|drown\w*|cover\w*|heap\w*|fling\w*|flung)\b")
GLOBE = re.compile(r"""kind\s*=\s*(?:\{\s*)?["']globe["']""")


def earth_water_problems(bid: str, comp: str, say: str, code: str) -> list[str]:
    """Rule 3 for one map beat: a spinning Earth on the globe, moving water as MapWater or Flood."""
    text = re.sub(r"\{[^}]*\}", " ", say.lower())
    out = []
    if EARTH.search(text) and SPIN.search(text) and not GLOBE.search(code):
        out.append(f"beat {bid!r} ({comp}.tsx) says the Earth spins but draws a flat map: show it on "
                   "<WorldMap kind=\"globe\"> turned by moving lon0 with m.t (never a flat map panned sideways); "
                   "the flat map can take over once the camera is close in")
    if WATER.search(text) and MOVES.search(text) and not re.search(r"<(MapWater|Flood)\b", code):
        out.append(f"beat {bid!r} ({comp}.tsx) says the water moves but doesn't show it moving: draw it with <MapWater> "
                   "(remotion/src/flat/water.tsx: a wavy foaming front rolling over the land from where it comes in) or "
                   "<Flood>, not a band, a dashed shape or arrows, or set params.moment to \"none: <why>\"")
    return out


def _matches(word: str, stem: str) -> bool:
    if stem in BROAD or " " in stem:
        return False
    if len(stem) < 4:   # "ram", "rip", "zip": the word itself, not "ramp" or "ripe"
        return any(word == stem + x for x in SUFFIXES)
    return word.startswith(stem)


def _words(say: str) -> list[str]:
    return re.findall(r"[a-z]+", re.sub(r"\{[^}]*\}", " ", say.lower()))


def needed_pieces(say: str, verbs: dict[str, list[str]]) -> list[tuple[str, str]]:
    """(piece, the word that asks for it) for each map event the line says."""
    words = _words(say)
    out = []
    for piece, stems in verbs.items():
        hit = next((w for w in words for s in stems if _matches(w, s)), None)
        if hit:
            out.append((piece, hit))
    return out


def _code_with_props(name: str, files: dict[str, str]) -> str:
    """A beat component's code plus this folder's files it imports (props.tsx and the like)."""
    code = files.get(name, "")
    seen, todo = {name}, [code]
    while todo:
        for mod in re.findall(r"""from\s+['"]\./([\w-]+)['"]""", todo.pop()):
            if mod not in seen and mod in files:
                seen.add(mod)
                todo.append(files[mod])
                code += "\n" + files[mod]
    return code


def _used_code(name: str, files: dict[str, str]) -> str:
    """A beat's own code plus only the definitions it uses from this folder's files (`props.tsx` holds every
    helper of the video, so its whole text would let any beat pass for another beat's piece)."""
    own = files.get(name, "")
    used = set(re.findall(r"<(\w+)", own)) | set(re.findall(r"\b(\w+)\(", own))
    code = own
    for mod in set(re.findall(r"""from\s+['"]\./([\w-]+)['"]""", own)):
        text = files.get(mod, "")
        for m in re.finditer(r"^export\s+(?:const|function)\s+(\w+)(.*?)(?=^export\s|\Z)", text, re.S | re.M):
            if m.group(1) in used:
                code += "\n" + m.group(0)
    return code


def problems(video_id: str, beats: list[dict], files: dict[str, str], shipped: bool = False,
             verbs: dict[str, list[str]] | None = None) -> list[str]:
    if shipped:
        return []
    verbs = moment_verbs() if verbs is None else verbs
    out = []
    for b in beats:
        params = b.get("params") or {}
        comp = params.get("component")
        if b.get("scene") != "directed" or not isinstance(comp, str) or comp not in files:
            continue
        own = files[comp]
        code = _code_with_props(comp, files)
        bid = b.get("id") or comp
        if not ACTS.search(own) and not any(re.search(rf"<{p}\b", own) for p in verbs):
            out.append(f"beat {bid!r} ({comp}.tsx): nothing acts on a spoken word: give the thing the line is about "
                       "hit={m.at(\"word\")} (kit pieces) or wrap your own shape in <Alive hit=…> "
                       "(remotion/src/flat/life.tsx); a pop-in that then sits still is not enough")
        opt_out = str(params.get("moment") or "").startswith("none:")
        if verbs and not opt_out and MAP_IMPORT.search(code):
            for piece, word in needed_pieces(str(b.get("say") or ""), verbs):
                if not any(re.search(rf"\b{q}\b", code) for q in (piece, *ALSO.get(piece, ()))):
                    out.append(f"beat {bid!r} ({comp}.tsx) says {word!r} but doesn't draw it: use <{piece}> from "
                               "remotion/src/flat/moments.tsx (the event itself, not a glow, recolour, label, circle "
                               f"or stamp), or set params.moment to \"none: <why>\"")
        if MAP_IMPORT.search(code):
            found = earth_water_problems(bid, comp, str(b.get("say") or ""), _used_code(comp, files))
            # a flat map never shows the Earth turning, so the spin rule has no opt-out
            out += [f for f in found if not opt_out or "Earth spins" in f]
    return out


def video_problems(video_id: str, video_dir: Path) -> list[str]:
    """The rules for a video by id: its script's beats and its own code folder."""
    folder = REMOTION / "src" / "videos" / video_id
    files = {f.stem: f.read_text(encoding="utf-8") for f in sorted(folder.glob("*.tsx"))} if folder.is_dir() else {}
    script = video_dir / "script.json"
    if not files or not script.is_file():
        return []
    try:
        beats = json.loads(script.read_text(encoding="utf-8")).get("beats") or []
    except ValueError:
        return []
    return problems(video_id, beats, files, shipped=(video_dir / "manifest.json").is_file())
