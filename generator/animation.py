"""The animator's report on a Short's beats (generator/prompts/animator.md): after the director codes the beats
and before QA, a fresh agent reads each beat's frame strip and motion measures
(`python -m generator.run strips <id>`), reworks the weakest beats' animation and writes
channels/<slug>/videos/<id>/animation.json:

    {"beats": [{"id": "b1", "score": 1-10, "problems": ["..."], "changed": "what it changed, or empty"}],
     "rounds": 1, "summary": "..."}

Every beat of the script appears once. `record <id> animator --passed` refuses an invalid report, and QA can't
pass a new Short before the animator has (generator/run.py `record`); ship puts `manifest_entry` in the manifest.
"""
from __future__ import annotations

import json
from pathlib import Path

from .channels import cpath
from .settings import ROOT

FILE = "animation.json"


def path(vid: str, root: Path = ROOT) -> Path:
    return cpath(root, "videos") / vid / FILE


def load(vid: str, root: Path = ROOT) -> dict | None:
    """The report, or None when there is none (raises on a file that is not JSON)."""
    f = path(vid, root)
    return json.loads(f.read_text(encoding="utf-8")) if f.is_file() else None


def _script_beats(vid: str, root: Path) -> list[str]:
    f = cpath(root, "videos") / vid / "script.json"
    script = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}
    return [str(b.get("id") or f"b{i + 1}") for i, b in enumerate(script.get("beats") or [])]


def validate(data: object, beats: list[str]) -> list[str]:
    """What is wrong with a report for a script with these beat ids (empty: valid)."""
    if not isinstance(data, dict):
        return ["animation.json must be an object {beats, rounds, summary}"]
    out = []
    rows = data.get("beats")
    if not isinstance(rows, list) or not rows:
        out.append("`beats` must be a list with one entry per beat of the script")
        rows = []
    seen: set[str] = set()
    for i, b in enumerate(rows):
        if not isinstance(b, dict):
            out.append(f"beats[{i}] must be an object {{id, score, problems, changed}}")
            continue
        bid = b.get("id")
        name = bid if isinstance(bid, str) and bid else f"beats[{i}]"
        if not isinstance(bid, str) or not bid:
            out.append(f"{name}: `id` must be the beat's id from script.json")
        elif bid in seen:
            out.append(f"{name}: listed twice")
        elif bid not in beats:
            out.append(f"{name}: not a beat of script.json ({', '.join(beats)})")
        else:
            seen.add(bid)
        score = b.get("score")
        if isinstance(score, bool) or not isinstance(score, int) or not 1 <= score <= 10:
            out.append(f"{name}: `score` must be a whole number from 1 to 10")
        probs = b.get("problems")
        if not isinstance(probs, list) or not all(isinstance(p, str) for p in probs):
            out.append(f"{name}: `problems` must be a list of strings (empty when none)")
        if not isinstance(b.get("changed"), str):
            out.append(f"{name}: `changed` must be a string (empty when the beat was left as it was)")
    if missing := [b for b in beats if b not in seen]:
        out.append(f"beats missing from animation.json: {', '.join(missing)} (every beat of the script, scored)")
    rounds = data.get("rounds")
    if isinstance(rounds, bool) or not isinstance(rounds, int) or rounds < 0:
        out.append("`rounds` must be a whole number (rounds of rework done, 0 if none)")
    if not isinstance(data.get("summary"), str) or not data["summary"].strip():
        out.append("`summary` must say in a line or two what was found and changed")
    return out


def problems(vid: str, root: Path = ROOT) -> list[str]:
    """What is wrong with videos/<id>/animation.json (empty: it is valid)."""
    try:
        data = load(vid, root)
    except (OSError, ValueError) as e:
        return [f"animation.json is not valid JSON: {e}"]
    if data is None:
        return [f"no animation.json for {vid}: the animator writes it (generator/prompts/animator.md)"]
    return validate(data, _script_beats(vid, root))


def manifest_entry(data: dict) -> dict:
    """{score: mean rounded to 0.1, min, beats, reworked} of a valid report."""
    scores = [int(b["score"]) for b in data["beats"]]
    return {"score": round(sum(scores) / len(scores), 1), "min": min(scores), "beats": len(scores),
            "reworked": sum(1 for b in data["beats"] if str(b.get("changed") or "").strip())}
