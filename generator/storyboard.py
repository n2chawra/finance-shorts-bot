"""The storyboard of a Short on a "room first" channel (owner, 2026-12-29; renderer/craft.py `lived_problems` is the
same rule on the script and the beat code). How Your House Works kept 96-99% of its viewers at 3 s and 39-55% at 10 s:
its pictures were cutaways from frame 0. Before any beat is coded the director writes six panels and a fresh reviewer
(generator/prompts/storyboard_reviewer.md) scores them with the sound off, into
channels/<slug>/videos/<id>/storyboard.json:

    {"panels": [{"at": "0s", "shows": "what is on screen, one sentence", "view": "lived|cut|under|part",
                 "changed": "what changed since the panel before"}, ... 3s, 6s, 10s, harm, payoff],
     "scores": [n, n, n, n, n, n],      (one per panel, 1-10)
     "answers": ["the reviewer's answers to its questions"],
     "mean": the mean of the six (code recomputes it), "rounds": 1..MAX_ROUNDS, "passed": true|false}

`python -m generator.run storyboard <id> --channel <slug>` checks it and records the step; lint and the render refuse
a Short of such a channel until that step has passed. A channel turns it on with `lived.since` (YYYYMMDD) in its
channel.json; Shorts dated before it, long videos and every other channel are untouched.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from .channels import cpath
from .settings import ROOT

FILE = "storyboard.json"
AT = ("0s", "3s", "6s", "10s", "harm", "payoff")
VIEWS = ("lived", "cut", "under", "part")
TARGET = 7.0        # the mean the panels are redrawn up to
PANEL_MIN = 6       # no panel under this
MAX_ROUNDS = 3
TOLERANCE = 0.05
AGENT = "storyboard"


def path(vid: str, root: Path = ROOT) -> Path:
    return cpath(root, "videos") / vid / FILE


def load(vid: str, root: Path = ROOT) -> dict | None:
    """storyboard.json, or None when there is none (raises on a file that is not JSON)."""
    f = path(vid, root)
    return json.loads(f.read_text(encoding="utf-8")) if f.is_file() else None


def rule(root: Path = ROOT) -> dict:
    """The channel's `lived` block when it is switched on (`since` set), else {}."""
    from . import pack
    r = pack.load(root=root).get("lived")
    return r if isinstance(r, dict) and r.get("since") else {}


def needed(vid: str, root: Path = ROOT, lived: dict | None = None) -> bool:
    """Whether this video needs a passed storyboard: a Short (v-YYYYMMDD-NN) dated on or after the channel's
    `lived.since`. Long videos, undated ids and channels without the switch never do."""
    lived = rule(root) if lived is None else lived
    m = re.match(r"v-(\d{8})-", vid)
    return bool(lived and lived.get("since")) and bool(m) and m.group(1) >= str(lived["since"])


def _num(v: object) -> bool:
    return not isinstance(v, bool) and isinstance(v, (int, float))


def _text(v: object) -> bool:
    return isinstance(v, str) and bool(v.strip())


def mean(data: dict) -> float:
    """The mean of the six panel scores (0 when one is missing or out of range)."""
    s = data.get("scores")
    ok = isinstance(s, list) and len(s) == len(AT) and all(_num(v) and 1 <= v <= 10 for v in s)
    return sum(s) / len(s) if ok else 0.0


def validate(data: object) -> list[str]:
    """What is wrong with a storyboard.json's form (empty: valid). The scores' bar is `short_of`."""
    if not isinstance(data, dict):
        return ["storyboard.json must be an object {panels, scores, answers, mean, rounds, passed}"]
    out = []
    panels = data.get("panels")
    if not isinstance(panels, list) or len(panels) != len(AT):
        out.append(f"`panels` must list exactly {len(AT)} panels, at {', '.join(AT)}")
        panels = panels if isinstance(panels, list) else []
    for i, p in enumerate(panels[:len(AT)]):
        name = f"panel {AT[i]}"
        if not isinstance(p, dict):
            out.append(f"{name} must be an object {{at, shows, view, changed}}")
            continue
        if p.get("at") != AT[i]:
            out.append(f"panels[{i}].at must be {AT[i]!r} (the panels in order: {', '.join(AT)})")
        if not _text(p.get("shows")):
            out.append(f"{name}: `shows` must say what is on screen in one sentence")
        if p.get("view") not in VIEWS:
            out.append(f"{name}: `view` must be one of {', '.join(VIEWS)}")
        elif i == 0 and p["view"] != "lived":
            out.append(f"panel 0s is view {p['view']!r}: frame 0 is the room as people live in it (\"lived\"), the odd thing "
                       f"happening in it; the wall opens after")
        if not isinstance(p.get("changed"), str) or (i > 0 and not p["changed"].strip()):
            out.append(f"{name}: `changed` must say what changed since the panel before"
                       + (" (empty on the first panel)" if i == 0 else ": a panel where nothing changed is a held picture"))
    scores = data.get("scores")
    if not isinstance(scores, list) or len(scores) != len(AT) or not all(_num(v) and 1 <= v <= 10 for v in scores):
        out.append(f"`scores` must be {len(AT)} numbers from 1 to 10, one per panel")
    ans = data.get("answers")
    if not isinstance(ans, list) or not ans or not all(_text(a) or isinstance(a, dict) for a in ans):
        out.append("`answers` must list the reviewer's answers to its questions (generator/prompts/storyboard_reviewer.md)")
    m = mean(data)
    if not _num(data.get("mean")):
        out.append("`mean` must be the mean of the six scores")
    elif m and abs(float(data["mean"]) - m) > TOLERANCE:
        out.append(f"`mean` {data['mean']} is not the mean of the six scores ({m:.2f})")
    r = data.get("rounds")
    if isinstance(r, bool) or not isinstance(r, int) or not 1 <= r <= MAX_ROUNDS:
        out.append(f"`rounds` must be a whole number from 1 to {MAX_ROUNDS}: the rounds of redrawing done")
    if not isinstance(data.get("passed"), bool):
        out.append("`passed` must be true or false")
    return out


def short_of(data: dict) -> list[str]:
    """Why a well-formed storyboard has not passed yet (empty: it has)."""
    out = []
    m, scores = mean(data), data.get("scores") or []
    left = MAX_ROUNDS - int(data.get("rounds") or 0)
    more = (f"redraw the weakest panels and have them scored again (round {int(data.get('rounds') or 0) + 1} of at most {MAX_ROUNDS})"
            if left > 0 else f"{MAX_ROUNDS} rounds are done: fail the video (`python -m generator.run fail <id> --reason \"storyboard\"`), "
                             f"its topic goes back to the feed")
    if m < TARGET:
        out.append(f"the storyboard's mean is {m:.1f}, under {TARGET:g}: {more}")
    if low := [f"{AT[i]} ({v:g})" for i, v in enumerate(scores) if v < PANEL_MIN]:
        out.append(f"panel {', '.join(low)} scores under {PANEL_MIN}: {more}")
    if not out and data.get("passed") is not True:
        out.append("`passed` is false though the scores reach the bar: the reviewer sets it true when it passes the panels")
    if out and data.get("passed") is True:
        out.append("`passed` is true though the scores are short of the bar")
    return out


def problems(vid: str, root: Path = ROOT) -> list[str]:
    """What is wrong with videos/<id>/storyboard.json, form and bar (empty: a passed storyboard)."""
    try:
        data = load(vid, root)
    except (OSError, ValueError) as e:
        return [f"storyboard.json is not valid JSON: {e}"]
    if data is None:
        return [f"no storyboard.json for {vid}: six panels ({', '.join(AT)}) scored by a fresh reviewer before any beat is "
                f"coded (the channel's prompts/director.md \"The storyboard\")"]
    return validate(data) or short_of(data)


def failed(data: object) -> bool:
    """A well-formed storyboard still short of the bar after MAX_ROUNDS: the video fails."""
    return isinstance(data, dict) and not validate(data) and bool(short_of(data)) and data.get("rounds") == MAX_ROUNDS


def gate(vid: str, steps: list[dict], root: Path = ROOT, lived: dict | None = None) -> list[str]:
    """Why lint and the render refuse this video (empty: go, or the channel has no such rule): the storyboard is
    missing, not passed, or its step was never recorded. `steps`: the video's run.json."""
    if not needed(vid, root, lived):
        return []
    if bad := problems(vid, root):
        return [f"storyboard: {p}" for p in bad]
    if not any(s.get("agent") == AGENT and s.get("status") == "ok" for s in steps):
        return [f"storyboard: not recorded yet; run `python -m generator.run storyboard {vid}` before coding or drawing a beat"]
    return []


def note(data: dict) -> str:
    return f"storyboard {mean(data):.1f} (lowest {min(data['scores']):g}) after {data['rounds']} round{'s' if data['rounds'] != 1 else ''}"
