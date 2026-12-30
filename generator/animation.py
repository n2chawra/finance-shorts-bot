"""The animator's report on a Short's beats (generator/prompts/animator.md): after the director codes the beats
and before QA, a fresh agent reads each beat's frame strip and motion measures
(`python -m generator.run strips <id>`), reworks the weakest beats' animation and writes
channels/<slug>/videos/<id>/animation.json:

    {"beats": [{"id": "b1", "before": 1-10, "score": 1-10, "problems": ["..."], "changed": "what it changed, or empty"}],
     "rounds": 1, "summary": "..."}

Every beat of the script appears once. The animator keeps reworking until the video's mean score is at least
TARGET (owner, 2026-12-12: "keep improving till the rating is at least 7.5"), at most MAX_ROUNDS rounds.
`record <id> animator --passed` refuses an invalid report, and QA can't
pass a new Short before the animator has (generator/run.py `record`); ship puts `manifest_entry` in the manifest.

Calibration (owner, 2026-12-16, on v-20261216-71: "I rate it 5/10. Make sure animators knows I rated it compared to
his ratings"): channels/<slug>/prompts/animation-calibration.json lists the owner's ratings of finished Shorts next
to the animator's mean for them. The animator's recent over-scoring (`offset`: the mean gap of the last RECENT
ratings, never below 0) is taken off its mean before the TARGET check and in the manifest, so its 7.5 means the
owner's 7.5. `strips` prints the calibration so the animator sees it before it scores.

No round limit (no channel uses it since 2026-12-30: too many credits; owner, 2026-12-22, Kaise Chalta Hai: "animator agent keep on fixing until rating is not above 7"): a
channel whose channel.json has `animation: {"above": 7, "since": "YYYYMMDD", "ratedSince": "YYYY-MM-DD"}` never
records or ships a Short from `since` on whose score is not above it, however many rounds it takes. `ratedSince`: only
the owner's ratings from that day on correct the score (older ones judged a scale the animator no longer uses). Its
report also carries `means`, the mean after each round; two rounds in a row that barely move it mean the models are
the problem, and the message says to rebuild them.

The morning cutoff (owner, 2026-12-26, after two Shorts took 12 h): `"cutoff": "06:00", "floor": 6.5` in the same rule.
From that IST time until EVENING a Short at or over `floor` is done, with its real score; under it the rework goes on.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

from . import history, pack
from .channels import cpath
from .settings import ROOT

FILE = "animation.json"
TARGET = 7.5        # the video's mean beat score the animator works up to (owner, 2026-12-12)
MAX_ROUNDS = 6      # a stop so one Short can't eat the run's usage; past it, the report says what is still weak
CALIBRATION = "animation-calibration.json"   # channels/<slug>/prompts/: owner ratings vs the animator's
RECENT = 5          # the offset is the mean gap of the owner's last RECENT ratings
MAX_PUSH = 1.0      # at most this much of the offset raises the rework target (owner, 2026-12-16: "don't push the
                    # scoring so much that videos don't get created"); the dashboard score still takes the full offset


EVENING = "21:00"   # a cutoff stops counting here: the next night's run starts after it

STUCK = 0.3         # two rounds in a row that gain less than this: polishing no longer helps, rebuild the models


def rule(root: Path = ROOT) -> dict:
    """The channel's no-round-limit rule ({} on a channel without one)."""
    r = pack.load(root=root).get("animation")
    return r if isinstance(r, dict) and _num(r.get("above")) else {}


def must_beat(vid: str, root: Path = ROOT) -> float | None:
    """The score this Short must be above before it can be recorded or shipped, or None."""
    r = rule(root)
    m = re.match(r"v-(\d{8})-", vid)
    return float(r["above"]) if r and m and m.group(1) >= str(r.get("since", "")) else None


def past_cutoff(root: Path = ROOT) -> bool:
    """Whether the channel's morning cutoff has passed: its `floor` is enough to ship from here."""
    r = rule(root)
    if not r.get("cutoff") or not _num(r.get("floor")):
        return False
    return str(r["cutoff"]) <= history.now().astimezone(history.IST).strftime("%H:%M") < EVENING


def below(data: dict, above: float, root: Path = ROOT) -> str:
    """Why a Short held to `above` isn't done yet (empty: it is above it)."""
    m = mean(data) - offset(root)     # unrounded: 7.04 is above 7, 7.0 is not
    if m > above or (past_cutoff(root) and m >= float(rule(root)["floor"])):
        return ""
    out = (f"the score is {m:.2f} and must be above {above:g} (owner, 2026-12-22): keep reworking the weakest beats; there is "
           f"no limit on rounds and it can't ship below that")
    means = [float(x) for x in data.get("means") or [] if _num(x)]
    if len(means) >= 3 and means[-1] - means[-2] < STUCK and means[-2] - means[-3] < STUCK:
        out += (". The last two rounds barely moved it: stop polishing cameras and timing, and rebuild the models or the place "
                "in the weakest beats with real detail (routine.md section 3b-0)")
    return out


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
        if not _score(score):
            out.append(f"{name}: `score` must be a number from 1 to 10, in halves at most (7 or 7.5)")
        before = b.get("before")
        if before is not None and not _score(before):
            out.append(f"{name}: `before` must be the beat's first score, from 1 to 10 in halves at most")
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


def calibration_path(root: Path = ROOT) -> Path:
    """channels/<slug>/prompts/animation-calibration.json (next to the channel's videos/ folder)."""
    return cpath(root, "videos").parent / "prompts" / CALIBRATION


def calibration(root: Path = ROOT) -> list[dict]:
    """The owner's animation ratings: [{video, date, owner, animator, words}], oldest first; [] when none."""
    f = calibration_path(root)
    if not f.is_file():
        return []
    try:
        data = json.loads(f.read_text(encoding="utf-8"))
    except (OSError, UnicodeDecodeError, json.JSONDecodeError) as e:
        # one bad edit must not stop strips, the animator's record and ship for every Short of the channel
        print(f"warning: {f.name} is unreadable ({e}); no owner ratings used", file=sys.stderr)
        return []
    rows = data.get("ratings") if isinstance(data, dict) else None
    return [r for r in rows or [] if isinstance(r, dict) and _num(r.get("owner")) and _num(r.get("animator"))]


def _num(x: object) -> bool:
    return isinstance(x, (int, float)) and not isinstance(x, bool)


def _score(x: object) -> bool:
    """A beat's score: 1 to 10, whole or a half (owner, 2026-12-26: an honest 7.5 was refused)."""
    return _num(x) and 1 <= x <= 10 and float(x * 2).is_integer()   # type: ignore[operator]


def offset(root: Path = ROOT) -> float:
    """How far the animator's means ran above the owner's ratings, on average over the last RECENT (0 if under)."""
    r = pack.load(root=root).get("animation")     # ratedSince counts with or without the no-round-limit rule
    since = str((r if isinstance(r, dict) else {}).get("ratedSince") or "")
    rows = [r for r in calibration(root) if str(r.get("date") or "") >= since][-RECENT:]
    if not rows:
        return 0.0
    gap = sum(float(r["animator"]) - float(r["owner"]) for r in rows) / len(rows)
    return round(max(gap, 0.0), 1)


def calibrated(data: dict, root: Path = ROOT) -> float:
    """The animator's mean less its recorded over-scoring: what the owner would likely rate the video."""
    return max(round(mean(data) - offset(root), 1), 1.0)


def calibration_note(root: Path = ROOT) -> str:
    """The lines `strips` prints so the animator sees how the owner rated its past work."""
    rows = calibration(root)
    if not rows:
        return ""
    lines = [f"calibration ({_rel(calibration_path(root), root)}): the owner's rating is the truth"]
    for r in rows[-RECENT:]:
        lines.append(f"  {r.get('video', '?')} ({r.get('date', '?')}): you said {float(r['animator']):g}, "
                     f"the owner said {float(r['owner']):g}: \"{r.get('words', '')}\"")
    if rule(root):
        r = rule(root)
        cut = f" (from {r['cutoff']} IST {r['floor']:g} is enough)" if r.get("cutoff") and _num(r.get("floor")) else ""
        lines.append(f"  this channel: no round limit; the mean less {offset(root):g} must be above {rule(root)['above']:g}, or the Short "
                     f"can't ship{cut}. Score as the owner would: 7 is not given for removing faults")
    elif off := offset(root):
        push = min(off, MAX_PUSH)
        lines.append(f"  you over-score by about {off:g}: score as the owner would. To stop reworking, your mean must reach "
                     f"{TARGET + push:g} ({TARGET} plus at most {MAX_PUSH:g}); the dashboard shows your mean less {off:g}")
    return "\n".join(lines)


def short_of_target(data: dict, root: Path = ROOT) -> str:
    """Why the animator must keep going (empty: it may stop): calibrated mean under TARGET with rounds left."""
    rounds = data.get("rounds") if isinstance(data.get("rounds"), int) else 0
    off = min(offset(root), MAX_PUSH)
    if (m := max(round(mean(data) - off, 1), 1.0)) < TARGET and rounds < MAX_ROUNDS:
        cut = f" (your {mean(data):.1f} less {off:g} of your recorded over-scoring vs the owner)" if off else ""
        return (f"the mean score is {m:.1f}{cut}, under {TARGET}: rework the weakest beats again "
                f"(round {rounds + 1} of at most {MAX_ROUNDS}, generator/prompts/animator.md)")
    return ""


def mean(data: dict) -> float:
    scores = [float(b["score"]) for b in data.get("beats") or [] if isinstance(b, dict) and _num(b.get("score"))]
    return sum(scores) / len(scores) if scores else 0.0


def strip_rows(vid: str, root: Path = ROOT) -> tuple[Path, Path]:
    """(first look, latest look) folders of the one-row frame strips `generator.run strips` writes."""
    s = cpath(root, "videos") / vid / "strips"
    return s / "first", s / "rows"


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
    """{score: mean rounded to 0.1, min, beats, reworked, rounds} of a valid report (the before/after pictures of the
    biggest gains were dropped on 2026-12-17: owner)."""
    scores = [b["score"] for b in data["beats"]]
    off = offset(root)
    raw = round(sum(scores) / len(scores), 1)
    entry = {"score": max(round(raw - off, 1), 1.0), "min": min(scores),
             "beats": len(scores),
             "reworked": sum(1 for b in data["beats"] if str(b.get("changed") or "").strip()),
             "rounds": int(data.get("rounds") or 0)}
    if off:
        entry |= {"raw": raw, "offset": off}   # score is calibrated to the owner's eye (2026-12-16)
    return entry
