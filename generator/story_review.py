"""The story editor's reports on a Short (generator/prompts/story_editor.md; owner, 2026-12-16: good topics were getting
school-level scripts, a viewer called one "the dumbest way to show Russia split"). A fresh-context agent:

1. at plan time picks the strongest of three angles on the topic, written to channels/<slug>/videos/<id>/angles.json:

    {"options": [{"key": "A", "angle": "one sentence", "why_viewers_care": "...", "key_facts": ["..."]}, B, C],
     "picked": "A|B|C", "why": "..."}

2. after the writer and the number check, scores the script and rewrites it until the overall score is at least TARGET,
   at most MAX_ROUNDS rounds, written to channels/<slug>/videos/<id>/story.json:

    {"audience": "...", "wow": "the single most surprising true thing in the script",
     "scores": {"hook": n, "angle": n, "insight": n, "stakes": n, "surprise": n, "curiosity": n, "specific": n},   (1-10)
     "overall": the mean of the seven (code recomputes it),
     "beats": [{"beat": "<beat id>", "score": n, "why": "...", "fix": "... or empty"}],   (every beat once)
     "rounds": [{"round": 1, "overall": x, "changed": ["b2"]}, ...],   (1..MAX_ROUNDS; the last overall is `overall`)
     "first_lines": {"<beat id>": "the line before the first rewrite"}?, "lessons": ["..."]?}

`record <id> story_editor --passed` refuses an invalid report, one under TARGET with rounds left, and a "fail" verdict
(under FLOOR after MAX_ROUNDS: the video fails and its topic goes back to the feed); the fact review can't pass a new
Short before the story editor has (generator/run.py `record`); ship puts `manifest_entry` in the manifest. Long videos
are exempt for now.
"""
from __future__ import annotations

import json
from pathlib import Path

from .channels import cpath
from .settings import ROOT

FILE = "story.json"
ANGLES = "angles.json"
TARGET = 8.0        # the overall score the story editor rewrites up to (owner, 2026-12-16)
FLOOR = 7.0         # at least this after MAX_ROUNDS ships with its score; under it the video fails
MAX_ROUNDS = 3
STORY_SINCE = "20261217"   # Shorts planned from this IST day on need the story editor (older ones are exempt)
SCORES = ("hook", "angle", "insight", "stakes", "surprise", "curiosity", "specific")   # hook added after calibration
KEYS = ("A", "B", "C")
TOLERANCE = 0.05


def path(vid: str, root: Path = ROOT) -> Path:
    return cpath(root, "videos") / vid / FILE


def angles_path(vid: str, root: Path = ROOT) -> Path:
    return cpath(root, "videos") / vid / ANGLES


def _load(f: Path) -> dict | None:
    return json.loads(f.read_text(encoding="utf-8")) if f.is_file() else None


def load(vid: str, root: Path = ROOT) -> dict | None:
    """story.json, or None when there is none (raises on a file that is not JSON)."""
    return _load(path(vid, root))


def load_angles(vid: str, root: Path = ROOT) -> dict | None:
    return _load(angles_path(vid, root))


def _script_beats(vid: str, root: Path) -> list[str]:
    f = cpath(root, "videos") / vid / "script.json"
    script = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}
    return [str(b.get("id") or f"b{i + 1}") for i, b in enumerate(script.get("beats") or [])]


def _score(v: object) -> bool:
    return not isinstance(v, bool) and isinstance(v, int) and 1 <= v <= 10


def _num(v: object) -> bool:
    return not isinstance(v, bool) and isinstance(v, (int, float))


def _text(v: object) -> bool:
    return isinstance(v, str) and bool(v.strip())


def mean(data: dict) -> float:
    """The mean of the seven scores (0 when any is missing or out of range)."""
    s = data.get("scores") if isinstance(data.get("scores"), dict) else {}
    vals = [s.get(k) for k in SCORES]
    return sum(vals) / len(vals) if all(_score(v) for v in vals) else 0.0


def overall(data: dict) -> float:
    return round(mean(data), 2)


def validate_angles(data: object) -> list[str]:
    """What is wrong with angles.json (empty: valid)."""
    if not isinstance(data, dict):
        return ["angles.json must be an object {options, picked, why}"]
    out = []
    opts = data.get("options")
    if not isinstance(opts, list) or len(opts) != len(KEYS):
        out.append(f"angles.json `options` must list exactly {len(KEYS)} angles, keys {'/'.join(KEYS)}")
        opts = opts if isinstance(opts, list) else []
    keys: list[str] = []
    seen_angles: set[str] = set()
    for i, o in enumerate(opts):
        if not isinstance(o, dict):
            out.append(f"options[{i}] must be an object {{key, angle, why_viewers_care, key_facts}}")
            continue
        key = o.get("key")
        name = key if isinstance(key, str) and key else f"options[{i}]"
        if key not in KEYS:
            out.append(f"{name}: `key` must be one of {', '.join(KEYS)}")
        elif key in keys:
            out.append(f"{name}: key listed twice")
        else:
            keys.append(key)
        if not _text(o.get("angle")):
            out.append(f"{name}: `angle` must say the angle in a sentence")
        else:
            norm = " ".join(o["angle"].lower().split())
            if norm in seen_angles:
                out.append(f"{name}: the same angle as another option (three distinct angles)")
            seen_angles.add(norm)
        if not _text(o.get("why_viewers_care")):
            out.append(f"{name}: `why_viewers_care` must say why the audience would care")
        facts = o.get("key_facts")
        if not isinstance(facts, list) or not facts or not all(_text(f) for f in facts):
            out.append(f"{name}: `key_facts` must be a non-empty list of strings")
    if data.get("picked") not in KEYS:
        out.append(f"angles.json `picked` must be one of {', '.join(KEYS)}")
    elif keys and data["picked"] not in keys:
        out.append(f"angles.json `picked` {data['picked']!r} is not one of the options")
    if not _text(data.get("why")):
        out.append("angles.json `why` must say why the picked angle is the strongest")
    return out


def validate(data: object, beats: list[str]) -> list[str]:
    """What is wrong with a story.json for a script with these beat ids (empty: valid)."""
    if not isinstance(data, dict):
        return ["story.json must be an object {audience, wow, scores, overall, beats, rounds}"]
    out = []
    for k in ("audience", "wow"):
        if not _text(data.get(k)):
            out.append(f"`{k}` must be a non-empty string")
    scores = data.get("scores")
    if not isinstance(scores, dict):
        out.append(f"`scores` must be an object with {', '.join(SCORES)} (whole numbers 1-10)")
    else:
        for k in SCORES:
            if not _score(scores.get(k)):
                out.append(f"scores.{k} must be a whole number from 1 to 10")
        if extra := [k for k in scores if k not in SCORES]:
            out.append(f"scores has unknown keys: {', '.join(map(str, extra))} (only {', '.join(SCORES)})")
    ov = data.get("overall")
    m = mean(data)
    if not _num(ov):
        out.append("`overall` must be the mean of the seven scores")
    elif m and abs(float(ov) - m) > TOLERANCE:
        out.append(f"`overall` {ov} is not the mean of the seven scores ({m:.2f})")
    rows = data.get("beats")
    if not isinstance(rows, list) or not rows:
        out.append("`beats` must be a list with one entry per beat of the script")
        rows = []
    seen: set[str] = set()
    for i, b in enumerate(rows):
        if not isinstance(b, dict):
            out.append(f"beats[{i}] must be an object {{beat, score, why, fix}}")
            continue
        bid = b.get("beat")
        name = bid if isinstance(bid, str) and bid else f"beats[{i}]"
        if not isinstance(bid, str) or not bid:
            out.append(f"{name}: `beat` must be the beat's id from script.json")
        elif bid in seen:
            out.append(f"{name}: listed twice")
        elif bid not in beats:
            out.append(f"{name}: not a beat of script.json ({', '.join(beats)})")
        else:
            seen.add(bid)
        if not _score(b.get("score")):
            out.append(f"{name}: `score` must be a whole number from 1 to 10")
        if not isinstance(b.get("why"), str):
            out.append(f"{name}: `why` must be a string")
        if not isinstance(b.get("fix"), str):
            out.append(f"{name}: `fix` must be a string (empty when the beat needs nothing)")
    if missing := [b for b in beats if b not in seen]:
        out.append(f"beats missing from story.json: {', '.join(missing)} (every beat of the script, scored)")
    rounds = data.get("rounds")
    if not isinstance(rounds, list) or not 1 <= len(rounds) <= MAX_ROUNDS:
        out.append(f"`rounds` must list 1 to {MAX_ROUNDS} rounds {{round, overall, changed}}")
    else:
        for i, r in enumerate(rounds):
            if not isinstance(r, dict):
                out.append(f"rounds[{i}] must be an object {{round, overall, changed}}")
                continue
            if r.get("round") != i + 1 or isinstance(r.get("round"), bool):
                out.append(f"rounds[{i}].round must be {i + 1}")
            if not _num(r.get("overall")) or not 1 <= float(r["overall"]) <= 10:
                out.append(f"rounds[{i}].overall must be the round's overall score (1-10)")
            ch = r.get("changed")
            if not isinstance(ch, list) or not all(isinstance(c, str) for c in ch):
                out.append(f"rounds[{i}].changed must be a list of beat ids (empty when nothing changed)")
            elif bad := [c for c in ch if c not in beats]:
                out.append(f"rounds[{i}].changed names beats not in script.json: {', '.join(bad)}")
        last = rounds[-1]
        if isinstance(last, dict) and _num(last.get("overall")) and _num(ov) and abs(float(last["overall"]) - float(ov)) > TOLERANCE:
            out.append(f"the last round's overall ({last['overall']}) must be `overall` ({ov})")
    fl = data.get("first_lines")
    if fl is not None:
        if not isinstance(fl, dict) or not all(isinstance(v, str) for v in fl.values()):
            out.append("`first_lines` must map beat ids to the line before the first rewrite")
        elif bad := [k for k in fl if k not in beats]:
            out.append(f"first_lines names beats not in script.json: {', '.join(bad)}")
    ls = data.get("lessons")
    if ls is not None and (not isinstance(ls, list) or not all(isinstance(x, str) for x in ls)):
        out.append("`lessons` must be a list of strings")
    return out


def rounds_done(data: dict) -> int:
    r = data.get("rounds")
    return len(r) if isinstance(r, list) else 0


def must_continue(data: dict) -> bool:
    """Under TARGET with rounds left: the story editor rewrites again."""
    return overall(data) < TARGET and rounds_done(data) < MAX_ROUNDS


def verdict(data: dict) -> str:
    """"pass" (at least TARGET), "continue" (under it with rounds left), "ship" (at least FLOOR after MAX_ROUNDS)
    or "fail" (under FLOOR after MAX_ROUNDS: the video fails and its topic goes back to the feed)."""
    o = overall(data)
    if o >= TARGET:
        return "pass"
    if rounds_done(data) < MAX_ROUNDS:
        return "continue"
    return "ship" if o >= FLOOR else "fail"


def problems(vid: str, root: Path = ROOT) -> list[str]:
    """What is wrong with videos/<id>/story.json and angles.json (empty: both valid)."""
    out = []
    try:
        data = load(vid, root)
    except (OSError, ValueError) as e:
        out.append(f"story.json is not valid JSON: {e}")
    else:
        if data is None:
            out.append(f"no story.json for {vid}: the story editor writes it (generator/prompts/story_editor.md)")
        else:
            out += validate(data, _script_beats(vid, root))
    try:
        ang = load_angles(vid, root)
    except (OSError, ValueError) as e:
        out.append(f"angles.json is not valid JSON: {e}")
    else:
        if ang is None:
            out.append(f"no angles.json for {vid}: the story editor picks the angle at plan time "
                       f"(generator/prompts/story_editor.md)")
        else:
            out += validate_angles(ang)
    return out


def manifest_entry(data: dict, angles: dict | None = None) -> dict:
    """{score, scores, rounds, verdict, wow, angle?} of a valid report: what the dashboard shows."""
    entry = {"score": round(mean(data), 1), "scores": {k: int(data["scores"][k]) for k in SCORES},
             "rounds": rounds_done(data), "verdict": verdict(data), "wow": str(data.get("wow") or "")}
    if angles and (pick := next((o for o in angles.get("options") or []
                                 if isinstance(o, dict) and o.get("key") == angles.get("picked")), None)):
        entry["angle"] = str(pick.get("angle") or "")
    return entry
