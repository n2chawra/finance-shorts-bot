"""Topic fit: which kinds of topic keep our viewers, learned every day from our own Shorts (owner, 2026-12-04).

The story format and the category say little about what a Short was about: `islands` holds Greenland (61% stayed)
and Tristan da Cunha (48%). Each topic carries `facets` (generator/facets.py: its place's region, scale and fame,
what happens on the map, who it affects, when, whether it touches the US/UK/Canada/Australia). Every day, from
`metrics/videos.json` and history, this module works out what each facet value does to:

- stayed to watch (engaged views ÷ views): did the topic make people stop scrolling, and
- % viewed: did it hold them,

against our own average. Recent Shorts count more (half-life HALF_LIFE days), a value with few Shorts is pulled
toward the market prior (`research/facets-market.json`: competitor Shorts tagged the same way) and then toward 0,
and a weekly-loop challenger's own effect is taken out first. A value is called winning or losing once it has
VERDICT_N measured Shorts in the last VERDICT_DAYS days or more overall (owner: "lower the confirmation to 1 week").

The result is advice, never a block (owner: "this should not be hard check"): a `fit` part in the topic score
(generator/topics.py), the planner's look-alikes, notes at check-plan, and a part in the editor's ranking.

    python -m generator.topicfit --channel <slug>       # writes analysis/topic-fit.json and prints the table
"""
from __future__ import annotations

import json
import math
import re
import statistics
from datetime import date, datetime, timezone
from pathlib import Path

from . import facets as F
from .channels import cpath
from .settings import ROOT, facebook_only

OUT = "improvement/analysis/topic-fit.json"           # channels/<slug>/analysis/topic-fit.json
MARKET = "improvement/research/facets-market.json"   # channels/<slug>/research/facets-market.json
HALF_LIFE = 14.0          # days: a Short this old counts half
SHRINK = 1.0              # pseudo-Shorts: one measured Short carries half the weight (owner: start from what we know)
STAY_UNIT = 0.05          # 5 points of stayed to watch ...
STAY_W = 0.30             # ... are worth this much score per facet value
VIEW_UNIT = 10.0          # 10 points of % viewed ...
VIEW_W = 0.10             # ... worth this much
MARKET_W = 0.15           # per unit of the market's log2 lift, while our own data is thin
MARKET_STAY = 0.015       # a market lift of 1 (twice the views) stands for this much stayed to watch as a prior
EXPLORE_EACH, EXPLORE_MAX = 0.08, 0.24   # an untried facet value gets a small turn, capped per topic
CAP = 1.5                 # the whole fit part stays within ±CAP: demand still matters
LIKE_MIN = 0.5            # a look-alike must share a place or most facets, not just a word
VERDICT_N, VERDICT_DAYS, VERDICT_STAY = 3, 7, 0.02
# Reach (owner, 2026-12-05): on the tech channel stayed to watch barely moves with the topic, but views do, tenfold
# (a visibly moving payoff 1-1.7K, an invisible one 20-300), so its vocabulary also learns each value's effect on
# views: log2 of a Short's views over our recent average (geometric mean, recency-weighted), clamped. A vocabulary in REACH_VOCABS gets this part and
# its verdicts come from reach. Other channels are scored exactly as before.
REACH_VOCABS = ("tech", "kch")   # kch: Kaise Chalta Hai, judged on views too (owner, 2026-12-09)
# A channel says so itself in channel.json `topics.reach` (true or false; owner, 2026-12-23: Naksha Bharat, whose
# Reels do well on Facebook); unset, the vocabularies above. "Views" are the Short's result on YouTube and Facebook
# together once Facebook counts for the channel (generator/results.py), the YouTube views themselves before
# (`topics.shownOnly`: without the Shorts YouTube never showed).
# A Short YouTube never showed (under results.YT_MIN_SHOWN views) teaches nothing about stayed to watch or % viewed
# on any channel: Longwa's 3 views "stayed 98%" and gave every single-local-place topic the full +1.5.
REACH_W = 0.50            # score per doubling of views (owner, 2026-12-05: views decide what to make more of, learned
                          # every day, so a facet value that stops working sinks and one that starts rises)
REACH_CLAMP = 4.0         # a Short counts at most 16x above or below the median
VERDICT_REACH = 0.5       # log2: about 40% more or fewer views
# Likes (owner, 2026-12-05: "topics that bring the most viewers and likes"): a REACH_VOCABS vocabulary also learns each
# value's effect on like rate (likes per view), log2 over our recent average, as a tiebreaker worth at most about a
# third of views. Only Shorts with LIKES_MIN_VIEWS+ count: on 120 views one like moves the rate a whole point.
LIKES_W = 0.15            # score per doubling of like rate
LIKES_CLAMP = 2.0         # a Short counts at most 4x above or below our like rate
LIKES_MIN_VIEWS = 300


def learns_reach(root: Path = ROOT, kind: str | None = None) -> bool:
    """Whether the active channel's topic fit learns from views: channel.json `topics.reach`, else REACH_VOCABS."""
    from . import topics
    r = topics.rules(root).get("reach")
    if facebook_only(root):   # plays are the only result it has: no stayed to watch or % viewed
        return True
    return r if isinstance(r, bool) else (kind or F.kind_of(root)) in REACH_VOCABS


def like_rate(likes: object, views: object) -> float | None:
    """log2 of likes per view (half a like added so 0 likes stays finite); None under LIKES_MIN_VIEWS views."""
    if not isinstance(likes, (int, float)) or not isinstance(views, (int, float)) or views < LIKES_MIN_VIEWS:
        return None
    return math.log2((likes + 0.5) / views)


def _read(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return default


def _day(s: object) -> date | None:
    try:
        return datetime.fromisoformat(str(s).replace("Z", "+00:00")).date()
    except ValueError:
        try:
            return date.fromisoformat(str(s)[:10])
        except ValueError:
            return None


def facets_of_entry(e: dict, feed: dict[str, dict], kind: str | None = None) -> dict:
    """A history entry's facets: its own (plan.topic.facets), else its feed topic's."""
    t = e.get("topic") if isinstance(e.get("topic"), dict) else {}
    f = F.normalize(t.get("facets"), kind)
    if not f and t.get("feed_id") in feed:
        f = F.normalize(feed[t["feed_id"]].get("facets"), kind)
    return f


def _feed(root: Path) -> dict[str, dict]:
    from . import topics
    out = {}
    for fmt in ("short", "long"):
        for t in topics.load(root, fmt):
            out.setdefault(t["id"], t)
    return out


def _arm_offsets(vids: list[dict]) -> dict[tuple[str, str], float]:
    """How much a weekly-loop arm moved stayed to watch by itself, so a recipe test doesn't pass for a topic effect."""
    by: dict[str, dict[str, list[float]]] = {}
    for v in vids:
        for exp, arm in (v.get("experiments") or {}).items():
            if isinstance(arm, (str, int)) and isinstance(v.get("stayed"), (int, float)):
                by.setdefault(exp, {}).setdefault(str(arm), []).append(v["stayed"])
    out = {}
    for exp, arms in by.items():
        every = [x for xs in arms.values() for x in xs]
        if len(arms) < 2 or len(every) < 4:
            continue
        m = statistics.mean(every)
        for arm, xs in arms.items():
            if len(xs) >= 2:
                out[(exp, arm)] = statistics.mean(xs) - m
    return out


def measured(entries: list[dict], root: Path = ROOT, kind: str | None = None) -> list[dict]:
    """Our measured Shorts: id, title, facets, stayed (arm-adjusted), % viewed, views, day."""
    from . import results
    vids = _read(cpath(root, "metrics/videos.json"), {}).get("videos", [])
    rb = results.channel_base(root, vids)
    vids = [v for v in vids if v.get("format", "short") == "short" and v.get("id")]
    offsets = _arm_offsets(vids)
    by_id = {v["id"]: v for v in vids}
    feed = _feed(root)
    rows = []
    for e in entries:
        v = by_id.get(e.get("id"))
        if not v or e.get("format", "short") != "short":
            continue
        stayed = v.get("stayed") if isinstance(v.get("stayed"), (int, float)) else None
        if stayed is not None:
            stayed -= sum(offsets.get((x, str(a)), 0.0) for x, a in (v.get("experiments") or {}).items())
        pct = v.get("avgViewPct") if isinstance(v.get("avgViewPct"), (int, float)) else None
        # reach learns from the Short's result on every platform, as YouTube-equivalent views; YouTube's total views
        # as before while the channel has no Facebook numbers (generator/results.py)
        combined = rb["two"] or rb["strict"]
        reach = results.equivalent_views(v, rb) if combined else v.get("views")
        if stayed is None and pct is None and not (combined and reach is not None):
            continue
        if results.unseen_on_youtube(v):   # a handful of viewers: no lesson on stayed to watch or % viewed
            stayed = pct = None
            if reach is None:              # and no result anywhere else
                continue
        rows.append({"id": e["id"], "title": e.get("title") or v.get("title"), "facets": facets_of_entry(e, feed, kind),
                     "stayed": stayed, "pct": min(pct, 150.0) if pct is not None else None, "views": reach,
                     "yt_views": v.get("views"), "likes": v.get("likes"),
                     "day": _day(v.get("publishAt") or e.get("created_at"))})
    return rows


def _weight(day: date | None, today: date) -> float:
    if day is None:
        return 0.5
    return 0.5 ** (max(0, (today - day).days) / HALF_LIFE)


def model(entries: list[dict], root: Path = ROOT, today: str | None = None) -> dict:
    """Every facet value's effect on stayed to watch and % viewed, shrunk toward the market prior."""
    t = date.fromisoformat(today) if today else datetime.now(timezone.utc).date()
    kind = F.kind_of(root)
    rows = measured(entries, root, kind)
    stays = [r["stayed"] for r in rows if r["stayed"] is not None]
    pcts = [r["pct"] for r in rows if r["pct"] is not None]
    base_s = statistics.mean(stays) if stays else None
    base_p = statistics.mean(pcts) if pcts else None
    reach_on = learns_reach(root, kind)
    # our recent average, log2, weighted like the Shorts themselves: a value is judged against how we do now
    vw = [(math.log2(r["views"]), _weight(r["day"], t)) for r in rows if isinstance(r["views"], (int, float)) and r["views"] > 0]
    base_v = sum(x * w for x, w in vw) / sum(w for _, w in vw) if reach_on and vw and sum(w for _, w in vw) > 0 else None
    lw = [(lr, _weight(r["day"], t)) for r in rows if (lr := like_rate(r.get("likes"), r.get("yt_views"))) is not None]
    base_l = sum(x * w for x, w in lw) / sum(w for _, w in lw) if reach_on and lw and sum(w for _, w in lw) > 0 else None
    market = (_read(cpath(root, MARKET), {}) or {}).get("values") or {}
    groups: dict[str, list[dict]] = {}
    for r in rows:
        for p in F.pairs(r["facets"], kind):
            groups.setdefault(p, []).append(r)
    values: dict[str, dict] = {}
    for key in sorted(set(groups) | {k for k, m in market.items() if isinstance(m, dict)}):
        rs = groups.get(key, [])
        mk = market.get(key) if isinstance(market.get(key), dict) else {}
        lift = mk.get("lift") if isinstance(mk.get("lift"), (int, float)) and (mk.get("n") or 0) >= 5 else None
        prior_s = max(-0.03, min(0.03, lift * MARKET_STAY)) if lift is not None else 0.0
        ws = [(r, _weight(r["day"], t)) for r in rs]
        s_rows = [(r["stayed"] - base_s, w) for r, w in ws if r["stayed"] is not None and base_s is not None]
        p_rows = [(r["pct"] - base_p, w) for r, w in ws if r["pct"] is not None and base_p is not None]
        sw, pw = sum(w for _, w in s_rows), sum(w for _, w in p_rows)
        stay = (sum(d * w for d, w in s_rows) + SHRINK * prior_s) / (sw + SHRINK)
        view = sum(d * w for d, w in p_rows) / (pw + SHRINK) if p_rows else 0.0
        v_rows = [(max(-REACH_CLAMP, min(REACH_CLAMP, math.log2(max(1, r["views"])) - base_v)), w) for r, w in ws
                  if base_v is not None and isinstance(r["views"], (int, float))]
        reach = sum(d * w for d, w in v_rows) / (sum(w for _, w in v_rows) + SHRINK) if v_rows else None
        l_rows = [(max(-LIKES_CLAMP, min(LIKES_CLAMP, lr - base_l)), w) for r, w in ws
                  if base_l is not None and (lr := like_rate(r.get("likes"), r.get("yt_views"))) is not None]
        likes = sum(d * w for d, w in l_rows) / (sum(w for _, w in l_rows) + SHRINK) if l_rows else None
        raw = statistics.mean(d for d, _ in s_rows) if s_rows else None
        n_week = sum(1 for r in rs if r["day"] and (t - r["day"]).days <= VERDICT_DAYS and r["stayed"] is not None)
        n = len(s_rows)
        verdict = None
        if reach_on:
            if (len(v_rows) >= VERDICT_N or n_week >= VERDICT_N) and reach is not None and abs(reach) >= VERDICT_REACH:
                verdict = "winning" if reach > 0 else "losing"
        elif (n >= VERDICT_N or n_week >= VERDICT_N) and abs(stay) >= VERDICT_STAY:
            verdict = "winning" if stay > 0 else "losing"
        values[key] = {"n": n, "n_week": n_week, "stayed_raw": round(raw, 3) if raw is not None else None,
                       "stayed": round(stay, 3), "viewed": round(view, 1),
                       "market_lift": round(lift, 2) if lift is not None else None, "verdict": verdict,
                       "shorts": [r["id"] for r in rs]}
        if reach_on:
            values[key]["reach"] = round(reach, 2) if reach is not None else 0.0
            values[key]["likes"] = round(likes, 2) if likes is not None else 0.0
    return {"madeAt": datetime.now(timezone.utc).isoformat(timespec="seconds"), "today": t.isoformat(), "vocab": kind,
            "reach": reach_on,
            "measured": len(rows), "tagged": sum(1 for r in rows if r["facets"]),
            "base": {"stayed": round(base_s, 3) if base_s is not None else None,
                     "viewed": round(base_p, 1) if base_p is not None else None,
                     **({"views": round(2 ** base_v) if base_v is not None else None,
                         "like_rate": round(2 ** base_l, 4) if base_l is not None else None} if reach_on else {})},
            "values": values, "rows": rows}


def part(topic_facets: object, m: dict | None) -> tuple[float, dict]:
    """A topic's fit score and the facet values behind it."""
    kind = (m or {}).get("vocab")
    f = F.normalize(topic_facets, kind)
    if not f or not m:
        return 0.0, {}
    why: dict[str, float] = {}
    explore = 0.0
    for key in F.pairs(f, kind):
        v = (m.get("values") or {}).get(key)
        if not v:
            explore += EXPLORE_EACH
            continue
        s = v["stayed"] / STAY_UNIT * STAY_W + v["viewed"] / VIEW_UNIT * VIEW_W + (v.get("reach") or 0.0) * REACH_W             + (v.get("likes") or 0.0) * LIKES_W
        if v.get("market_lift") is not None:
            s += v["market_lift"] * MARKET_W * SHRINK / (SHRINK + v["n"])
        if v["n"] == 0:
            explore += EXPLORE_EACH
        why[key] = round(s, 2)
    total = sum(why.values()) + min(EXPLORE_MAX, explore)
    if explore:
        why["explore"] = round(min(EXPLORE_MAX, explore), 2)
    return round(max(-CAP, min(CAP, total)), 2), why


_WORD = re.compile(r"[a-z]{4,}")


def look_alikes(topic: dict, m: dict | None, k: int = 3) -> list[dict]:
    """Our measured Shorts most like a topic (shared places count most, then facets, then words), with results."""
    if not m:
        return []
    kind = m.get("vocab")
    f = F.normalize(topic.get("facets"), kind)
    places = {p.lower() for p in f.get("places", [])}
    pairs = set(F.pairs(f, kind))
    words = set(_WORD.findall(" ".join(str(topic.get(x) or "") for x in ("title", "angle")).lower()))
    scored = []
    for r in m.get("rows") or []:
        if r["stayed"] is None and not isinstance(r.get("views"), (int, float)):
            continue
        rp = {p.lower() for p in r["facets"].get("places", [])}
        rw = set(_WORD.findall(str(r["title"] or "").lower()))
        sim = 2.0 * len(places & rp) + len(pairs & set(F.pairs(r["facets"], kind))) / max(1, len(pairs)) * 2 \
            + len(words & rw) / max(1, len(words | rw)) * 2
        scored.append((sim, r))
    scored.sort(key=lambda x: -x[0])
    base = (m.get("base") or {}).get("stayed")
    # a Short YouTube never showed has no stayed to watch here: its views are its result
    return [{"id": r["id"], "title": r["title"], "stayed": round(r["stayed"], 3) if r["stayed"] is not None else None,
             "vs_average": round(r["stayed"] - base, 3) if base is not None and r["stayed"] is not None else None,
             **({"views": r["views"]} if r["stayed"] is None else {}), "similarity": round(s, 2)}
            for s, r in scored[:k] if s >= LIKE_MIN]


def summary(m: dict) -> dict:
    """The planner's view: winning and losing facet values, best first."""
    vals = [{"value": k, **{x: v[x] for x in ("n", "n_week", "stayed", "stayed_raw", "viewed", "market_lift", "verdict")},
             **({"reach": v["reach"]} if "reach" in v else {}), **({"likes": v["likes"]} if "likes" in v else {})}
            for k, v in (m.get("values") or {}).items() if v["n"] or v.get("market_lift") is not None or ("reach" in v and v.get("shorts"))]
    vals.sort(key=lambda v: -(v["reach"] if "reach" in v else v["stayed"]))
    return {"base": m.get("base"), "vocab": m.get("vocab") or "geo", "measured": m.get("measured"), "tagged": m.get("tagged"),
            "winning": [v["value"] for v in vals if v["verdict"] == "winning"],
            "losing": [v["value"] for v in vals if v["verdict"] == "losing"],
            "values": vals,
            "note": ("stayed = facet value's effect on stayed to watch vs our average (0.03 = 3 points), shrunk toward "
                     "the market prior while we have few Shorts of it; viewed = effect on % viewed. Advice, not a rule: "
                     "a topic with a losing value can still be made, anchored to a winning one."
                     + (" reach = effect on views, log2 of views over our average (1 = twice the views); it decides the "
                        "verdicts here; likes = effect on like rate the same way (Shorts with 300+ views), a smaller tiebreaker."
                        if m.get("reach", m.get("vocab") in REACH_VOCABS) else ""))}


def plan_notes(plan: dict, entries: list[dict], root: Path = ROOT) -> list[str]:
    """check-plan's notes on a Short's topic fit: never a failure."""
    topic = plan.get("topic") if isinstance(plan.get("topic"), dict) else {}
    f = topic.get("facets")
    if not f and topic.get("feed_id"):
        f = (_feed(root).get(topic["feed_id"]) or {}).get("facets")
    if not f:
        return ["note: topic fit: plan.topic.facets is empty; copy the feed topic's facets (generator/facets.py)"]
    kind = F.kind_of(root)
    out = [f"note: topic fit: {p}" for p in F.problems(f, kind)]
    m = model(entries, root)
    losing = [k for k in F.pairs(F.normalize(f, kind), kind) if ((m["values"].get(k) or {}).get("verdict") == "losing")]
    if losing:
        tip = ("make the payoff a thing the viewer sees move, or one they have used" if kind == "tech"
               else "anchor it to a famous place or a bigger map change")
        out.append(f"note: topic fit: {', '.join(losing)} keeps fewer viewers on this channel; {tip} if you can")
    return out


def write(entries: list[dict], root: Path = ROOT) -> dict:
    m = model(entries, root)
    doc = {**summary(m), "madeAt": m["madeAt"],
           "shorts": [{**{k: r[k] for k in ("id", "title", "facets", "views")},
                       "stayed": round(r["stayed"], 3) if r["stayed"] is not None else None,
                       "viewed": r["pct"]} for r in m["rows"]]}
    path = cpath(root, OUT)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(doc, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return doc


def main() -> None:
    import argparse
    from . import channels, history
    ap = argparse.ArgumentParser()
    ap.add_argument("--channel")
    a = ap.parse_args()
    if a.channel:
        channels.use(a.channel)
    entries = history.of_format(history.load(ROOT), "short")
    doc = write(entries, ROOT)
    print(f"vocab {doc['vocab']}  base stayed {doc['base']['stayed']}  viewed {doc['base']['viewed']}  measured {doc['measured']}  tagged {doc['tagged']}")
    for v in doc["values"]:
        print(f"{v['value']:32} n={v['n']:<3} wk={v['n_week']:<2} stayed {v['stayed']:+.3f}  viewed {v['viewed']:+5.1f}"
              f"  market {v['market_lift'] if v['market_lift'] is not None else '-':>5}"
              + (f"  reach {v['reach']:+.2f}" if "reach" in v else "") + (f"  likes {v['likes']:+.2f}" if "likes" in v else "") + f"  {v['verdict'] or ''}")


if __name__ == "__main__":
    main()
