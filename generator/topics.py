"""The research topic feed: video ideas the research agent found, ready for the planner.

`improvement/research/topics.json` (written only by the research agent):

    {"topics": [{"id": "2026-10-16-sip-record-inflows", "title": "...", "category": "sip", "format": "short",
                 "kind": "news | trend | seasonal | evergreen", "priority": "breaking | trending | high | normal",
                 "templates": ["any"], "angle": "...", "why_now": "...",
                 "facts": [{"label", "value", "unit", "currency", "as_of", "source", "url"}], "verify": ["claim to check"],
                 "sources": ["https://..."], "found": "YYYY-MM-DD", "expires": "YYYY-MM-DD", "status": "new"}]}

A topic is used once: a video records it as `plan.topic.feed_id`, and history makes it unavailable
(the video run never edits the feed, so it can't conflict with the research agent's branch).
Nothing in the feed is forced on a video any more (owner reset, 2026-10-21: the channel had turned
into a news channel nobody watched). A `breaking` or `trending` topic is offered first and jumps the
upload queue when a video takes it, but the planner picks what has demand.

A video run that finds a trend itself (the midday trend run) can't add it to the feed, so it carries
it in the plan instead: `plan.topic.trend = {"id": "trend-<today>-<slug>", "why_now", "sources": [urls], "found",
"expires", "facts"?}`; a news script's `feed_id` is then the trend's id. Both kinds of urgent video ship with a manifest `priority`, which puts them at the front
of the upload queue.
"""
from datetime import date, datetime, timedelta, timezone
import math
import json
import re
from pathlib import Path

from .settings import ROOT
from .channels import cpath, rel

# one feed per format: research writes the Shorts one, scout the long one
FILES = {"short": Path("improvement") / "research" / "topics.json",
         "long": Path("improvement") / "longform" / "topics.json"}
# topics no live format can tell, set aside by prune_file until their format reopens (kch-prune-count-usable,
# 2026-12-21); research's own hand-held topics stay in parked-topics.json, which prune never touches
OFF_MIX = Path("improvement") / "research" / "off-mix-topics.json"
FILE = FILES["short"]   # the Shorts feed, for messages that name it
PRIORITIES = ("breaking", "trending", "high", "normal")
URGENT = ("breaking", "trending")   # must be taken next, and jump the upload queue
TREND_DAYS = 3                       # a trend found by a video run stays urgent this long
SHOWN = 16  # topics listed to the planner, best score first
# Every unused topic competes, old or new (owner, 2026-10-24: "what if the old topics were actually
# good"): the planner sees the best by score, not the newest, and `prune` drops what is stale or weak
# so the feed doesn't pile up.
STALE_DAYS = 21     # an unused evergreen topic this old is dropped: research has had three weeks to beat it
MAX_OPEN = 30       # at most this many open topics per feed; the lowest scores go first
AGE_PENALTY = 0.03  # score lost per day since found (a 21-day-old topic loses 0.63, about a 4x smaller reference)


def _read(root: Path, fmt: str) -> list[dict]:
    path = cpath(root, FILES[fmt])
    if not path.is_file():
        return []
    return [t for t in json.loads(path.read_text(encoding="utf-8")).get("topics", []) if isinstance(t, dict) and t.get("id")]


def load(root: Path = ROOT, fmt: str = "short") -> list[dict]:
    """A format's feed. The long feed also offers the research feed's `"format": "long"` topics (2026-11-22: the
    new channels' setups put 13-18 sourced long topics there, while Studio's state read only longform/topics.json,
    which held one; research proposals long-topics-feed-gap and dd-research-topics-format-long). Scout's entry
    wins when both have the same id."""
    own = _read(root, fmt)
    if fmt != "long":
        return own
    ids = {t["id"] for t in own}
    return own + [t for t in _read(root, "short") if t.get("format") == "long" and t["id"] not in ids]


def get(feed_id: str, root: Path = ROOT, fmt: str | None = None) -> dict | None:
    """A topic by id. Without a format, both feeds are searched (ids are unique across them)."""
    for f in ([fmt] if fmt else list(FILES)):
        found = next((t for t in load(root, f) if t["id"] == feed_id), None)
        if found:
            return found
    return None


def used_ids(entries: list[dict]) -> set[str]:
    return {e["topic"]["feed_id"] for e in entries if isinstance(e.get("topic"), dict) and e["topic"].get("feed_id")}


def why_unavailable(topic: dict, entries: list[dict], today: str) -> str | None:
    if topic.get("status", "new") != "new":
        return f"its status is {topic.get('status')!r}"
    if (topic.get("expires") or "9999-12-31") < today:
        return f"it expired on {topic['expires']}"
    if topic["id"] in used_ids(entries):
        return "an earlier video already used it"
    return None


DEMAND_CAP = 7.0      # log10 views: past 10M a reference proves nothing more (a 54M video must not win alone)
OURS_WEIGHT = 0.5     # how much our own results in a format move its topics, per doubling vs our median
CATEGORY_WEIGHT = 0.3 # the same for a topic category (borders, chips, fashion): categories are smaller groups
MIN_VERDICT = 2      # Shorts measured before own_results calls a story or category winning or losing
STAYED_SHARE = 0.6    # stayed to watch, per 10 points vs our average, counts this share of a weight
EXPLORE = {0: 0.5, 1: 0.25}   # a format we told 0 or 1 times in the last RECENT Shorts: try it (owner, 2026-10-26)
OVERUSED = (4, -0.25)         # told this many times or more in the last RECENT: give others a turn
RECENT = 15


TIER_BONUS = 0.8      # core formats up, personal-budget (low) formats down
# Demand from breakouts (owner, 2026-11-11: "someone with millions of subscribers, any video will work because
# they have the audience... the channel with huge views and little subscribers is the right pick"): a reference
# whose views are many times its channel's subscribers proves the topic; a giant channel's ordinary video doesn't.
BREAKOUT = ((10.0, 1.0), (3.0, 0.6), (1.0, 0.0))   # views per subscriber at least -> bonus
BIG_CHANNEL_PENALTY = -0.6                           # fewer views than the channel has subscribers

# A channel's own topic rules (channel.json `topics`; owner, 2026-12-05, How Tech Works: the reference's views
# correlated -0.02 with our own views, and Shorts whose payoff is invisible flopped):
#   "demand": "gate"      the reference only proves people watch the subject: GATE_PASS at GATE_VIEWS+, else
#                         GATE_FAIL (the same rough size as log10 views, so other parts weigh as before); no breakout
#   "categoryWeight": x   our own results per topic category count x instead of CATEGORY_WEIGHT
#   "likes": true          our like rate per category is a small part too (topicfit has it per facet value)
#   "shownOnly": true      a Short YouTube never showed (under results.YT_MIN_SHOWN views) is no result at all, also
#                         while the channel has no Facebook numbers (Naksha Bharat: Longwa's 3 views)
#   "reach": true          topic fit also learns each facet value's effect on views (YouTube and Facebook together,
#                         generator/results.py); false turns it off; unset, the vocabularies in topicfit.REACH_VOCABS
#   "reelJudge": true      topics are judged and ordered by the Page's own Reels (generator/reeljudge.py)
#   "requireFacets": true  a Short's plan carries its topic's facets, so topic fit learns from every Short
#                         (owner, 2026-12-05: "don't make it a hard rule": what works is learned, not fixed)
#   "requireVisible": true a Short whose payoff is invisible (`facets.visible` "signal") can't be made (no channel uses it)
#   "sweep": {"facet": "lane", "per": 2, "bonus": x, "until": "YYYY-MM-DD"}
#                         a topic sweep (owner, 2026-12-09, Kaise Chalta Hai): until the date, a topic whose facet value
#                         has fewer than `per` Shorts made gets `bonus`, so every lane is tried before topic fit decides
#   "maxShare": {"lane=infra": 0.2, "window": 10}
#                         a facet value already over its share of the last `window` Shorts ranks MAX_SHARE_PENALTY lower
# A channel without the block ranks exactly as before.
GATE_VIEWS, GATE_PASS, GATE_FAIL = 100_000, 5.0, 4.0
MAX_SHARE_PENALTY = -1.5
INVISIBLE = ("its payoff is invisible (facets.visible signal): How Tech Works Shorts must show something visibly "
             "moving (owner, 2026-12-05)")


def rules(root: Path = ROOT) -> dict:
    """The active channel's `topics` block from channel.json ({} when it has none)."""
    from . import pack
    try:
        c = pack.load(root=root).get("topics")
    except (OSError, ValueError):
        return {}
    return c if isinstance(c, dict) else {}


def invisible(topic: dict | None, fmt: str, conf: dict) -> bool:
    """A Shorts topic whose payoff is invisible, on a channel that requires a visible one."""
    if fmt == "long" or not conf.get("requireVisible") or not isinstance(topic, dict):
        return False
    return ((topic.get("facets") or {}) if isinstance(topic.get("facets"), dict) else {}).get("visible") == "signal"


def _story(topic: dict) -> str | None:
    s = topic.get("stories") or []
    return s[0] if s else topic.get("story")


def _views48(v: dict):
    """A Short's views at 48 h: YouTube Analytics' figure, else the public counter's (`views48hLive`), which
    arrives days sooner (owner, 2026-11-27: India Maps had no Analytics figure yet, so it got no feedback)."""
    for k in ("views48h", "views48hLive"):
        if isinstance(v.get(k), (int, float)):
            return v[k]
    return None


def _results(rows: list[tuple[str | None, float | None, float | None]]) -> dict[str, dict]:
    """Per group: how many Shorts, their median 48 h views relative to the channel's median, and their
    stayed to watch (engaged views ÷ views) minus the channel's, in points of 0-1 (None until one is measured)."""
    import statistics
    views = [x for _, x, _ in rows if x is not None]
    stays = [y for _, _, y in rows if y is not None]
    overall = statistics.median(views) if views else 0
    base = statistics.mean(stays) if stays else None
    by: dict[str, tuple[list[float], list[float]]] = {}
    for g, x, y in rows:
        if not g:
            continue
        xs, ys = by.setdefault(g, ([], []))
        if x is not None:
            xs.append(x)
        if y is not None:
            ys.append(y)
    out = {}
    for g, (xs, ys) in by.items():
        if not xs and not ys:
            continue
        out[g] = {"n": len(xs), "relative": round((statistics.median(xs) + 1) / (overall + 1), 2) if xs else 1.0,
                  "stayed_n": len(ys),
                  "stayed_vs_channel": round(statistics.mean(ys) - base, 3) if ys and base is not None else None}
    return out


def context(entries: list[dict], root: Path = ROOT) -> dict:
    """What the channel itself knows about each format and each topic category (owner, 2026-11-27: "fix the
    topic feedback"): our Shorts' 48 h views relative to our median and their stayed to watch against our
    average (metrics/videos.json + history), per story and per category, and how often each story was told lately."""
    from .variety import story_of
    stories = {e["id"]: story_of(e) for e in entries if e.get("id")}
    cats = {e["id"]: (e.get("topic") or {}).get("category") for e in entries if e.get("id")}
    recent: dict[str, int] = {}
    for e in entries[-RECENT:]:
        if (s := stories.get(e.get("id", ""))):
            recent[s] = recent.get(s, 0) + 1
    path = cpath(root, "metrics/videos.json")
    vids = json.loads(path.read_text(encoding="utf-8")).get("videos", []) if path.is_file() else []
    # how a Short did is its result on YouTube and Facebook together, as YouTube-equivalent views (owner, 2026-12-23;
    # generator/results.py): the YouTube number itself until Facebook counts for the channel. A Short YouTube never
    # showed says nothing about stayed to watch (Longwa: 3 views, "98% stayed").
    from . import results
    rb = results.channel_base(root, vids)
    vids = [v for v in vids if v.get("format", "short") == "short" and v.get("id") in stories]
    measured = [(v["id"], results.equivalent_views(v, rb),
                 v.get("stayed") if isinstance(v.get("stayed"), (int, float)) and not results.unseen_on_youtube(v) else None)
                for v in vids]
    from . import saturation
    crowds = {e["id"]: saturation.group(e.get("crowd")) for e in entries if e.get("id")}
    from . import topicfit
    shorts = [e for e in entries if e.get("format", "short") == "short"]
    from . import facets as F
    feed, kind = topicfit._feed(root), F.kind_of(root)
    from . import reeljudge
    return {"recent": recent,
            # a Page judged by the Reel judge (generator/reeljudge.py; owner, 2026-12-25): its kinds and reviews
            "reel": reeljudge.context(root),
            # each Short's facets, oldest first: the sweep and maxShare rules count these (made, not measured)
            "made_facets": [topicfit.facets_of_entry(e, feed, kind) for e in shorts],
            # the channel's own topic rules (channel.json `topics`)
            "rules": rules(root),
            # what a topic is about (owner, 2026-12-04; generator/topicfit.py): facet values vs our stayed to watch
            "fit": topicfit.model(shorts, root),
            # crowded stories, weighed against our own views (owner, 2026-12-03; generator/saturation.py)
            "crowd": saturation.load(root),
            "our_median": {f: saturation.our_median(root, f) for f in ("short", "long")},
            "ours": _results([(stories.get(i), x, y) for i, x, y in measured]),
            "categories": _results([(cats.get(i), x, y) for i, x, y in measured]),
            # like rate per category (channel.json topics.likes; owner, 2026-12-05): a small tiebreaker after views
            "category_likes": category_likes([(cats.get(v["id"]), v.get("likes"), v.get("views")) for v in vids]),
            "crowd_groups": _results([(crowds.get(i), x, y) for i, x, y in measured])}


def category_likes(rows: list[tuple[str | None, object, object]]) -> dict[str, dict]:
    """Per category: like rate (likes per view) against ours, log2, from Shorts with topicfit.LIKES_MIN_VIEWS+ views."""
    from . import topicfit
    rated = [(g, r) for g, likes, views in rows if (r := topicfit.like_rate(likes, views)) is not None]
    if not rated:
        return {}
    base = sum(r for _, r in rated) / len(rated)
    by: dict[str, list[float]] = {}
    for g, r in rated:
        if g:
            by.setdefault(g, []).append(r - base)
    return {g: {"n": len(xs), "lift": round(sum(xs) / len(xs), 2)} for g, xs in by.items()}


def likes_part(o: dict | None) -> float:
    """A category's like-rate lift as a score: topicfit.LIKES_W a doubling, clamped, shrunk while it has few Shorts."""
    from . import topicfit
    if not o or not o.get("n"):
        return 0.0
    lift = max(-topicfit.LIKES_CLAMP, min(topicfit.LIKES_CLAMP, o["lift"]))
    return round(lift * topicfit.LIKES_W * o["n"] / (o["n"] + 1), 2)


def own_part(o: dict | None, weight: float) -> float:
    """A group's own results as a score: views per doubling vs our median, plus stayed to watch per 10 points
    vs our average, each capped, shrunk toward 0 while we have few Shorts of it."""
    import math
    if not o:
        return 0.0
    part = 0.0
    if o.get("n"):
        part += max(-1.0, min(1.0, math.log2(o["relative"]))) * weight * min(1.0, o["n"] / 3)
    if o.get("stayed_vs_channel") is not None and o.get("stayed_n"):
        part += max(-1.0, min(1.0, o["stayed_vs_channel"] / 0.10)) * weight * STAYED_SHARE * min(1.0, o["stayed_n"] / 3)
    return round(part, 2)


def breakout_of(demand) -> float | None:
    """Views per subscriber of a reference video (`demand.outlier`, or views / `demand.channelSubs`); None when unknown."""
    if not isinstance(demand, dict):
        return None
    if isinstance(demand.get("outlier"), (int, float)):
        return float(demand["outlier"])
    subs, views = demand.get("channelSubs"), demand.get("views")
    if isinstance(subs, (int, float)) and isinstance(views, (int, float)):
        return views / max(subs, 1_000)
    return None


# Traction (owner, 2026-11-19, on the tech channel: "choose topics which are gaining traction"; proposal
# tech-topic-traction-score): a reference that is rising now (views a day, research's demand.viewsPerDay and
# demand.ageDays) lifts its topic, on a log scale; a reference over a month old counts less, over 90 days not
# at all. Topics without the fields score as before.
TRACTION = [(1_000, 0.0), (10_000, 0.3), (100_000, 0.7), (300_000, 1.0)]
TRACTION_FRESH, TRACTION_STALE = 30, 90


def traction(demand: dict | None) -> float:
    import math
    d = demand or {}
    vpd, age = d.get("viewsPerDay"), d.get("ageDays")
    if not isinstance(vpd, (int, float)) or not isinstance(age, (int, float)) or vpd <= TRACTION[0][0] or age >= TRACTION_STALE:
        return 0.0
    x = math.log10(vpd)
    value = TRACTION[-1][1]
    for (a, va), (b, vb) in zip(TRACTION, TRACTION[1:]):
        if vpd <= b:
            value = va + (vb - va)*(x - math.log10(a))/(math.log10(b) - math.log10(a))
            break
    fade = 1.0 if age <= TRACTION_FRESH else (TRACTION_STALE - age)/(TRACTION_STALE - TRACTION_FRESH)
    return round(value*fade, 2)


def sweep_part(facets: dict, made: list[dict], conf: object, today: str) -> float:
    """The sweep bonus: until `until`, a facet value with fewer than `per` Shorts made gets `bonus`."""
    if not isinstance(conf, dict) or not isinstance(conf.get("facet"), str):
        return 0.0
    try:
        if date.fromisoformat(today) > date.fromisoformat(str(conf.get("until"))):
            return 0.0
    except ValueError:
        return 0.0
    v = facets.get(conf["facet"])
    if not isinstance(v, str) or not v:
        return 0.0
    n = sum(1 for f in made if isinstance(f, dict) and f.get(conf["facet"]) == v)
    return float(conf.get("bonus", 1.0)) if n < int(conf.get("per", 2)) else 0.0


def share_part(facets: dict, made: list[dict], conf: object) -> float:
    """MAX_SHARE_PENALTY when a topic's facet value already holds over its share of the last `window` Shorts."""
    if not isinstance(conf, dict):
        return 0.0
    window = int(conf.get("window", 10))
    recent = [f for f in made[-window:] if isinstance(f, dict)]
    if not recent:
        return 0.0
    for key, cap in conf.items():
        if "=" not in key or not isinstance(cap, (int, float)):
            continue
        k, v = key.split("=", 1)
        if facets.get(k) == v and sum(1 for f in recent if f.get(k) == v) / window >= cap:
            return MAX_SHARE_PENALTY
    return 0.0


def score_parts(topic: dict, today: str, ctx: dict | None = None) -> dict[str, float]:
    """Why a topic ranks where it does (owner, 2026-10-26: "rank on the topic too, not just views";
    "test all kinds of video"): proven demand (its reference video, capped), our own results with
    this format, a bonus for a format we haven't tried lately, priority, global, and its age."""
    import math
    views = (topic.get("demand") or {}).get("views") or 0
    if not isinstance(views, (int, float)):
        views = 0
    conf = (ctx or {}).get("rules") or {}
    gate = conf.get("demand") == "gate"
    if gate:   # a yes/no: the reference proves people watch the subject, nothing more (owner, 2026-12-05)
        parts = {"demand": GATE_PASS if views >= GATE_VIEWS else GATE_FAIL}
    else:
        parts = {"demand": round(min(DEMAND_CAP, math.log10(max(views, 10_000))), 2)}
    outlier = None if gate else breakout_of(topic.get("demand"))
    if outlier is not None:
        parts["breakout"] = next((b for r, b in BREAKOUT if outlier >= r), BIG_CHANNEL_PENALTY)
    if (tr := traction(topic.get("demand"))) > 0:
        parts["traction"] = tr
    parts["priority"] = {"breaking": 2.0, "trending": 2.0, "high": 0.4}.get(topic.get("priority") or "", 0.0)
    if event_problems(topic, today):   # an unproven event long topic ranks as an ordinary one
        parts["priority"] = 0.0
    parts["global"] = 0.6 if topic.get("reach") == "global" else 0.0
    story = _story(topic)
    # big money first (owner, 2026-10-30): every 1K+ Short and every subscriber came from a core format
    from . import formats
    parts["tier"] = {"core": TIER_BONUS, "low": -TIER_BONUS}.get(formats.tiers().get(story or "", ""), 0.0)
    if ctx and story:
        o = ctx["ours"].get(story)
        if o:   # shrunk toward 0 while we have few videos of it
            parts["ours"] = own_part(o, OURS_WEIGHT)
        told = ctx["recent"].get(story, 0)
        parts["explore"] = EXPLORE.get(told, OVERUSED[1] if told >= OVERUSED[0] else 0.0)
    if ctx and (c := (ctx.get("categories") or {}).get(topic.get("category") or "")):
        w = conf.get("categoryWeight")
        parts["ours_category"] = own_part(c, float(w) if isinstance(w, (int, float)) and not isinstance(w, bool) else CATEGORY_WEIGHT)
    if ctx and conf.get("likes") and (lc := (ctx.get("category_likes") or {}).get(topic.get("category") or "")):
        parts["likes_category"] = likes_part(lc)
    if ctx and topic.get("format", "short") != "long" and isinstance(topic.get("facets"), dict):
        made = ctx.get("made_facets") or []
        if (sw := sweep_part(topic["facets"], made, conf.get("sweep"), today)):
            parts["sweep"] = sw
        if (sh := share_part(topic["facets"], made, conf.get("maxShare"))):
            parts["share"] = sh
    # what the topic is about: its place, scale, fame and map change against our own viewers (generator/topicfit.py)
    if ctx and ctx.get("fit") and topic.get("format", "short") != "long" and topic.get("facets"):
        from . import topicfit
        parts["fit"] = topicfit.part(topic.get("facets"), ctx["fit"])[0]
    if ctx and ctx.get("reel") and topic.get("format", "short") != "long":
        from . import reeljudge
        parts["reel"] = reeljudge.part(topic, ctx["reel"])
    # how many others told this story lately, against how their copies do next to ours (generator/saturation.py);
    # a proven event opportunity is exempt: there, many recent videos are the demand
    if ctx and "crowd" in ctx and not is_urgent(topic, today):
        from . import saturation
        fmt = "long" if topic.get("format") == "long" else "short"
        c = saturation.crowd_part(topic.get("id") or "", today, (ctx.get("our_median") or {}).get(fmt), table=ctx["crowd"])
        if c is not None:
            parts["crowd"] = c
    try:
        age = (date.fromisoformat(today) - date.fromisoformat(str(topic.get("found")))).days
    except ValueError:
        age = 0
    parts["age"] = round(-AGE_PENALTY * max(0, age), 2)
    return parts


def score(topic: dict, today: str, ctx: dict | None = None) -> float:
    return round(sum(score_parts(topic, today, ctx).values()), 2)


def prune(topics: list[dict], entries: list[dict], today: str, keep_per_story: dict[str, int] | None = None,
          usable=None) -> tuple[list[dict], list[str]]:
    """The feed without what can't or shouldn't be used any more, and why each one went.
    Kept always: every topic a video used (shipped videos' fact checks look them up). Dropped: an
    unused topic that expired, was rejected or expired by status, is an evergreen idea older than
    STALE_DAYS, or falls below the best MAX_OPEN open topics by score. `keep_per_story` ({format id: n}, from
    `protected_formats`) keeps each live mixed format's best n open topics past the cap (research,
    geo-prune-keeps-format-minimum, 2026-12-11: the cap cut every war_contested topic while the mix still asked for it).
    `usable(topic) -> bool` (from `formats.topic_open`): a topic no plan can use is left out of the cap, so it never
    pushes a usable one out (research kch-prune-count-usable, 2026-12-21: a strict channel's prune cut five usable
    topics and kept thirteen whose formats had mix 0); `prune_file` parks those."""
    used = used_ids(entries)
    kept, gone = [], []
    for t in topics:
        if t["id"] in used:
            kept.append(t)
            continue
        why = None
        if t.get("status", "new") != "new":
            why = f"status {t.get('status')}"
        elif (t.get("expires") or "9999-12-31") < today:
            why = f"expired {t['expires']}"
        elif t.get("kind", "evergreen") == "evergreen" and t.get("found") and \
                (date.fromisoformat(today) - date.fromisoformat(t["found"])).days > STALE_DAYS:
            why = f"unused for over {STALE_DAYS} days"
        if why:
            gone.append(f"{t['id']}: {why}")
        else:
            kept.append(t)
    ctx = context(entries)
    open_ = sorted((t for t in kept if t["id"] not in used and (usable is None or usable(t))),
                   key=lambda t: score(t, today, ctx), reverse=True)
    safe: set[str] = set()
    for story, n in (keep_per_story or {}).items():
        safe.update(t["id"] for t in [t for t in open_ if story in (t.get("stories") or [])][:n])
    rest = [t for t in open_ if t["id"] not in safe]
    for t in rest[max(0, MAX_OPEN - len(safe)):]:
        kept.remove(t)
        gone.append(f"{t['id']}: score {score(t, today, ctx)} below the best {MAX_OPEN}")
    return kept, gone


KEEP_PER_FORMAT = 3       # open topics each live mixed format keeps past MAX_OPEN (agents/research.md 2d: 3 a format)
KEEP_PER_TRIAL = 1


def protected_formats(entries: list[dict], root: Path = ROOT) -> dict[str, int]:
    """{format id: open topics it keeps past the cap}: every format with a `mix` above 0 that is not retired or paused by
    the early-stop rule; a `trial` group format keeps one."""
    from . import formats
    try:
        live = formats.load(root, "short")
        stopped = formats.early_stops(entries, root)
    except (OSError, ValueError):
        return {}
    return {f["id"]: KEEP_PER_TRIAL if f.get("group") == "trial" else KEEP_PER_FORMAT for f in live
            if formats._mix(f) > 0 and not f.get("retired") and f["id"] not in stopped}


def prune_file(entries: list[dict], today: str, root: Path = ROOT, fmt: str = "short") -> list[str]:
    """Prune one feed file in place; returns what went (empty: nothing changed)."""
    path = cpath(root, FILES[fmt])
    if not path.is_file():
        return []
    data = json.loads(path.read_text(encoding="utf-8"))
    keep = protected_formats(entries, root) if fmt == "short" else {}
    feed = [t for t in data.get("topics", []) if isinstance(t, dict) and t.get("id")]
    parked_path = cpath(root, OFF_MIX)
    parked, extra = [], {"note": "Topics whose every format has mix 0 or sits outside its lanes/fame (generator/topics.py "
                                  "prune_file); each comes back to the feed when the owner reopens its format."}
    if fmt == "short":
        from . import formats as _formats
        try:
            old = json.loads(parked_path.read_text(encoding="utf-8")) if parked_path.is_file() else {}
            parked = old.get("topics", [])
            extra.update({k: v for k, v in old.items() if k != "topics"})
        except (ValueError, AttributeError):
            parked = []
        usable = lambda t: _formats.topic_open(t, root, fmt)     # noqa: E731
        ids = {t["id"] for t in feed}
        back = [t for t in parked if isinstance(t, dict) and t.get("id") and t["id"] not in ids and usable(t)]
        feed += back                      # the owner reopened its format: it competes again
        gone_back = {t["id"] for t in back}
        used = used_ids(entries)
        moved = [t for t in feed if t["id"] not in used and t.get("status", "new") == "new" and not usable(t)]
        moved_ids = {t["id"] for t in moved}
        feed = [t for t in feed if t["id"] not in moved_ids]
        parked = [t for t in parked if t.get("id") not in gone_back and t.get("id") not in moved_ids] + moved
    else:
        back, moved = [], []
    kept, gone = prune(feed, entries, today, keep)
    gone += [f"{t['id']}: parked, no live format can tell it ({rel(root, OFF_MIX)})" for t in moved]
    if gone or back:
        data["topics"] = kept
        path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    if back or moved:
        parked_path.write_text(json.dumps({**extra, "topics": parked}, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return gone


def _all_entries(root: Path = ROOT) -> list[dict]:
    from . import history
    try:
        return history.load(root)
    except (OSError, ValueError):
        return []


def too_close(topic: dict, everything: list[dict], today: str) -> str | None:
    """A video of either format (Short or long) already told this idea within the duplicate window
    (owner, 2026-10-26: the $5,000-card Short topic came back after the long video told it)."""
    from .variety import DUPLICATE_DAYS, DUPLICATE_SIMILARITY, similarity
    cutoff = (date.fromisoformat(today) - timedelta(days=DUPLICATE_DAYS)).isoformat()
    for e in everything:
        if topic.get("from_short") and e.get("id") == topic["from_short"]:
            continue     # a long topic expands its own Short: that one is never its duplicate (Scout, 2026-11-16)
        title = (e.get("topic") or {}).get("title") or ""
        if e.get("created_at", "") >= cutoff and title and similarity(topic.get("title", ""), title) > DUPLICATE_SIMILARITY:
            return e["id"]
    return None


# A figure over a year old may have been replaced by a newer release (2026-11-05: Costco's FY2025 fees were
# in the feed after FY2026 was published, and the fact reviewer failed the Short twice). Research re-checks
# such a fact and marks it `latest: true` with the day it checked (`checked`); that holds for 30 days.
FACT_FRESH_DAYS = 365
FACT_RECHECK_DAYS = 30


def _day(s: object) -> date | None:
    try:
        return date.fromisoformat(str(s)[:10])
    except ValueError:
        return None


def _as_of_end(s: object) -> date | None:
    """The last day a fact's `as_of` covers: a full date as is, "2024" as 31 Dec 2024, "2024-03" as 31 Mar,
    "2024-Q3" as 30 Sep. Research dates 1 in 8 facts by year only, which `_day` can't read, so those were
    never checked for a newer release (2027 would have let a "2025" annual figure through unchecked)."""
    if (d := _day(s)) is not None:
        return d
    m = re.fullmatch(r"(\d{4})(?:-(?:(\d{2})|Q([1-4])))?", str(s).strip())
    if not m:
        return None      # "current", "FY2025": nothing to date it by
    year, month, quarter = int(m[1]), m[2] and int(m[2]), m[3] and int(m[3])
    if quarter:
        month = quarter * 3
    if not month:
        return date(year, 12, 31)
    if not 1 <= month <= 12:
        return None
    return (date(year + month // 12, month % 12 + 1, 1)) - timedelta(days=1)


def stale_facts(topic: dict, today: str) -> list[str]:
    """Facts over a year old that research hasn't confirmed as still the latest in the last 30 days."""
    now = date.fromisoformat(today)
    out = []
    for f in topic.get("facts") or []:
        as_of = _as_of_end(f.get("as_of"))
        # a year ("hallmarking became mandatory in 2021") is history, never replaced by a newer release;
        # so is a fact research marks `fixed` (a country's area, a border's length: no yearly release)
        if as_of is None or f.get("unit") == "year" or f.get("fixed") is True or (now - as_of).days <= FACT_FRESH_DAYS:
            continue
        checked = _day(f.get("checked"))
        if f.get("latest") is True and checked and (now - checked).days <= FACT_RECHECK_DAYS:
            continue
        out.append(f"{f.get('label') or f.get('value')} (as of {f.get('as_of')})")
    return out


def blocked_reason(topic: dict, today: str, fmt: str, root: Path = ROOT) -> str | None:
    """Why an otherwise open topic can't be made now: stale facts, a payoff too invisible for its format, missing
    per-country tables, or a Wikipedia fact the channel's profile doesn't allow. Nothing else.

    A long topic never needs one of our Shorts (owner, 2026-11-22). The rule that a long video must expand
    a Short with 1,000+ (4 Nov), then 100+ (12 Nov) views blocked every long topic on the new channels,
    whose Shorts had 0-25 views, and Studio runs stopped with nothing to make. `from_short` stays an
    optional link (the description points to that Short); it is never a gate, on any channel, and
    scripts/guard.py refuses a branch that brings a views gate back."""
    if (old := stale_facts(topic, today)):
        return "facts may be out of date (research must confirm the latest release): " + "; ".join(old[:3])
    if invisible(topic, fmt, rules(root)):
        return INVISIBLE
    if (need := missing_tables(topic, fmt, root)):
        return need
    # check-plan refuses a Wikipedia fact where the profile doesn't allow it; say so here, before the topic is chosen
    # (How Tech, 2026-12-14: Studio saw two long topics as usable and learned only at check-plan)
    if (wiki := wikipedia_problems(topic, root)):
        return wiki[0]
    # A crowded story is never blocked (owner, 2026-12-03, undoing the 28 Nov block): it ranks lower through the
    # score's `crowd` part when its copies do worse than our own videos, and a plan on it names its own angle.
    return None


def missing_tables(topic: dict, fmt: str, root: Path = ROOT) -> str | None:
    """A topic whose format is drawn from per-country tables (formats.json `needsTables`: elimination rounds, a world
    sized by one value) can't be made until research puts those tables (renderer/timeline/tables.py) on the topic.
    Owner, 2026-12-11: such topics sat 'usable' with no tables, so the long rotation kept demanding them and Studio
    made nothing; blocked, they let the rotation step aside (never a gap) until the tables arrive."""
    if not isinstance(topic, dict):
        return None
    # the map's own shapes (Natural Earth, drawn from world-atlas in code) are not a table to fill
    tabs = [t for t in topic.get("tables") or [] if not (isinstance(t, dict) and not t.get("values")
                                                         and "naturalearthdata.com" in str(t.get("url", "")))]
    if tabs and all(isinstance(t, dict) and isinstance(t.get("values"), dict) and t["values"] for t in tabs):
        return None   # a table that only names its source (no `values`) is a to-do for research, not a table
    from . import formats as _formats
    needs = {f["id"] for f in _formats.load(root, fmt, plannable=False) if f.get("needsTables")}
    hit = [s for s in topic.get("stories") or [] if s in needs]
    if not hit:
        return None
    return (f"needs per-country `tables` with their values ({hit[0]} computes every deletion or size from one sourced value per "
            f"country); research must add them to the topic first (`python -m generator.factbook fill` fills Factbook fields)")


def fits(topic: dict, templates: list[str]) -> bool:
    """A story template tells any topic of its format, so a topic fits whenever its format has one
    enabled. (Topics written before the Remotion rebuild still name old templates; ignored.)"""
    return bool(templates)


def of_format(topics: list[dict], fmt: str) -> list[dict]:
    """Topics meant for this format. A topic without one is a Shorts topic; "any" fits both."""
    return [t for t in topics if t.get("format", "short") in (fmt, "any")]


# A recent event as a long video (owner, 2026-11-23: "if a disaster happened today, its 3D recreation is searched
# far more than a known one... but not every time, only when the opportunity is worth it"). A long topic marked
# `trending` jumps the queue only with `opportunity` proof that people are watching this event right now.
EVENT_DAYS = 14            # the event itself happened at most this long ago
EVENT_PROOF_DAYS = 7       # proof: videos on it uploaded within this many days...
EVENT_PROOF_VIEWS = 100_000   # ...one with at least this many views, or
EVENT_PROOF_BREAKOUTS = 2     # ...this many with views >= 3x their channel's subscribers
EVENT_MIN_FACTS = 3        # an official or reputable source for the figures, so the video can be true


def event_problems(topic: dict, today: str) -> list[str]:
    """Why a `trending` long topic is not (yet) worth a long video; empty when it is. Shorts keep their trend rules."""
    if topic.get("format", "short") not in ("long", "any") or topic.get("priority") not in URGENT:
        return []
    o = topic.get("opportunity")
    if not isinstance(o, dict):
        return ["no `opportunity` proof (event_date, evidence, verdict)"]
    out = []
    try:
        age = (date.fromisoformat(today) - date.fromisoformat(str(o.get("event_date")))).days
        if not 0 <= age <= EVENT_DAYS:
            out.append(f"the event is {age} days old (at most {EVENT_DAYS})")
    except ValueError:
        out.append("opportunity.event_date is not a date")
    fresh = [e for e in (o.get("evidence") or []) if isinstance(e, dict) and isinstance(e.get("views"), (int, float))
             and isinstance(e.get("age_days"), (int, float)) and e["age_days"] <= EVENT_PROOF_DAYS
             and str(e.get("url", "")).startswith("http")]
    big = any(e["views"] >= EVENT_PROOF_VIEWS for e in fresh)
    breakouts = sum(1 for e in fresh if isinstance(e.get("channelSubs"), (int, float)) and e["views"] >= 3 * max(1, e["channelSubs"]))
    if not big and breakouts < EVENT_PROOF_BREAKOUTS:
        out.append(f"no proof of demand: a video on it from the last {EVENT_PROOF_DAYS} days with {EVENT_PROOF_VIEWS:,}+ views, "
                   f"or {EVENT_PROOF_BREAKOUTS} with views at least 3x their channel's subscribers")
    if len(topic.get("facts") or []) < EVENT_MIN_FACTS:
        out.append(f"fewer than {EVENT_MIN_FACTS} sourced facts: wait until official figures are out")
    if o.get("verdict") != "worth it":
        out.append('opportunity.verdict is not "worth it"')
    return out


def is_urgent(topic: dict, today: str) -> bool:
    """Offered first and jumps the upload queue: a trend, and for a long topic only a proven event opportunity."""
    return topic.get("priority") in URGENT and not event_problems(topic, today)


def pin_of(topic: dict) -> float:
    """The owner's place for a topic in the queue (`"pin": 1` goes first); unpinned topics keep their score order."""
    p = topic.get("pin")
    return float(p) if isinstance(p, (int, float)) and not isinstance(p, bool) and p > 0 else float("inf")


def for_state(entries: list[dict], today: str, blocked: list[str], allowed: list[str], root: Path = ROOT,
              fmt: str = "short") -> dict:
    """What `state` tells the planner: the open topics, best first (`required` is always None now)."""
    everything = _all_entries(root)
    open_ = [t for t in of_format(load(root, fmt), fmt)
             if why_unavailable(t, entries, today) is None and too_close(t, everything, today) is None]
    ctx = context(entries, root)
    # every unused topic competes, old or new: best score first (urgent ones still lead)
    open_.sort(key=lambda t: score(t, today, ctx), reverse=True)
    # urgent ones still lead; then the owner's running order (2026-11-23: "start with a bang"): `pin` 1, 2, 3… lead, after urgent ones only
    open_.sort(key=lambda t: (0 if is_urgent(t, today) else 1, pin_of(t)))
    from . import formats as _formats
    usable = [t for t in open_ if t.get("category") not in blocked and fits(t, allowed) and blocked_reason(t, today, fmt, root) is None
              and _formats.topic_open(t, root, fmt)]
    # offered first, and it still earns one extra video that day, but no plan is forced to take it
    urgent = next((t["id"] for p in URGENT for t in usable if t.get("priority") == p and is_urgent(t, today)), None)
    # usable topics first, so blocked ones never push them past the SHOWN cut
    shown = [t for t in open_ if t in usable][:SHOWN]
    shown += [t for t in open_ if t not in usable][:SHOWN - len(shown)]
    from . import saturation, topicfit
    crowd = saturation.load(root)
    keys = ("id", "title", "category", "kind", "priority", "templates", "angle", "why_now", "facts", "verify",
            "expires", "format", "outline", "sources", "reach", "reach_reason", "stories", "currency", "demand", "hook", "maths",
            "from_short", "pin", "opportunity", "oddity",   # a long topic names the Short it expands (Scout, 2026-11-05)
            "card", "predicted")   # research's five answers and its prediction (generator/shortlist.py, 2026-12-23)
    return {
        "topics": [{**{k: t.get(k) for k in keys}, "score": score(t, today, ctx), "why_score": score_parts(t, today, ctx),
                    "facets": t.get("facets"), "why_fit": topicfit.part(t.get("facets"), ctx.get("fit"))[1] or None,
                    "looks_like": topicfit.look_alikes(t, ctx.get("fit")) or None,
                    "found": t.get("found"), "usable_now": t in usable,
                    "saturation": {k: crowd[t["id"]].get(k) for k in ("recent7", "recent30", "median30", "top30", "breakouts30", "checkedAt")} if t["id"] in crowd else None, "blocked_by": blocked_reason(t, today, fmt, root), "event_problems": event_problems(t, today) or None} for t in shown],
        "open_total": len(open_),
        "required": None,   # nothing is forced since the reset (see the module doc)
        "urgent": urgent,
        "crowd_rule": ("why_score.crowd weighs how many others told a story lately against how their copies do next to "
                       f"our median ({ctx['our_median'].get(fmt)} views): a crowded story the copies still win with is "
                       "fine, a dead pile ranks low. A plan on a story with a negative crowd part or "
                       f"{saturation.ANGLE_BURST}+ copies this week sets topic.angle_vs_crowd: what ours shows that theirs don't."),
        # our own results (owner, 2026-11-27): which of our stories and categories got views and kept viewers
        "own_results": own_summary(ctx),
        # what in a topic keeps our viewers (owner, 2026-12-04): facet values winning and losing, daily
        "topic_fit": topicfit.summary(ctx["fit"]) if ctx.get("fit") else None,
    }


def own_summary(ctx: dict) -> dict:
    """The planner's view of our own results: each story and category with its Shorts, views vs our median
    and stayed to watch vs our average, best first, and the ones doing clearly better or worse."""
    def rows(groups: dict) -> list[dict]:
        out = [{"name": g, **o, "score": own_part(o, 1.0)} for g, o in groups.items()]
        return sorted(out, key=lambda r: r["score"], reverse=True)
    stories, cats = rows(ctx.get("ours") or {}), rows(ctx.get("categories") or {})
    return {"stories": stories, "categories": cats,
            # our Shorts by how crowded their story was when made (open / told / crowded_hot / crowded_dead)
            "crowd": rows(ctx.get("crowd_groups") or {}),
            # a verdict needs two measured Shorts; one lucky or unlucky Short stays a hint in the lists above
            "winning": [r["name"] for r in stories + cats if r["score"] >= 0.3 and max(r["n"], r["stayed_n"]) >= MIN_VERDICT],
            "losing": [r["name"] for r in stories + cats if r["score"] <= -0.3 and max(r["n"], r["stayed_n"]) >= MIN_VERDICT],
            "note": "relative = median 48 h views ÷ our median (1.0 = typical); stayed_vs_channel = stayed to watch minus our average"}


def check_plan(plan: dict, entries: list[dict], today: str, blocked: list[str], allowed: list[str], root: Path = ROOT,
               fmt: str = "short") -> list[str]:
    """Feed rules for a plan: a feed topic must be open.
    (A news script's sourced facts are traced to the feed by the number check.)"""
    out = []
    feed_id = (plan.get("topic") or {}).get("feed_id")
    # a promo Short tells its long video's topic (generator/promo.py): that topic lives in the long feed, and the
    # long video and its other promos have already used it on purpose
    promo_of = plan.get("promo_of") if isinstance(plan.get("promo_of"), str) else None
    if promo_of:
        entries = [e for e in entries if e.get("id") != promo_of and e.get("promo_of") != promo_of]
    everything = [e for e in _all_entries(root) if not (promo_of and (e.get("id") == promo_of or e.get("promo_of") == promo_of))]
    if feed_id:
        topic = get(feed_id, root, None if promo_of else fmt)
        if topic is None:
            out.append(f"topic.feed_id {feed_id!r} is not in {rel(root, FILES[fmt])}")
        elif (why := why_unavailable(topic, entries, today)) is not None:
            out.append(f"feed topic {feed_id!r} can't be used: {why}")
        elif (dup := too_close(topic, everything, today)) is not None:
            out.append(f"feed topic {feed_id!r} tells the same idea as {dup} (a Short or long video within the duplicate window)")
        elif not promo_of and (why := blocked_reason(topic, today, fmt, root)) is not None:
            # (a promo's facts were checked when its long video was made, days ago)
            out.append(f"feed topic {feed_id!r} can't be used: {why}")
        elif not promo_of and (wiki := wikipedia_problems(topic, root)):
            out += [f"feed topic {feed_id!r} can't be used: {w}" for w in wiki]
        elif not promo_of and not is_urgent(topic, today):
            # a crowded story is allowed, told from its own angle (owner, 2026-12-03)
            from . import saturation
            crowd = saturation.needs_angle(feed_id, today, saturation.our_median(root, fmt), root)
            if crowd and not str((plan.get("topic") or {}).get("angle_vs_crowd") or "").strip():
                out.append(f"feed topic {feed_id!r} is a told story ({crowd}): set topic.angle_vs_crowd to what ours "
                           "shows that the recent ones don't (a less-told turn, a different payoff fact)")
    elif (trend := (plan.get("topic") or {}).get("trend")) is not None:
        out += check_trend(trend, today)
    out += [p for p in visible_problems(plan, root, fmt) if p not in out and not (INVISIBLE in p and any(INVISIBLE in o for o in out))]
    return out


WIKIPEDIA = re.compile(r"wikipedia\.org|^\s*wikipedia\b", re.I)


def wikipedia_allowed(root: Path = ROOT) -> bool:
    """A channel's profile says where its facts come from; only one that names Wikipedia (with its cited source
    checked, India Maps and Kaise Chalta Hai) may use it."""
    try:
        return "wikipedia" in cpath(root, "channel/profile.md").read_text(encoding="utf-8").lower()
    except OSError:
        return True


def wikipedia_problems(topic: dict, root: Path = ROOT) -> list[str]:
    """A sourced fact from Wikipedia, on a channel whose profile doesn't allow it (geography research 2026-12-10,
    geo-sources-not-wikipedia: 28 of 42 Shorts' descriptions named Wikipedia, 6 only Wikipedia; the profile lists
    statistics offices, the UN, the World Bank, Britannica and official sources)."""
    if wikipedia_allowed(root):
        return []
    bad = [f for f in topic.get("facts") or [] if WIKIPEDIA.search(str(f.get("url") or "")) or WIKIPEDIA.search(str(f.get("source") or ""))]
    if not bad:
        return []
    labels = ", ".join(repr(str(f.get("label") or f.get("value"))) for f in bad[:3])
    return [f"{len(bad)} of its facts come from Wikipedia ({labels}); this channel's profile.md sources facts from "
            f"official and reputable publishers (statistics offices, the UN, the World Bank, Britannica, a government's "
            f"own page): pick another topic, and research re-sources this one"]


def visible_problems(plan: dict, root: Path = ROOT, fmt: str = "short") -> list[str]:
    """On a channel with `requireFacets` or `requireVisible`, a Short's plan says what its payoff looks like
    (`topic.facets.visible`, copied from the feed topic), so topic fit can learn from it; with `requireVisible` it also
    must not be an invisible one. Long videos are exempt."""
    conf = rules(root)
    if fmt == "long" or not (conf.get("requireVisible") or conf.get("requireFacets")):
        return []
    topic = plan.get("topic") if isinstance(plan.get("topic"), dict) else {}
    vis = (topic.get("facets") or {}).get("visible") if isinstance(topic.get("facets"), dict) else None
    if vis is None:
        return ["plan.topic.facets.visible is missing: copy the feed topic's facets (and oddity) into plan.topic, or set them yourself when it has none; "
                'visible is "motion" when the payoff is something visibly moving, "signal" when it is invisible']
    if invisible(topic, fmt, conf):
        return [f"plan topic can't be made as a Short: {INVISIBLE}"]
    return []


def check_trend(trend: dict, today: str) -> list[str]:
    """A trend a video run found itself must show where it came from and stay short-lived."""
    out = []
    if not str(trend.get("id", "")).startswith(f"trend-{today}-"):
        out.append(f"topic.trend.id must be 'trend-{today}-<short-slug>'")
    if not trend.get("why_now"):
        out.append("topic.trend.why_now must say what is happening now")
    sources = trend.get("sources") or []
    if not sources or not all(isinstance(u, str) and u.startswith("http") for u in sources):
        out.append("topic.trend.sources must list the URLs that show the trend")
    latest = (date.fromisoformat(today) + timedelta(days=TREND_DAYS)).isoformat()
    if not trend.get("expires") or not today <= trend["expires"] <= latest:
        out.append(f"topic.trend.expires must be between {today} and {latest}")
    return out


IST = timezone(timedelta(hours=5, minutes=30))


def urgency(plan: dict, root: Path = ROOT, today: str | None = None) -> dict | None:
    """The manifest `priority` for an urgent video ({level, until}), or None for an ordinary one.

    `today` is the IST day, as `state` and `check-plan` use: the cloud clock is UTC, so the 04:07 IST video
    run would otherwise judge an event topic a day early and drop the priority `state` promised."""
    topic = plan.get("topic") or {}
    if topic.get("feed_id"):
        t = get(topic["feed_id"], root)
        if t and is_urgent(t, today or datetime.now(IST).date().isoformat()):
            return {"level": t["priority"], "until": t.get("expires") or ""}
    elif topic.get("trend"):
        return {"level": "trending", "until": topic["trend"].get("expires", "")}
    return None


def source_topic(plan: dict, root: Path = ROOT) -> dict | None:
    """Where a plan's sourced facts come from: its feed topic, or the trend it carries."""
    topic = plan.get("topic") or {}
    if topic.get("feed_id"):
        # a long plan reads Scout's long feed first: the same id can sit in both feeds with different facts
        # (2026-12-05, Carmont L-20261205-41; 2026-11-27, L-20261127-21 shipped without its facts)
        long = plan.get("format") == "long" or plan.get("template") == "long_story"
        return (get(topic["feed_id"], root, "long") if long else None) or get(topic["feed_id"], root)
    return topic.get("trend")


def check_facts(script: dict, topic: dict | None) -> list[str]:
    """A news script's facts must be the feed topic's facts, unchanged (labels may be shortened)."""
    facts = script.get("facts")
    if facts is None:
        return []
    if topic is None:
        return [f"feed topic {script.get('feed_id')!r} not found, so the facts can't be traced to a source"]
    feed = topic.get("facts") or []
    out = []
    for i, f in enumerate(facts):
        match = next((g for g in feed if all(g.get(k) == f.get(k) for k in ("value", "unit", "currency", "as_of", "url"))), None)
        if match is None:
            out.append(f"facts[{i}] ({f.get('value')} {f.get('unit')}, {f.get('as_of')}) is not one of the feed topic's facts; copy them exactly")
        elif not source_matches(f.get("source"), match.get("source")):
            out.append(f"facts[{i}].source must be {match.get('source')!r} as in the feed, or its start cut at a word "
                       f"or before '(' (e.g. {short_source(match.get('source'))!r})")
    return out + check_fact_inputs(script) + source_line_problems(script)


def short_source(feed: str | None) -> str:
    """The publisher's name from a feed source: no parenthetical detail and nothing from the first word with a
    digit ('Delta Air Lines (SEC 8-K, 13 Jan 2026)' → 'Delta Air Lines', 'JPMorgan Chase 2025 Form 10-K' →
    'JPMorgan Chase')."""
    head = re.split(r"\s*[(\[,;]", str(feed or ""), maxsplit=1)[0].strip(" ,;:-")
    words = head.split()
    cut = next((i for i, w in enumerate(words) if i and re.search(r"\d", w)), len(words))
    return " ".join(words[:cut]).strip(" ,;:-") or str(feed or "")


def source_matches(got: str | None, feed: str | None) -> bool:
    """A script's fact source is the feed's, or its start cut at a word boundary (at least one whole word):
    the publisher's name is the attribution, the URL stays in the fact. Since 2026-11-09: 5 Shorts in a week
    lost their source line's month off the frame edge because the feed's source was a sentence."""
    got, feed = str(got or "").strip(), str(feed or "").strip()
    if not got or not feed:
        return got == feed
    if got == feed or got == short_source(feed):
        return True
    return feed.startswith(got) and (len(feed) == len(got) or not feed[len(got)].isalnum()) and got[-1].isalnum()


# the "Data: <sources> · <month>" pill (remotion/src/studio/board.tsx): the width at which the board itself
# drops the line to its first source (maxW, the text column) at the format's minimum size; widths per
# character as in remotion/src/design/fit.ts
SOURCE_LINE_WIDTH = {"short": (930, 44), "long": (1784, 30)}


def _text_width(text: str, size: float) -> float:
    em = 0.0
    for ch in text:
        if ch == " ":
            em += 0.3
        elif ch in "MW@%mw":
            em += 0.95
        elif ch in "ijlI.,:;'!|":
            em += 0.32
        elif ch.isupper():
            em += 0.76
        elif ch.isdigit() or ch in "$₹£€":
            em += 0.66
        else:
            em += 0.62
    return em * size


def source_line_problems(script: dict) -> list[str]:
    """The source line must fit the frame with its month (a hard rule for sourced facts): a cut-off line
    loses the month, and a too-long one is dropped to its first source."""
    facts = script.get("facts") or []
    if not facts or any(not f.get("source") or not f.get("as_of") for f in facts):
        return []
    sources = list(dict.fromkeys(str(f["source"]) for f in facts))
    as_of = str(max(str(f["as_of"]) for f in facts))
    month = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()[int(as_of[5:7]) - 1] if as_of[5:7].isdigit() else "May"
    line = f"Data: {' · '.join(sources)} · {month} {as_of[:4]}"     # as renderer.timeline.build._facts writes it
    width, size = SOURCE_LINE_WIDTH.get(script.get("format", "short"), SOURCE_LINE_WIDTH["short"])
    if _text_width(line, size) <= width:
        return []
    if all(short_source(x) == x for x in sources):    # publisher names only: nothing left to cut
        return []
    return [f"the source line {line!r} is too wide for the frame ({_text_width(line, size):.0f} of {width} px at {size} px): "
            f"shorten each facts[].source to the publisher (e.g. {short_source(sources[0])!r}), one name per publisher"]


# a fact's unit suffix → how many of its base unit (a "money_million" fact of 544 is 544,000,000)
_UNIT_SCALE = {"thousand": 1e3, "lakh": 1e5, "million": 1e6, "crore": 1e7, "billion": 1e9, "trillion": 1e12}


def check_fact_inputs(script: dict) -> list[str]:
    """A calculation that starts from a real figure says so (owner, 2026-11-02: true stories with real
    figures): `"facts": {"amount": 1}` on a maths entry means its `amount` input is fact 1, and must
    equal it in base units (a percent fact is the rate as published)."""
    facts = script.get("facts") or []
    out = []
    for m in script.get("maths") or []:
        links = m.get("facts") or {}
        if not isinstance(links, dict):      # a writer's slip must come back as a note, not a traceback
            out.append(f"maths {m.get('name')!r}.facts is an object naming the input and its fact: {{\"amount\": 1}}")
            continue
        for key, n in links.items():
            if not isinstance(n, int) or not 1 <= n <= len(facts):
                out.append(f"maths {m.get('name')!r}.facts.{key}: there is no fact {n}")
                continue
            f = facts[n - 1]
            unit = str(f.get("unit", ""))
            if isinstance(f.get("value"), bool) or not isinstance(f.get("value"), (int, float)):
                out.append(f"maths {m.get('name')!r}.facts.{key}: fact {n} has no numeric value")
                continue
            want = float(f["value"]) * _UNIT_SCALE.get(unit.rsplit("_", 1)[-1], 1.0)
            got = m.get(key)
            if not isinstance(got, (int, float)) or abs(float(got) - want) > max(0.005, abs(want) * 1e-6):
                out.append(f"maths {m.get('name')!r}.{key} is {got!r} but fact {n} is {want:g} ({f.get('value')} {unit}): use the fact's value")
    return out
