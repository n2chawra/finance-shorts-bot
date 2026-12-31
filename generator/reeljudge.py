"""The Reel judge: which kinds of topic work on a Facebook Page, and what is made next (owner, 2026-12-25).

"If something is not working we need to not do that, or else we get the same result every day." On these Pages a Reel
either sticks at 200-600 plays or takes off: 7 of 28 Reels brought 97% of the plays. `generator.results` measured
against the Page's own median (208 plays), so a stuck Reel read as "normal" and taught nothing. A channel with
channel.json `topics.reelJudge: true` is judged here instead, on Facebook alone:

- **verdict**: `stuck` under PASS plays, `moving` from PASS, `breakout` (took off) from BREAKOUT; a first read once the newest
  reading is 24 h after posting, final at 48 h (a late riser still moves up). Under MIN_SHOWN plays Facebook never
  showed it: `not shown`, no result.
- **cause** of a stuck one: `opening` when far fewer viewers than on our working Reels were left at 10 s, else `story`.
  (Facebook's curve reads 97-100% at 3 s on every Reel, so 3 s says nothing.) It guides the next script; it is no excuse
  for the topic: a kind whose viewers leave early three times running rests like any other.
- **kinds** (`research/topic-kinds.json`, kept by the research agent): what a topic really is ("huge structure against
  nature"), across formats. `proven`, `testing`, `new`, or `resting`: REST_AFTER stuck Reels in a row (final verdicts)
  rest a kind for REST_DAYS days, then it gets one try. Kinds change at most once a day.
- **what wins** (owner, 2026-12-31): a Reel that took off. An ordinary Reel now gets 3,000-7,000 plays, so passing said
  nothing: an Osprey (4K) proved the same kind as Big Boy (825K). A kind is proven, and scored, by how often its Reels
  took off against the Page's own rate; PASS only rests the bad ones. A Page where nothing took off yet uses PASS.
  Below a take-off the views still rank: a kind's **typical** plays (geometric mean, so one giant Reel doesn't decide)
  against the Page's last WINDOW Reels. Five Reels at 15K beat ones at 5K or 8K, and STRONG times the Page's typical
  plays proves a kind without a take-off.
- **lanes** per 14 Shorts: 8 proven kinds, 4 `relative` (close relatives of a Reel that took off, named by the reviewer),
  2 new bets. Under EXPLORE judged Reels every kind is tried in turn instead.
- **the nightly reviewer** (`agents/reel_reviewer.md`) scores each open topic 1-10 in `topic-kinds.json` `reviews`. A
  topic under WEAK waits while a better one can be told, whatever its lane (owner, 2026-12-31: a dishwasher at 3/10 had
  every second slot). It never drops a topic: in the blind test of 2026-12-25 its top picks passed 5 times in 8 (5 of 14
  by chance), but it put 2 real winners last. `reviewer` in the written file keeps its scores against what the Reels did.

The variety rules (category, duplicates) still bind; a slot is never lost: when nothing else can be told, a weak topic
is, then a resting kind. `metrics/reel-judge.json` is written by the Ingest workflow every 6 hours, never by an agent.

    python -m generator.reeljudge run --channel <slug> | --all      judge and write the file
    python -m generator.reeljudge show --channel <slug>             the same, printed
    python -m generator.reeljudge check --channel <slug>            topic-kinds.json covers every open topic
"""
from __future__ import annotations

import argparse
import json
import math
import statistics
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from .channels import cpath
from .settings import ROOT

FILE = "metrics/reel-judge.json"
KINDS = Path("improvement") / "research" / "topic-kinds.json"
NOTICE = "improvement/notifications/reel-judge.json"
# PASS was 1,000 until 2026-12-30: by then 21 of the last 24 Reels cleared it, so it no longer told a good topic from an
# average one. 3,000 passed 15 of them. BREAKOUT was 5,000 until 2026-12-31 (owner): only a Reel that took off is a winner;
# on 31 Dec 6 of 50 Reels on two Pages were past 20,000 and the next best was 9,919.
PASS, BREAKOUT, MIN_SHOWN = 3_000, 20_000, 100
FIRST_H, FINAL_H = 24, 48
REST_AFTER, REST_DAYS = 3, 30
OPENING_SHARE = 0.8        # left at 10 s, against the median of our Reels that passed
EXPLORE = 10               # judged Reels before the lanes start
WINDOW = 14
TARGET = {"proven": 8, "relative": 4, "new": 2}
PRIOR_N = 2                # pseudo-Reels at the Page's own pass rate, so one lucky Reel doesn't decide
PRIOR_TOOK_OFF = 5         # the same for taking off: it is rare, so two ordinary Reels say little against a kind
KIND_W, KIND_CAP = 1.5, 2.0
VIEWS_W = 1.0              # per doubling of a kind's typical plays over the Page's, shrunk while it has few Reels
STRONG = 2.0               # a kind this many times over the Page's typical plays is proven, take-off or not
REVIEW_W = 0.5             # per review point away from 5 (0.3 until 2026-12-31: it moved 2 of 16 topics); under KIND_CAP
WEAK = 5                   # a topic reviewed under this waits while a better one can be told
RESTING = -4.0
CHOICE = 3                 # a plan takes one of the best this many topics that can be told now
IST = timezone(timedelta(hours=5, minutes=30))


def on(root: Path = ROOT) -> bool:
    from . import topics
    return topics.rules(root).get("reelJudge") is True


def _json(root: Path, rel: str | Path) -> dict:
    try:
        d = json.loads(cpath(root, rel).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return d if isinstance(d, dict) else {}


def _num(x: object) -> float | None:
    return float(x) if isinstance(x, (int, float)) and not isinstance(x, bool) else None


def _when(s: object) -> datetime | None:
    try:
        d = datetime.fromisoformat(str(s).replace("Z", "+00:00"))
    except ValueError:
        return None
    return d if d.tzinfo else d.replace(tzinfo=timezone.utc)


def verdict(video: dict) -> tuple[str, str | None]:
    """(stuck | moving | breakout | not shown | waiting, 24h | 48h | None). The age is the reading's, not today's."""
    plays = max((x for k in ("fbPlays", "fbPlays48h") if (x := _num(video.get(k))) is not None), default=None)
    posted, read = _when(video.get("fbPostedAt")), _when(video.get("fbAt"))
    if plays is None or posted is None:
        return "waiting", None
    age = (read - posted).total_seconds() / 3600 if read else 0.0
    stage = "48h" if age >= FINAL_H or _num(video.get("fbPlays48h")) is not None else "24h" if age >= FIRST_H else None
    if plays >= PASS:      # it can only go up: no need to wait
        return ("breakout" if plays >= BREAKOUT else "moving"), stage or "24h"
    if stage is None or (plays < MIN_SHOWN and stage == "24h"):
        return "waiting", None
    return ("not shown" if plays < MIN_SHOWN else "stuck"), stage


def passed(v: str) -> bool:
    return v in ("moving", "breakout")


def kinds_file(root: Path = ROOT) -> dict:
    return _json(root, KINDS)


def _names(kf: dict) -> dict[str, str]:
    return {k["id"]: k.get("name") or k["id"] for k in kf.get("kinds") or [] if isinstance(k, dict) and k.get("id")}


def kind_of(feed_id: str | None, story: str | None, kf: dict) -> str:
    """A topic's kind: assigned in topic-kinds.json, else its format stands in."""
    return (kf.get("assign") or {}).get(feed_id or "") or story or "other"


def _shorts(root: Path) -> list[dict]:
    from . import history
    try:
        return history.of_format(history.load(root), "short")
    except (OSError, ValueError):
        return []


def reels(root: Path = ROOT, kf: dict | None = None) -> list[dict]:
    """Every Short posted as a Reel, oldest first, with its verdict and kind."""
    from . import shortlist
    from .variety import story_of
    kf = kinds_file(root) if kf is None else kf
    hist = {e.get("id"): e for e in _shorts(root)}
    names, said = _names(kf), shortlist.predictions(root)
    out = []
    for v in _json(root, "metrics/videos.json").get("videos") or []:
        if not isinstance(v, dict) or v.get("format", "short") != "short" or not v.get("fbPostedAt"):
            continue
        e = hist.get(v.get("id")) or {}
        feed_id = (e.get("topic") or {}).get("feed_id")
        kind = kind_of(feed_id, story_of(e) if e else None, kf)
        what, stage = verdict(v)
        watch = _num(v.get("fbAvgWatchMs"))
        plays = max((x for k in ("fbPlays", "fbPlays48h") if (x := _num(v.get(k))) is not None), default=None)
        out.append({"id": v.get("id"), "title": v.get("title") or e.get("title"), "feedId": feed_id, "kind": kind,
                    "kindName": names.get(kind, kind.replace("_", " ")), "postedAt": v["fbPostedAt"],
                    "plays": None if plays is None else int(plays), "avgWatchSec": None if watch is None else round(watch / 1000, 1),
                    "hold3": _num(v.get("fbHold3")), "hold10": _num(v.get("fbHold10")), "endHold": _num(v.get("fbEndHold")),
                    "verdict": what, "stage": stage, "cause": None, "predicted": said.get(feed_id or "")})
    out.sort(key=lambda r: str(r["postedAt"]))
    good = [r["hold10"] for r in out if passed(r["verdict"]) and r["hold10"] is not None]
    for r in out:
        if r["verdict"] == "stuck" and r["hold10"] is not None and good:
            r["cause"] = "opening" if r["hold10"] < OPENING_SHARE * statistics.median(good) else "story"
    return out


def _judged(rows: list[dict]) -> list[dict]:
    return [r for r in rows if r["verdict"] == "stuck" or passed(r["verdict"])]


def _took_off(rows: list[dict]) -> int:
    return sum(r["verdict"] == "breakout" for r in rows)


def typical(rows: list[dict]) -> float:
    """The plays a Reel of `rows` usually gets: the geometric mean, 0 for none."""
    return math.exp(statistics.fmean(math.log(max(1, r["plays"])) for r in rows)) if rows else 0.0


def _winners(rows: list[dict]) -> set[str]:
    """The Reels that took off: once a Page has one, only their relatives get the `relative` lane."""
    return {r.get("id") for r in rows if r["verdict"] == "breakout"}


def _status(rows: list[dict], old: dict, today: str, page: float = 0.0, usual: float = 0.0) -> tuple[str, str | None, str]:
    """(status, restUntil, why) of one kind, from its judged Reels (oldest first) and what the file said before. `page`:
    the share of the Page's judged Reels that took off; `usual`: its typical plays lately."""
    until = old.get("restUntil")
    if until and today < until:
        return "resting", until, old.get("why") or "resting"
    if not rows:
        return "new", until, "no judged Reel yet"
    # after a rest it has one try: only Reels posted since count, and one stuck rests it again
    since = [r for r in rows if not until or str(r["postedAt"])[:10] >= until]
    streak = 0
    for r in reversed(since):
        if passed(r["verdict"]):
            break
        if r["stage"] == "48h":
            streak += 1
    if streak >= (1 if until else REST_AFTER):
        end = (date.fromisoformat(today) + timedelta(days=REST_DAYS)).isoformat()
        return "resting", end, ("stuck again after its rest" if until else f"{streak} stuck Reels in a row")
    ok, off = sum(passed(r["verdict"]) for r in rows), _took_off(rows)
    why = f"{off} of {len(rows)} passed {BREAKOUT:,} plays, {ok} passed {PASS:,}, usually {typical(rows):,.0f}"
    if ok >= 2 and usual and typical(rows) >= STRONG * usual:
        return "proven", until, why
    if (off and off / len(rows) >= page) if page else (ok >= 2 and ok / len(rows) >= 1 / 3):
        return "proven", until, why
    return "testing", until, why


def judge_kinds(rows: list[dict], kf: dict, before: dict, today: str) -> tuple[list[dict], list[dict]]:
    """(kinds, changes today). Changes come at most one batch a day: later runs of the day keep the statuses."""
    old = {k["id"]: k for k in before.get("kinds") or [] if isinstance(k, dict) and k.get("id")}
    names = _names(kf)
    held = any(c.get("at") == today for c in before.get("changes") or [])
    every = _judged(rows)
    page, usual = (_took_off(every) / len(every) if every else 0.0), typical(every[-WINDOW:])
    out, changes = [], []
    for kid in dict.fromkeys([*names, *(r["kind"] for r in rows)]):
        mine = _judged([r for r in rows if r["kind"] == kid])
        was = old.get(kid) or {}
        status, until, why = _status(mine, was, today, page, usual)
        if was and status != was.get("status"):
            if held:
                status, until, why = was["status"], was.get("restUntil"), was.get("why") or why
            else:
                changes.append({"at": today, "kind": kid, "name": names.get(kid, kid.replace("_", " ")),
                                "from": was.get("status"), "to": status, "why": why})
        out.append({"id": kid, "name": names.get(kid, kid.replace("_", " ")), "status": status, "judged": len(mine),
                    "passed": sum(passed(r["verdict"]) for r in mine), "tookOff": _took_off(mine), "typical": round(typical(mine)),
                    "best": max((r["plays"] for r in mine), default=None),
                    "restUntil": until, "why": why})
    order = {"proven": 0, "testing": 1, "new": 2, "resting": 3}
    return sorted(out, key=lambda k: (order[k["status"]], -(k["best"] or 0))), changes


def context(root: Path = ROOT) -> dict | None:
    """What scoring and ordering read: the file's kinds, judged live when the workflow hasn't written it yet."""
    if not on(root):
        return None
    kf = kinds_file(root)
    data = _json(root, FILE)
    if not data.get("kinds"):
        rows = reels(root, kf)
        data = {"kinds": judge_kinds(rows, kf, {}, datetime.now(IST).date().isoformat())[0], "judged": len(_judged(rows)),
                "passed": sum(passed(r["verdict"]) for r in rows), "tookOff": _took_off(rows), "typical": round(typical(_judged(rows)[-WINDOW:]))}
        data["reels"] = rows
    return {"kf": kf, "kinds": {k["id"]: k for k in data["kinds"]}, "winners": _winners(data.get("reels") or []),
            **{k: data.get(k) or 0 for k in ("judged", "passed", "tookOff", "typical")}}


def _topic_kind(topic: dict, ctx: dict) -> str:
    return kind_of(topic.get("id"), next(iter(topic.get("stories") or []), None), ctx["kf"])


def _review(topic: dict, ctx: dict) -> dict:
    r = (ctx["kf"].get("reviews") or {}).get(topic.get("id") or "")
    return r if isinstance(r, dict) else {}


def part(topic: dict, ctx: dict) -> float:
    """The judge's part of a topic's score: how its kind does on the Page, and the reviewer's score."""
    k = ctx["kinds"].get(_topic_kind(topic, ctx)) or {}
    s = _num(_review(topic, ctx).get("score"))
    review = REVIEW_W * (max(1.0, min(10.0, s)) - 5) if s is not None else 0.0
    if k.get("status") == "resting":
        return round(RESTING + review, 2)
    # by the Reels that took off, once the Page has one; a kind's record before that is its passes
    won, prior = ("tookOff", PRIOR_TOOK_OFF) if ctx.get("tookOff") else ("passed", PRIOR_N)
    rate = (ctx[won] + 1) / (ctx["judged"] + 4)
    mine = ((k.get(won) or 0) + prior * rate) / ((k.get("judged") or 0) + prior)
    kind = KIND_W * math.log2(mine / rate)
    if k.get("typical") and ctx.get("typical"):
        n = k.get("judged") or 0
        kind += VIEWS_W * n / (n + PRIOR_N) * math.log2(k["typical"] / ctx["typical"])
    return round(max(-KIND_CAP, min(KIND_CAP, kind)) + review, 2)


def weak(topic: dict, ctx: dict) -> bool:
    s = _num(_review(topic, ctx).get("score"))
    return s is not None and s < WEAK


def lane(topic: dict, ctx: dict) -> str:
    status = (ctx["kinds"].get(_topic_kind(topic, ctx)) or {}).get("status")
    if status == "resting":
        return "resting"
    if status == "proven":
        return "proven"
    like = _review(topic, ctx).get("relative_of")
    return "relative" if like and (not ctx.get("winners") or like in ctx["winners"]) else "new"


def _made(entries: list[dict], ctx: dict) -> list[tuple[str, str]]:
    """(kind, lane) of each Short in `entries`."""
    from .variety import story_of
    out = []
    for e in entries:
        t = {"id": (e.get("topic") or {}).get("feed_id"), "stories": [s] if (s := story_of(e)) else []}
        ln = lane(t, ctx)
        out.append((_topic_kind(t, ctx), "new" if ln == "resting" else ln))
    return out


def lanes(entries: list[dict], ctx: dict) -> dict:
    made = [ln for _, ln in _made(entries[-WINDOW:], ctx)]
    count = {k: made.count(k) for k in TARGET}
    return {"window": WINDOW, "target": dict(TARGET), "made": count, "due": max(TARGET, key=lambda k: TARGET[k] - count[k])}


def order(open_: list[dict], entries: list[dict], ctx: dict, score) -> list[dict]:
    """The open topics in the order to make them: urgent and pinned ones, the lane most behind (or, while exploring, the
    kind told least), then the score; topics the reviewer calls weak after them, resting kinds last. `score(topic)` is topics.score with the judge's part in it."""
    from . import topics
    today = datetime.now(IST).date().isoformat()
    made = _made(entries, ctx)
    counts = lanes(entries, ctx)["made"]
    told = [k for k, _ in made]
    explore = ctx["judged"] < EXPLORE

    def key(t: dict):
        ln = lane(t, ctx)
        turn = told.count(_topic_kind(t, ctx)) if explore else -(TARGET.get(ln, 0) - counts.get(ln, 0))
        return (not topics.is_urgent(t, today), topics.pin_of(t), ln == "resting", weak(t, ctx), turn, -score(t))
    return sorted(open_, key=key)


def choices(can: list[dict], entries: list[dict], root: Path, ctx: dict) -> list[dict]:
    """The topics a plan may take now, best first: the first CHOICE of the order, and no weak or resting one among them
    while the first is neither."""
    best = order(can, entries, ctx, scorer(entries, root))[:CHOICE]

    def poor(t: dict) -> bool:
        return weak(t, ctx) or lane(t, ctx) == "resting"
    return best if not best or poor(best[0]) else [t for t in best if not poor(t)]


def scorer(entries: list[dict], root: Path):
    from . import topics
    today, ctx = datetime.now(IST).date().isoformat(), topics.context(entries, root)
    return lambda t: topics.score(t, today, ctx)


def plan_problems(plan: dict, entries: list[dict], root: Path = ROOT) -> list[str]:
    """A plan takes one of the CHOICE best topics that every other rule lets through now. An urgent topic, a trend and one
    a video run added to an empty feed are free; with nothing to choose from the rule steps aside."""
    ctx = context(root)
    if ctx is None or (plan.get("topic") or {}).get("trend"):
        return []
    from . import run, topics
    feed_id = (plan.get("topic") or {}).get("feed_id")
    mine = topics.get(feed_id, root, "short") if feed_id else None
    if mine and (mine.get("added_by") or topics.is_urgent(mine, datetime.now(IST).date().isoformat())):
        return []
    can = [t for t in run.open_topics(entries, root) if run.stories_now(t, entries, root)]
    best = choices(can, entries, root, ctx)
    if not best or feed_id in [t["id"] for t in best]:
        return []
    return [f"the Reel judge puts other topics first on this Page: take one of {', '.join(t['id'] for t in best)} "
            f"(state.reel_judge.next)"]


def _why(t: dict, ctx: dict) -> str:
    k, r = ctx["kinds"].get(_topic_kind(t, ctx)) or {}, _review(t, ctx)
    said = f"; reviewer {r['score']}/10: {r.get('why', '')}" if _num(r.get("score")) is not None else ""
    return f"{k.get('why') or 'no judged Reel of this kind yet'}{said}"


def upcoming(entries: list[dict], root: Path, ctx: dict) -> list[dict]:
    """The next Shorts, from the same dry run the video run follows (run.next_up)."""
    from . import run, topics
    score = scorer(entries, root)
    out = []
    for p in run.next_up(entries, root)["picks"]:
        t = topics.get(p["feed_id"], root, "short") or {}
        k = _topic_kind(t, ctx)
        out.append({"feedId": p["feed_id"], "title": p["title"], "kind": k,
                    "kindName": (ctx["kinds"].get(k) or {}).get("name") or k.replace("_", " "),
                    "lane": lane(t, ctx), "score": score(t), "review": _num(_review(t, ctx).get("score")), "why": _why(t, ctx)})
    return out


def for_state(entries: list[dict], picks: list[dict], root: Path = ROOT) -> dict | None:
    """The planner's view (`state.reel_judge`): the kinds, the lanes, and the topics it may take now, best first."""
    ctx = context(root)
    if ctx is None:
        return None
    from . import run
    can = [t for t in run.open_topics(entries, root) if run.stories_now(t, entries, root)]
    best = choices(can, entries, root, ctx)
    return {"rule": f"plan the first of `next`, or one of its {CHOICE} (check-plan refuses any other)",
            "next": [{"feed_id": t["id"], "title": t.get("title"), "stories": sorted(run.stories_now(t, entries, root)),
                      "kind": _topic_kind(t, ctx), "lane": lane(t, ctx), "why": _why(t, ctx)} for t in best],
            "after": [p["feed_id"] for p in picks], "phase": "explore" if ctx["judged"] < EXPLORE else "steady",
            "lanes": lanes(entries, ctx),
            "kinds": [{k: v for k, v in x.items() if v is not None} for x in ctx["kinds"].values()]}


def review_log(kf: dict, before: list, entries: list[dict], rows: list[dict], titles: dict[str, str], today: str) -> list[dict]:
    """Every score the nightly reviewer gave, kept after it clears a told topic out of topic-kinds.json, so its scores can be
    read against what the Reels did (the dashboard's Reel reviewer page). A score stops changing once its topic is a video,
    and one given after the video was made never counts."""
    told = {f: e for e in entries if (f := (e.get("topic") or {}).get("feed_id"))}
    reel, names = {x["id"]: x for x in rows}, _names(kf)
    log = {x["feedId"]: dict(x) for x in before if isinstance(x, dict) and x.get("feedId")}
    now = {f: x for f, x in (kf.get("reviews") or {}).items() if isinstance(x, dict) and _num(x.get("score")) is not None}
    for f, x in now.items():
        old, day = log.get(f) or {}, str(x.get("day") or today)
        made = _when(told[f].get("created_at")) if f in told else None
        if old.get("videoId") or (made and made.astimezone(IST).date().isoformat() < day):
            continue
        was = {"score": old["score"], "day": old["day"]} if old and old["score"] != x["score"] else old.get("was")
        log[f] = {"feedId": f, "score": x["score"], "why": str(x.get("why") or ""), "day": day,
                  "relativeOf": x.get("relative_of"), "was": was}
    recent = (date.fromisoformat(today) - timedelta(days=WINDOW)).isoformat()
    out = []
    for f, x in log.items():
        e = told.get(f)
        if not e and f not in now and x["day"] < recent:
            continue        # left the feed without becoming a video
        v = reel.get(e.get("id")) if e else None
        kind = kind_of(f, None, kf) if f in (kf.get("assign") or {}) else (v or {}).get("kind") or x.get("kind")
        out.append({**x, "title": (e or {}).get("title") or titles.get(f) or x.get("title") or f, "kind": kind,
                    "kindName": names.get(kind or "", x.get("kindName")), "videoId": e.get("id") if e else None,
                    "postedAt": (v or {}).get("postedAt"), "plays": (v or {}).get("plays"), "verdict": (v or {}).get("verdict")})
    return sorted(out, key=lambda x: (x["day"], x["feedId"]), reverse=True)


def review_effect(entries: list[dict], root: Path, ctx: dict) -> list[dict]:
    """Every open topic with the reviewer's score and its place in the order to make them, with and without the reviewer.
    No place: another rule (its category in the last videos) refuses it right now."""
    from . import run, topics
    today, tctx = datetime.now(IST).date().isoformat(), topics.context(entries, root)
    bare = {**ctx, "kf": {**ctx["kf"], "reviews": {}}}
    open_ = run.open_topics(entries, root)
    can = [t for t in open_ if run.stories_now(t, entries, root)]

    def places(c: dict) -> dict[str, int]:
        ranked = order(can, entries, c, lambda t: topics.score(t, today, {**tctx, "reel": c}))
        return {t["id"]: i for i, t in enumerate(ranked, 1)}
    mine, without = places(ctx), places(bare)
    out = []
    for t in open_:
        x, k = _review(t, ctx), _topic_kind(t, ctx)
        out.append({"feedId": t["id"], "title": t.get("title") or t["id"], "kindName": (ctx["kinds"].get(k) or {}).get("name") or k.replace("_", " "),
                    "lane": lane(t, ctx), "score": _num(x.get("score")), "why": x.get("why"), "day": x.get("day"),
                    "relativeOf": x.get("relative_of"), "place": mine.get(t["id"]), "placeWithout": without.get(t["id"])})
    return sorted(out, key=lambda x: (x["place"] is None, x["place"] or 0, -(x["score"] or 0)))


def build(root: Path = ROOT, now: datetime | None = None) -> dict:
    now = now or datetime.now(timezone.utc)
    today = now.astimezone(IST).date().isoformat()
    kf, before = kinds_file(root), _json(root, FILE)
    rows = reels(root, kf)
    kinds, changes = judge_kinds(rows, kf, before, today)
    judged = _judged(rows)
    ok = sum(passed(r["verdict"]) for r in judged)

    def week(back: int) -> dict:
        lo, hi = now - timedelta(days=7 * (back + 1)), now - timedelta(days=7 * back)
        mine = [r for r in judged if (d := _when(r["postedAt"])) and lo <= d < hi]
        return {"judged": len(mine), "passed": sum(passed(r["verdict"]) for r in mine), "tookOff": _took_off(mine)}
    said = [r for r in judged if r["predicted"]]
    right = {"stuck": "flop", "moving": "normal", "breakout": "hit"}
    entries = _shorts(root)
    ctx = {"kf": kf, "kinds": {k["id"]: k for k in kinds}, "winners": _winners(rows), "judged": len(judged), "passed": ok, "tookOff": (off := _took_off(judged)),
           "typical": (usual := round(typical(judged[-WINDOW:])))}
    from . import topics
    log = review_log(kf, (before.get("reviewer") or {}).get("log") or [], entries, rows,
                     {t["id"]: t.get("title") for t in topics.load(root, "short") if t.get("id")}, today)
    return {"writtenAt": now.isoformat(), "phase": "explore" if len(judged) < EXPLORE else "steady",
            "bars": {"pass": PASS, "tookOff": BREAKOUT},
            "judged": len(judged), "passed": ok, "tookOff": off, "typical": usual, "hitRate": round(ok / len(judged), 2) if judged else None,
            "week": week(0), "prevWeek": week(1), "reels": rows[::-1][:40], "kinds": kinds, "lanes": lanes(entries, ctx),
            "next": [], "changes": (changes + list(before.get("changes") or []))[:20],
            "predictions": {"measured": len(said), "right": sum(r["predicted"] == right[r["verdict"]] for r in said)},
            "reviewer": {"choice": CHOICE, "open": [], "log": log}}


def weekly_notice(data: dict, today: str, page: str) -> dict:
    """Sunday's summary for the owner (dashboard notifications)."""
    w, p = data["week"], data["prevWeek"]
    since = (date.fromisoformat(today) - timedelta(days=6)).isoformat()
    moved = [f"{c['name']}: {c['from']} to {c['to']} ({c['why']})" for c in data["changes"] if c["at"] >= since]
    pr = data["predictions"]
    return {"key": f"week-{today}", "severity": "info",
            "title": f"{page}: {w['tookOff']} of {w['judged']} Reels passed {BREAKOUT:,} plays this week",
            "detail": f"{w['passed']} passed {PASS:,}. The week before: {p['tookOff']} of {p['judged']} passed {BREAKOUT:,}, "
                      f"{p['passed']} passed {PASS:,}. " + (("Topic changes: " + "; ".join(moved) + ". ") if moved else "No topic changes. ")
                      + f"Predictions right so far: {pr['right']} of {pr['measured']}.",
            "fix": "Nothing to do. See What is working on the Facebook page."}


def _write(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def write(root: Path = ROOT, now: datetime | None = None, page: str = "This Page") -> dict:
    now = now or datetime.now(timezone.utc)
    data, path, before = build(root, now), cpath(root, FILE), _json(root, FILE)
    _write(path, data)                      # the dry run below reads the new statuses from the file
    ctx = context(root)
    data["next"] = upcoming(_shorts(root), root, ctx) if ctx else []
    data["reviewer"]["open"] = review_effect(_shorts(root), root, ctx) if ctx else []
    if before.get("writtenAt") and {**data, "writtenAt": None} == {**before, "writtenAt": None}:
        data["writtenAt"] = before["writtenAt"]      # nothing new: no commit and no database write for a timestamp
    _write(path, data)
    day = now.astimezone(IST).date()
    notice = cpath(root, NOTICE)
    if day.weekday() == 6 and data["judged"]:
        n = weekly_notice(data, day.isoformat(), page)
        if not any(x.get("key") == n["key"] for x in _json(root, NOTICE).get("notifications") or []):
            _write(notice, {"notifications": [n]})
    return data


def problems(root: Path = ROOT) -> list[str]:
    """What the nightly reviewer left undone in topic-kinds.json."""
    from . import run
    kf, out = kinds_file(root), []
    ids = set(_names(kf))
    ok = {r["id"] for r in reels(root, kf) if passed(r["verdict"])}
    if not ids:
        return ["topic-kinds.json has no kinds"]
    for t in run.open_topics(_shorts(root), root):
        if (kf.get("assign") or {}).get(t["id"]) not in ids:
            out.append(f"{t['id']}: `assign` it to one of the kinds")
        r = (kf.get("reviews") or {}).get(t["id"])
        if not isinstance(r, dict) or not (1 <= (_num(r.get("score")) or 0) <= 10) or not str(r.get("why") or "").strip():
            out.append(f"{t['id']}: `reviews` needs score 1-10 and one line `why`")
        elif r.get("relative_of") and r["relative_of"] not in ok:
            out.append(f"{t['id']}: relative_of {r['relative_of']!r} is not one of our Reels that passed {PASS:,} plays")
    return out


def main(argv: list[str] | None = None) -> int:
    from . import channels
    ap = argparse.ArgumentParser(prog="python -m generator.reeljudge", description=__doc__.split("\n")[0])
    ap.add_argument("cmd", choices=("run", "show", "check"))
    ap.add_argument("--channel")
    ap.add_argument("--all", action="store_true")
    a = ap.parse_args(argv)
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    pages = json.loads((ROOT / "config" / "facebook.json").read_text(encoding="utf-8"))["pages"]
    slugs = [s for s in pages if (ROOT / "channels" / s).is_dir()] if a.all else [a.channel]
    if not a.all and not a.channel:
        ap.error("--channel <slug> or --all")
    bad = 0
    for slug in slugs:
        channels.use(slug)
        if not on(ROOT):
            if not a.all:
                print(f"{slug}: channel.json topics.reelJudge is off")
            continue
        if a.cmd == "check":
            found = problems()
            for p in found:
                print(f"- {p}")
            print(f"{slug}: {'ok' if not found else f'{len(found)} problems'}")
            bad |= bool(found)
            continue
        try:
            d = write(ROOT, page=(pages.get(slug) or {}).get("name") or slug) if a.cmd == "run" else build(ROOT)
        except Exception as e:   # one channel's bad file never stops the others
            if not a.all:
                raise
            print(f"::warning::reel judge failed for {slug}: {e!r}")
            bad = 1
            continue
        print(f"== {slug}: {d['tookOff']} of {d['judged']} took off, {d['passed']} passed, {d['phase']}, lanes {d['lanes']['made']} due {d['lanes']['due']}")
        for k in d["kinds"]:
            print(f"  {k['status']:8} {k['name']}: {k['why']}, best {k['best']}")
        for r in d["reels"]:
            print(f"  {r['verdict']:9} {str(r['stage']):4} {str(r['plays']):>6} {r['kind']:18} {r['title']}")
        for n in d["next"]:
            print(f"  next [{n['lane']}] {n['score']} {n['title'][:90]}")
    return int(bad)


if __name__ == "__main__":
    raise SystemExit(main())
