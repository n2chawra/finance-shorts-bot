"""The animator's report on a Short's beats (generator/prompts/animator.md): after the director codes the beats
and before QA, a fresh agent reads each beat's frame strip and motion measures
(`python -m generator.run strips <id>`), reworks the weakest beats' animation and writes
channels/<slug>/videos/<id>/animation.json:

    {"beats": [{"id": "b1", "before": 1-10, "score": 1-10, "problems": ["..."], "changed": "what it changed, or empty"}],
     "rounds": 1, "summary": "..."}

Every beat of the script appears once. The animator keeps reworking until the video's mean score is at least
TARGET (owner, 2026-12-12: "keep improving till the rating is at least 7.5"), at most MAX_ROUNDS rounds.
At `record`, the three biggest gains get before/after frame rows in videos/<id>/animator/ for the dashboard
(`save_pictures`; the rows come from `strips`: strips/first/ the first look, strips/rows/ the latest). `record <id> animator --passed` refuses an invalid report, and QA can't
pass a new Short before the animator has (generator/run.py `record`); ship puts `manifest_entry` in the manifest.
"""
from __future__ import annotations

import json
import shutil
from pathlib import Path

from .channels import cpath
from .settings import ROOT

FILE = "animation.json"
TARGET = 7.5        # the video's mean beat score the animator works up to (owner, 2026-12-12)
MAX_ROUNDS = 6      # a stop so one Short can't eat the run's usage; past it, the report says what is still weak
TOP = 3             # before/after pictures on the dashboard
PICS = "animator"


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
        before = b.get("before")
        if before is not None and (isinstance(before, bool) or not isinstance(before, int) or not 1 <= before <= 10):
            out.append(f"{name}: `before` must be the beat's first score, a whole number from 1 to 10")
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


def short_of_target(data: dict) -> str:
    """Why the animator must keep going (empty: it may stop): mean under TARGET with rounds left."""
    rounds = data.get("rounds") if isinstance(data.get("rounds"), int) else 0
    if (m := mean(data)) < TARGET and rounds < MAX_ROUNDS:
        return (f"the mean score is {m:.1f}, under {TARGET}: rework the weakest beats again "
                f"(round {rounds + 1} of at most {MAX_ROUNDS}, generator/prompts/animator.md)")
    return ""


def mean(data: dict) -> float:
    scores = [int(b["score"]) for b in data.get("beats") or [] if isinstance(b, dict) and isinstance(b.get("score"), int)]
    return sum(scores) / len(scores) if scores else 0.0


def gains(data: dict, n: int = TOP) -> list[dict]:
    """The n reworked beats that gained the most (score after minus `before`), biggest first."""
    rows = [b for b in data.get("beats") or [] if str(b.get("changed") or "").strip()
            and isinstance(b.get("before"), int) and int(b["score"]) > int(b["before"])]
    rows.sort(key=lambda b: (int(b["before"]) - int(b["score"]), -int(b["score"])))
    return rows[:n]


def strip_rows(vid: str, root: Path = ROOT) -> tuple[Path, Path]:
    """(first look, latest look) folders of the one-row frame strips `generator.run strips` writes."""
    s = cpath(root, "videos") / vid / "strips"
    return s / "first", s / "rows"


def save_pictures(vid: str, root: Path = ROOT) -> int:
    """Copy the top gains' first and latest frame rows into videos/<id>/animator/ (committed with the video).
    Returns how many beats got both pictures."""
    data = load(vid, root) or {}
    out = cpath(root, "videos") / vid / PICS
    shutil.rmtree(out, ignore_errors=True)
    first, rows = strip_rows(vid, root)
    done = 0
    for b in gains(data):
        a, z = first / f"{b['id']}.jpg", rows / f"{b['id']}.jpg"
        if a.is_file() and z.is_file():
            out.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(a, out / f"{b['id']}-before.jpg")
            shutil.copyfile(z, out / f"{b['id']}-after.jpg")
            done += 1
    return done


def _rel(p: Path, root: Path) -> str:
    try:
        return p.resolve().relative_to(root.resolve()).as_posix()
    except ValueError:
        return p.as_posix()


def problems(vid: str, root: Path = ROOT) -> list[str]:
    """What is wrong with videos/<id>/animation.json (empty: it is valid)."""
    try:
        data = load(vid, root)
    except (OSError, ValueError) as e:
        return [f"animation.json is not valid JSON: {e}"]
    if data is None:
        return [f"no animation.json for {vid}: the animator writes it (generator/prompts/animator.md)"]
    return validate(data, _script_beats(vid, root))


def manifest_entry(data: dict, vid: str | None = None, root: Path = ROOT) -> dict:
    """{score: mean rounded to 0.1, min, beats, reworked, rounds, top} of a valid report; `top` lists the biggest
    gains with their before/after pictures (repo paths) when `save_pictures` made them."""
    scores = [int(b["score"]) for b in data["beats"]]
    entry = {"score": round(sum(scores) / len(scores), 1), "min": min(scores), "beats": len(scores),
             "reworked": sum(1 for b in data["beats"] if str(b.get("changed") or "").strip()),
             "rounds": int(data.get("rounds") or 0)}
    top = []
    for b in gains(data):
        row = {"id": b["id"], "before": int(b["before"]), "after": int(b["score"]), "changed": str(b["changed"])}
        if vid:
            d = cpath(root, "videos") / vid / PICS
            a, z = d / f"{b['id']}-before.jpg", d / f"{b['id']}-after.jpg"
            if a.is_file() and z.is_file():
                row |= {"beforeImg": _rel(a, root), "afterImg": _rel(z, root)}
        top.append(row)
    if top:
        entry["top"] = top
    return entry
