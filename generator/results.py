"""How a Short did, on every platform it went out on (owner, 2026-12-23: "my Shorts are doing good in Facebook, so
judging from just YouTube would hurt").

Topic picking used to learn from YouTube alone. A Short YouTube never showed (Longwa: 3 views) was read as a topic
result, and a Reel that did well on Facebook taught nothing. This module turns one row of `metrics/videos.json` into
one result:

- **per platform**: log2 of the video's number over the channel's own median there (0 = typical, 1 = twice, -1 =
  half), clamped. YouTube: `views48h`, else `views48hLive`, else `views` once the Short is 48 h old. Facebook:
  `fbPlays48h`, else `fbPlays` once the Reel is 48 h old, plus a small bonus for shares and followers gained per
  play against the Page's own average.
- **shown**: under `YT_MIN_SHOWN` views (`FB_MIN_SHOWN` plays) the platform never showed it: no result there.
- **weights**: each platform's share of the channel's views of the last `WEIGHT_DAYS` days; a platform with
  `MIN_MEASURED` shown videos never counts under `WEIGHT_FLOOR`. Facebook counts from `MIN_MEASURED` shown Reels;
  before that the channel is 100% YouTube and every reader of this module gets exactly the old YouTube numbers.
- A **Facebook-only channel** (Channel.settings.facebookOnly) is read on Facebook alone from its first Reel.
- **combined**: the weighted mean over the platforms that showed it; shown on neither, None.
- **verdict**: `hit` when strong on either platform, `flop` only when weak on every platform that showed it,
  `not shown`, else `normal`.

    python -m generator.results --channel <slug> [--days N] [--json]

Python reads the numbers; nothing here writes a file.
"""
from __future__ import annotations

import json
import math
import statistics
from datetime import datetime, timedelta, timezone
from pathlib import Path

from .channels import cpath
from .settings import ROOT, facebook_only

PLATFORMS = ("youtube", "facebook")
YT_MIN_SHOWN = 150      # views: under this YouTube never took the Short past its first handful of viewers (our Shorts
                        # sit around 1,000 at 48 h; the ones it didn't pick up stop at 0-130)
FB_MIN_SHOWN = 150      # plays: the same floor for a Reel (a Reel the Page's followers alone saw)
MATURE_HOURS = 48       # a total (`views`, `fbPlays`) stands in for the 48 h number from this age
RESULT_CLAMP = 4.0      # a video counts at most 16x above or below the median (topicfit.REACH_CLAMP)
WEIGHT_DAYS = 14        # platform weights: views of the videos published in this window
MIN_MEASURED = 5        # shown videos before a platform counts at all (Facebook) and before it gets the floor
WEIGHT_FLOOR = 0.20     # a measured platform never counts under this share
HIT_AT = 1.0            # log2: twice the median or more is strong
FLOP_AT = -1.0          # half the median or less is weak
# Facebook's extra signals: shares and followers gained per play vary far more from Reel to Reel than plays do, and
# say the topic travelled. Each is log2 of the Reel's rate over the Page's own (pooled) rate, clamped to one
# doubling, and worth a modest part of a doubling of plays; together never more than FB_BONUS_CAP.
FB_SHARE_W = 0.25
FB_FOLLOW_W = 0.15
FB_BONUS_CAP = 0.5


def _num(x: object) -> float | None:
    return float(x) if isinstance(x, (int, float)) and not isinstance(x, bool) else None


def _when(s: object) -> datetime | None:
    try:
        d = datetime.fromisoformat(str(s).replace("Z", "+00:00"))
    except ValueError:
        return None
    return d if d.tzinfo else d.replace(tzinfo=timezone.utc)


def _mature(at: object, now: datetime) -> bool:
    d = _when(at)
    return d is not None and now - d >= timedelta(hours=MATURE_HOURS)


def number(video: dict, platform: str, now: datetime | None = None) -> float | None:
    """The video's number on a platform: its 48 h figure, else its total once it is 48 h old; None until then."""
    now = now or datetime.now(timezone.utc)
    if platform == "youtube":
        for k in ("views48h", "views48hLive"):
            if (x := _num(video.get(k))) is not None:
                return x
        return _num(video.get("views")) if _mature(video.get("publishAt"), now) else None
    if (x := _num(video.get("fbPlays48h"))) is not None:
        return x
    return _num(video.get("fbPlays")) if _mature(video.get("fbPostedAt") or video.get("publishAt"), now) else None


def shown(video: dict, platform: str, now: datetime | None = None) -> bool:
    """Whether the platform showed the video at all: its number is in and at least the platform's floor."""
    x = number(video, platform, now)
    return x is not None and x >= (YT_MIN_SHOWN if platform == "youtube" else FB_MIN_SHOWN)


def unseen_on_youtube(video: dict) -> bool:
    """A Short YouTube never showed: its 48 h views, else its total views, are in and under YT_MIN_SHOWN. Its stayed
    to watch and % viewed are a handful of viewers' and teach nothing (topicfit, topics.context)."""
    x = next((n for k in ("views48h", "views48hLive", "views") if (n := _num(video.get(k))) is not None), None)
    return x is not None and x < YT_MIN_SHOWN


def base(videos: list[dict], now: datetime | None = None, fmt: str | None = "short", strict: bool = False,
         fb_only: bool = False) -> dict:
    """The channel's own yardstick: each platform's median, the Page's share and follower rates, how many videos each
    platform showed, and the platform weights. `two` is True once Facebook counts. `strict` (channel.json
    `topics.shownOnly`) applies the not-shown rule to `equivalent_views` on YouTube alone too."""
    now = now or datetime.now(timezone.utc)
    vids = [v for v in videos if isinstance(v, dict) and (fmt is None or v.get("format", "short") == fmt)]
    nums = {p: [x for v in vids if (x := number(v, p, now)) is not None] for p in PLATFORMS}
    measured = {p: sum(1 for v in vids if shown(v, p, now)) for p in PLATFORMS}
    two = fb_only or measured["facebook"] >= MIN_MEASURED
    reels = [v for v in vids if shown(v, "facebook", now) and (_num(v.get("fbPlays")) or number(v, "facebook", now))]
    plays = sum(_num(v.get("fbPlays")) or number(v, "facebook", now) or 0.0 for v in reels)
    rates = {k: (sum(_num(v.get(key)) or 0.0 for v in reels) / plays if plays else None)
             for k, key in (("shares", "fbShares"), ("followers", "fbFollowers"))}
    weights = {"youtube": 1.0, "facebook": 0.0}
    if fb_only:
        weights = {"youtube": 0.0, "facebook": 1.0}
        nums["youtube"], measured["youtube"] = [], 0
    elif two:
        def total(days: int | None) -> dict[str, float]:
            cut = now - timedelta(days=days) if days else None
            inside = [v for v in vids if cut is None or ((d := _when(v.get("publishAt"))) is not None and d >= cut)]
            return {"youtube": sum(_num(v.get("views")) or 0.0 for v in inside),
                    "facebook": sum(_num(v.get("fbPlays")) or 0.0 for v in inside)}
        t = total(WEIGHT_DAYS)
        if sum(t.values()) <= 0:
            t = total(None)
        if (s := sum(t.values())) > 0:
            share = t["facebook"] / s
            lo = WEIGHT_FLOOR                                                    # Facebook is measured here
            hi = 1.0 - WEIGHT_FLOOR if measured["youtube"] >= MIN_MEASURED else 1.0
            share = max(lo, min(hi, share))
            weights = {"youtube": round(1.0 - share, 3), "facebook": round(share, 3)}
    return {"median": {p: statistics.median(nums[p]) if nums[p] else None for p in PLATFORMS},
            "measured": measured, "weights": weights, "two": two, "strict": bool(strict), "fb_only": fb_only, "rates": rates,
            "now": now.isoformat()}


def channel_base(root: Path = ROOT, videos: list[dict] | None = None, fmt: str | None = "short",
                 now: datetime | None = None) -> dict:
    """`base` for the active channel, with its `topics.shownOnly` rule."""
    from . import topics
    from . import reeljudge
    judged = fmt == "short" and reeljudge.on(root)     # these Pages are judged on Facebook alone (owner, 2026-12-25)
    b = base(load(root) if videos is None else videos, now, fmt, strict=topics.rules(root).get("shownOnly") is True,
             fb_only=judged or facebook_only(root))
    return {**b, "reel_judge": True} if judged else b


def _now(b: dict) -> datetime:
    return _when(b.get("now")) or datetime.now(timezone.utc)


def _bonus(video: dict, b: dict) -> float:
    """Facebook's shares and followers per play against the Page's own rates (see FB_SHARE_W)."""
    plays = _num(video.get("fbPlays")) or _num(video.get("fbPlays48h"))
    if not plays:
        return 0.0
    out = 0.0
    for k, key, w in (("shares", "fbShares", FB_SHARE_W), ("followers", "fbFollowers", FB_FOLLOW_W)):
        avg, got = (b.get("rates") or {}).get(k), _num(video.get(key))
        if not avg or got is None:
            continue
        # half an event added to both sides so 0 shares stays finite
        out += w * max(-1.0, min(1.0, math.log2((got + 0.5) / plays / (avg + 0.5 / plays))))
    return max(-FB_BONUS_CAP, min(FB_BONUS_CAP, out))


def result(video: dict, platform: str, b: dict, floor: bool = True) -> float | None:
    """log2 of the video's number over the channel's median on one platform, clamped; None when the platform has no
    number, no median, or (with `floor`) never showed it."""
    now = _now(b)
    x, med = number(video, platform, now), (b.get("median") or {}).get(platform)
    if x is None or med is None or (floor and not shown(video, platform, now)):
        return None
    r = math.log2((x + 1) / (med + 1))
    if platform == "facebook":
        r += _bonus(video, b)
    return max(-RESULT_CLAMP, min(RESULT_CLAMP, r))


def per_platform(video: dict, b: dict) -> dict[str, float]:
    """The platforms that showed the video, each with its result. Facebook only once it counts for the channel."""
    out = {}
    for p in PLATFORMS:
        if p == "facebook" and not b.get("two"):
            continue
        if (r := result(video, p, b)) is not None:
            out[p] = r
    return out


def combined(video: dict, b: dict) -> float | None:
    """The video's one result: the weighted mean of the platforms that showed it. A video one platform never showed
    counts on the other only; shown on neither, None."""
    rs = per_platform(video, b)
    w = sum((b.get("weights") or {}).get(p, 0.0) for p in rs)
    if not rs:
        return None
    if w <= 0:
        return sum(rs.values()) / len(rs)
    return sum(r * b["weights"][p] for p, r in rs.items()) / w


def verdict(video: dict, b: dict) -> str:
    """`hit` (strong on either platform), `flop` (weak on every platform that showed it), `not shown`, or `normal`."""
    if b.get("reel_judge"):     # fixed bars, not the Page's median (generator/reeljudge.py)
        from . import reeljudge
        return {"stuck": "flop", "moving": "normal", "breakout": "hit", "waiting": "too new"}.get(v := reeljudge.verdict(video)[0], v)
    rs = per_platform(video, b)
    if not rs:
        return "not shown"
    if any(r >= HIT_AT for r in rs.values()):
        return "hit"
    if all(r <= FLOP_AT for r in rs.values()):
        return "flop"
    return "normal"


def flop(video: dict, b: dict) -> bool:
    return verdict(video, b) == "flop"


def hit(video: dict, b: dict) -> bool:
    return verdict(video, b) == "hit"


def equivalent_views(video: dict, b: dict) -> float | None:
    """The result as YouTube-equivalent 48 h views (median x 2^combined), for code that expects a view count.

    While the channel is YouTube only (`two` False) this is the YouTube number itself, floor or not: there low views
    are the only result we have, and How Tech Works learned its visible-payoff rule from exactly those Shorts (16-143
    views), so every reader ranks as before. A channel that sets `topics.shownOnly` (`strict`) drops a Short YouTube
    never showed even then. Once Facebook counts, such a Short is read on Facebook alone, and one neither showed
    has no result."""
    if not b.get("two"):
        now = _now(b)
        return number(video, "youtube", now) if not b.get("strict") or shown(video, "youtube", now) else None
    c, med = combined(video, b), (b.get("median") or {}).get("youtube")
    if c is None:
        return None
    if med is None:   # no YouTube number yet on the whole channel: Facebook's median carries the scale
        med = (b.get("median") or {}).get("facebook") or 0.0
    return round((med + 1) * 2 ** c - 1, 1)


def load(root: Path = ROOT) -> list[dict]:
    """The active channel's rows of metrics/videos.json ([] when missing or unreadable)."""
    path = cpath(root, "metrics/videos.json")
    try:
        vids = json.loads(path.read_text(encoding="utf-8")).get("videos", []) if path.is_file() else []
    except (OSError, ValueError):
        return []
    return [v for v in vids if isinstance(v, dict)]


def table(root: Path = ROOT, days: int = 14, now: datetime | None = None) -> dict:
    """The research agent's nightly read: every Short of the last `days` days with its numbers and verdict, newest
    first, and the channel's medians and platform weights."""
    now = now or datetime.now(timezone.utc)
    vids = [v for v in load(root) if v.get("format", "short") == "short" and v.get("id")]
    b = channel_base(root, vids, now=now)
    try:
        hist = json.loads(cpath(root, "history/history.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        hist = []
    feed = {e.get("id"): (e.get("topic") or {}).get("feed_id") for e in hist if isinstance(e, dict)}
    title = {e.get("id"): e.get("title") for e in hist if isinstance(e, dict)}
    cut = now - timedelta(days=days)
    rows = []
    for v in vids:
        at = v.get("publishAt") or v.get("fbPostedAt")
        d = _when(at)
        if d is None or d < cut or d > now:
            continue
        rs, c = per_platform(v, b), combined(v, b)
        rows.append({"id": v["id"], "feed_id": feed.get(v["id"]), "title": v.get("title") or title.get(v["id"]),
                     "publishAt": at,
                     "youtube48h": number(v, "youtube", now), "facebookPlays": number(v, "facebook", now),
                     "shares": _num(v.get("fbShares")), "followers": _num(v.get("fbFollowers")),
                     "youtube": round(rs["youtube"], 2) if "youtube" in rs else None,
                     "facebook": round(rs["facebook"], 2) if "facebook" in rs else None,
                     "combined": round(c, 2) if c is not None else None,
                     "equivalentViews": equivalent_views(v, b) if c is not None else None,
                     "verdict": verdict(v, b) if b.get("reel_judge") or _in(v, b) else "too new"})
    rows.sort(key=lambda r: str(r["publishAt"]), reverse=True)
    return {"days": days, "medians": b["median"], "weights": b["weights"], "measured": b["measured"],
            "facebookCounts": b["two"],
            "note": ("combined = log2 against the channel's own median, platforms weighed by their share of the last "
                     f"{WEIGHT_DAYS} days' views (0 typical, 1 twice, -1 half). hit = {2 ** HIT_AT:g}x the median or "
                     f"more on either platform; flop = {2 ** FLOP_AT:g}x or less on every platform that showed it; "
                     f"not shown = under {YT_MIN_SHOWN} views and {FB_MIN_SHOWN} plays: no result, never a topic "
                     "lesson; too new = no 48 h number yet."
                     + ("" if b["two"] else f" Facebook has under {MIN_MEASURED} shown Reels here: YouTube only.")),
            "shorts": rows}


def _in(video: dict, b: dict) -> bool:
    """Whether any platform that counts for the channel has the video's number yet."""
    now = _now(b)
    return any(number(video, p, now) is not None for p in PLATFORMS if (b.get("two") if p == "facebook" else not b.get("fb_only")))


def main(argv: list[str] | None = None) -> int:
    import argparse
    import sys
    from . import channels
    ap = argparse.ArgumentParser(description="How each recent Short did on YouTube and Facebook together.")
    ap.add_argument("--channel")
    ap.add_argument("--days", type=int, default=14)
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args(argv)
    if a.channel:
        channels.use(a.channel)
    t = table(ROOT, a.days)
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if a.json:
        print(json.dumps(t, indent=2, ensure_ascii=False))
        return 0
    f = lambda x, n=0: "-" if x is None else f"{x:,.{n}f}"   # noqa: E731
    print(f"medians: YouTube {f(t['medians']['youtube'])} views at 48 h, Facebook {f(t['medians']['facebook'])} plays"
          f"   weights: YouTube {t['weights']['youtube']:.0%}, Facebook {t['weights']['facebook']:.0%}"
          f"   shown: YouTube {t['measured']['youtube']}, Facebook {t['measured']['facebook']}")
    print(f"{'id':15} {'verdict':9} {'comb':>5} {'YT 48h':>7} {'FB plays':>8} {'shares':>6} {'follow':>6}  feed topic / title")
    for r in t["shorts"]:
        print(f"{r['id']:15} {r['verdict']:9} {f(r['combined'], 2):>5} {f(r['youtube48h']):>7} {f(r['facebookPlays']):>8} "
              f"{f(r['shares']):>6} {f(r['followers']):>6}  {r['feed_id'] or '-'} | {r['title'] or ''}")
    print(t["note"])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
