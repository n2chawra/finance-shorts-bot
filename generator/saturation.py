"""Crowded topics: supply against demand (owner, 2026-11-28; reworked 2026-12-03).

28 Nov: Craze & Crash and Disaster Desk picked the stories every faceless channel was telling that same week (33 new
videos on FedEx's blackjack night in 7 days, 26 on Nike's $35 swoosh, 16 on Colgan 3407), and theirs died with
0-75 views, so a crowded topic was blocked outright.

3 Dec (owner: "it does not mean make videos no one watches… it contradicts demand and supply"): the block threw away
21 of Geography's 25 open topics, whose copies were getting 1,000-1,500 views against our median of 735. A crowded
story is now one part of the topic score, `crowd`: how the recent same-story videos are doing *against our own
channel's views*, minus a burst of copies this week (halved while the copies still beat us), plus a bonus when small
channels break out on it or nobody told it yet. A dead pile sinks; a story viewers still want stays. Nothing is blocked
(never a gap); a plan on a crowded story must say its own angle (`topics.check_plan`, `topic.angle_vs_crowd`).

`workers/saturation.ts` (the Saturation workflow, nightly) writes the counts into
`channels/<slug>/research/saturation.json`.
"""
import json
import math
import statistics
from datetime import date, datetime
from pathlib import Path

from .settings import ROOT
from .channels import cpath

FILE = Path("improvement") / "research" / "saturation.json"
FRESH_DAYS = 10        # an older check no longer counts (the workflow re-checks every 4 days)
DEMAND_WEIGHT = 0.3    # per doubling of the copies' median views over ours, capped at 2 doublings either way
BURST_FREE = 5         # same-story videos in 7 days that cost nothing
BURST_STEP, BURST_CAP = 0.1, 0.6   # then this much each, at most this much; halved while the copies beat our median
BREAKOUT_SHARE, BREAKOUT_BONUS = 0.3, 0.3   # this share of the copies beating their channel's subscribers: pushed
OPEN_MAX, OPEN_BONUS = 3, 0.2      # at most this many copies in 30 days: an open story
FLOOR, CEIL = -1.5, 0.8
ANGLE_BURST = 5        # a plan on a story with this many copies this week (or a negative crowd part) names its angle
MIN_LONGS = 3          # long topics compare with our long videos once we have this many measured


def load(root: Path = ROOT) -> dict[str, dict]:
    path = cpath(root, FILE)
    if not path.is_file():
        return {}
    try:
        topics = json.loads(path.read_text(encoding="utf-8")).get("topics") or {}
    except (OSError, ValueError):
        return {}
    return {k: v for k, v in topics.items() if isinstance(v, dict)}


def of(topic_id: str, root: Path = ROOT) -> dict | None:
    return load(root).get(topic_id)


def _age(checked: object, today: str) -> int | None:
    try:
        return (date.fromisoformat(today) - datetime.fromisoformat(str(checked).replace("Z", "+00:00")).date()).days
    except ValueError:
        return None


def fresh(v: dict | None, today: str) -> dict | None:
    """The verdict while it still counts, else None."""
    if not v:
        return None
    age = _age(v.get("checkedAt"), today)
    return v if age is not None and age <= FRESH_DAYS else None


def our_median(root: Path = ROOT, fmt: str = "short") -> float | None:
    """Our channel's median 48 h views (the public counter's when Analytics hasn't one yet); a long topic uses our
    long videos once MIN_LONGS are measured, else our Shorts."""
    path = cpath(root, "metrics/videos.json")
    try:
        vids = json.loads(path.read_text(encoding="utf-8")).get("videos", []) if path.is_file() else []
    except (OSError, ValueError):
        return None

    def views(f: str) -> list[float]:
        out = []
        for v in vids:
            if v.get("format", "short") != f:
                continue
            x = next((v[k] for k in ("views48h", "views48hLive") if isinstance(v.get(k), (int, float))), None)
            if x is not None:
                out.append(float(x))
        return out
    longs = views("long") if fmt == "long" else []
    xs = longs if len(longs) >= MIN_LONGS else views("short")
    return statistics.median(xs) if xs else None


def parts(v: dict, ours: float | None) -> dict[str, float]:
    """The crowd part's pieces for one verdict (see the module doc)."""
    out: dict[str, float] = {}
    recent7, recent30 = int(v.get("recent7") or 0), int(v.get("recent30") or 0)
    med = v.get("median30")
    ratio = None
    if isinstance(med, (int, float)) and ours:
        ratio = (med + 1) / (ours + 1)
        out["demand"] = round(DEMAND_WEIGHT * max(-2.0, min(2.0, math.log2(ratio))), 2)
    if recent7 > BURST_FREE:
        burst = min(BURST_CAP, BURST_STEP * (recent7 - BURST_FREE))
        out["burst"] = -round(burst / 2 if ratio is not None and ratio >= 1 else burst, 2)
    b = v.get("breakouts30")
    if isinstance(b, (int, float)) and recent30:
        if b >= 2 and b / recent30 >= BREAKOUT_SHARE:
            out["breakouts"] = BREAKOUT_BONUS
        elif b == 0 and recent30 >= 5:
            out["breakouts"] = -BREAKOUT_BONUS
    if recent30 <= OPEN_MAX:
        out["open"] = OPEN_BONUS
    return out


def score(v: dict, ours: float | None) -> float:
    return round(max(FLOOR, min(CEIL, sum(parts(v, ours).values()))), 2)


def crowd_part(topic_id: str, today: str, ours: float | None, root: Path = ROOT, table: dict | None = None) -> float | None:
    """The topic score's `crowd` part, or None (never checked, or the check is too old)."""
    v = fresh((table if table is not None else load(root)).get(topic_id), today)
    return None if v is None else score(v, ours)


def snapshot(topic_id: str | None, today: str, fmt: str, root: Path = ROOT) -> dict | None:
    """What the crowd looked like when a video was made, kept in its history entry so our results can be read by
    crowd later (`topics.own_summary` → `crowd`)."""
    v = fresh(of(topic_id, root), today) if topic_id else None
    if v is None:
        return None
    ours = our_median(root, fmt)
    return {**{k: v.get(k) for k in ("recent7", "recent30", "median30", "breakouts30")}, "our_median": ours, "score": score(v, ours)}


def group(snap: dict | None) -> str | None:
    """A history entry's crowd group: open, crowded_hot (a crowd whose copies do at least as well as us), crowded_dead."""
    if not isinstance(snap, dict):
        return None
    if int(snap.get("recent30") or 0) <= OPEN_MAX:
        return "open"
    if int(snap.get("recent7") or 0) >= ANGLE_BURST or (snap.get("score") or 0) < 0:
        return "crowded_dead" if (snap.get("score") or 0) < 0 else "crowded_hot"
    return "told"


def needs_angle(topic_id: str, today: str, ours: float | None, root: Path = ROOT) -> str | None:
    """Why a plan on this topic must name its own angle (`topic.angle_vs_crowd`), or None."""
    v = fresh(of(topic_id, root), today)
    if v is None:
        return None
    s = score(v, ours)
    if s < 0 or int(v.get("recent7") or 0) >= ANGLE_BURST:
        return (f"{v.get('recent7')} same-story videos in 7 days, {v.get('recent30')} in 30 (median {v.get('median30')} "
                f"views; crowd {s:+})")
    return None
