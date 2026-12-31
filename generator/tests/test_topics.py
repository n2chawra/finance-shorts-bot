"""The research topic feed: priority, expiry, use-once, breaking topics, and sourced facts."""
import json
from pathlib import Path

from generator import topics
from generator.numbers import number_check

from .conftest import TEMPLATES, entry, example, make_plan

TODAY = "2026-10-16"
FACT = {"label": "SIP money in one month", "value": 31781, "unit": "rupees_crore", "as_of": "2026-06-30",
        "source": "AMFI", "url": "https://www.oquilia.com/news/amfi-june-2026-sip-record-31781-crore"}


def topic(id_: str, priority: str = "normal", **over) -> dict:
    return {"id": id_, "title": f"Topic {id_}", "category": "sip", "kind": "news", "priority": priority,
            "templates": ["any"], "facts": [FACT], "found": "2026-10-15", "expires": "2026-10-30", "status": "new", **over}


def feed(root: Path, *items: dict) -> None:
    (root / "improvement" / "research").mkdir(parents=True, exist_ok=True)
    (root / "improvement" / "research" / "topics.json").write_text(json.dumps({"topics": list(items)}), encoding="utf-8")


def used(feed_id: str) -> dict:
    e = entry(9, category="tax")
    e["topic"]["feed_id"] = feed_id
    return e


def test_open_topics_best_first(root: Path) -> None:
    feed(root, topic("a", "normal", found="2026-10-16"), topic("b", "high"), topic("c", "high", found="2026-10-16"),
         topic("old", expires="2026-10-01"), topic("done", status="rejected"), topic("taken"))
    s = topics.for_state([used("taken")], TODAY, [], TEMPLATES, root)
    assert [t["id"] for t in s["topics"]] == ["c", "b", "a"]
    assert s["required"] is None


def test_breaking_topic_is_offered_first_when_usable(root: Path) -> None:
    feed(root, topic("calm", "high"), topic("big", "breaking"))
    s = topics.for_state([], TODAY, [], TEMPLATES, root)
    assert s["urgent"] == "big" and s["required"] is None and s["topics"][0]["id"] == "big"
    # not usable: category blocked, or no template enabled for the format
    assert topics.for_state([], TODAY, ["sip"], TEMPLATES, root)["urgent"] is None
    assert topics.for_state([], TODAY, [], [], root)["urgent"] is None


def test_no_feed_topic_is_forced_on_a_plan(root: Path) -> None:
    """Since the reset (2026-10-21) the planner picks what has demand; news never forces a video."""
    feed(root, topic("big", "breaking"))
    assert topics.check_plan(make_plan(), [], TODAY, [], TEMPLATES, root) == []
    plan = make_plan(topic={"title": "x", "category": "sip", "feed_id": "big"})
    assert topics.check_plan(plan, [], TODAY, [], TEMPLATES, root) == []


def test_feed_topic_must_be_open(root: Path) -> None:
    feed(root, topic("gone", expires="2026-10-01"), topic("taken"))
    for fid, why in (("gone", "expired"), ("taken", "already used"), ("nope", "not in")):
        plan = make_plan(topic={"title": "x", "category": "sip", "feed_id": fid})
        assert any(why in p for p in topics.check_plan(plan, [used("taken")], TODAY, [], TEMPLATES, root)), fid


def test_number_check_traces_news_facts_to_the_feed() -> None:
    script = example("news_story")
    plan = make_plan(template="short_story", seed=script["seed"], style=script.get("style"),
                     topic={"title": "x", "category": "sip", "feed_id": script["feed_id"]},
                     title="Indians just set a monthly SIP record", description="What it means for you. Illustrative only. Not financial advice.")
    ok, notes = number_check(script, plan, topic(script["feed_id"]))
    assert ok, notes
    changed = {**script, "facts": [{**FACT, "value": 32000}]}
    ok, notes = number_check(changed, plan, topic(script["feed_id"]))
    assert not ok and any("not one of the feed topic's facts" in n for n in notes)
    ok, notes = number_check(script, plan, None)
    assert not ok and any("can't be traced to a source" in n for n in notes)


# ---------------- trending topics ----------------

def test_trending_topic_is_urgent_after_breaking(root: Path) -> None:
    feed(root, topic("calm", "high"), topic("hot", "trending"))
    assert topics.for_state([], TODAY, [], TEMPLATES, root)["urgent"] == "hot"
    feed(root, topic("hot", "trending"), topic("big", "breaking"))
    assert topics.for_state([], TODAY, [], TEMPLATES, root)["urgent"] == "big"


def trend(**over) -> dict:
    return {"id": f"trend-{TODAY}-gold-rush", "why_now": "Gold at a record before Dhanteras",
            "sources": ["https://example.com/gold"], "found": TODAY, "expires": "2026-10-18", **over}


def test_a_trend_found_by_a_video_run_must_show_its_sources(root: Path) -> None:
    ok = make_plan(topic={"title": "x", "category": "gold", "trend": trend()})
    assert topics.check_plan(ok, [], TODAY, [], TEMPLATES, root) == []
    for bad, why in ((trend(sources=[]), "sources"), (trend(why_now=""), "why_now"),
                     (trend(expires="2026-10-25"), "expires"), (trend(id="gold"), "id")):
        plan = make_plan(topic={"title": "x", "category": "gold", "trend": bad})
        assert any(why in p for p in topics.check_plan(plan, [], TODAY, [], TEMPLATES, root)), why


def test_urgent_videos_carry_a_queue_priority(root: Path) -> None:
    feed(root, topic("hot", "trending", expires="2026-10-19"), topic("calm", "high"))
    assert topics.urgency(make_plan(topic={"title": "x", "category": "sip", "feed_id": "hot"}), root) == \
        {"level": "trending", "until": "2026-10-19"}
    assert topics.urgency(make_plan(topic={"title": "x", "category": "sip", "feed_id": "calm"}), root) is None
    assert topics.urgency(make_plan(topic={"title": "x", "category": "gold", "trend": trend()}), root) == \
        {"level": "trending", "until": "2026-10-18"}
    assert topics.urgency(make_plan(), root) is None


def test_usable_topics_are_never_hidden_behind_blocked_ones(root: Path) -> None:
    # more blocked high topics than the planner is shown must not push the usable one off the list
    blocked = [topic(f"sip{i}", "high", found="2026-10-16") for i in range(topics.SHOWN)]
    feed(root, *blocked, topic("car", "normal", category="car"))
    s = topics.for_state([], TODAY, ["sip"], TEMPLATES, root)
    assert len(s["topics"]) == topics.SHOWN
    assert s["topics"][0] == {**s["topics"][0], "id": "car", "usable_now": True}


def test_null_dates_in_the_feed_read_as_missing(root: Path) -> None:
    feed(root, topic("a", expires=None), topic("b", found=None), topic("c", expires="2026-10-01"))
    s = topics.for_state([], TODAY, [], TEMPLATES, root)
    assert sorted(t["id"] for t in s["topics"]) == ["a", "b"]


def _t(id_, found, views, **kw):
    return {"id": id_, "found": found, "status": "new", "kind": "evergreen", "priority": "high",
            "demand": {"views": views}, "expires": "2027-12-31", **kw}


def test_old_topics_with_more_demand_outrank_new_weak_ones():
    from generator.topics import score
    old_strong = _t("a", "2026-10-20", 10_000_000, reach="global")
    new_weak = _t("b", "2026-10-26", 300_000, reach="global")
    assert score(old_strong, "2026-10-26") > score(new_weak, "2026-10-26")


def test_prune_drops_stale_rejected_and_expired_but_keeps_used():
    from generator.topics import prune
    topics = [_t("used", "2026-09-01", 1_000_000), _t("stale", "2026-09-01", 9_000_000),
              _t("rejected", "2026-10-25", 9_000_000, status="rejected"), _t("expired", "2026-10-01", 9_000_000, expires="2026-10-20"),
              _t("fresh", "2026-10-25", 2_000_000), _t("seasonal", "2026-09-01", 2_000_000, kind="seasonal")]
    kept, gone = prune(topics, [{"topic": {"feed_id": "used"}}], "2026-10-26")
    assert [t["id"] for t in kept] == ["used", "fresh", "seasonal"]
    assert len(gone) == 3


def test_prune_caps_open_topics_by_score(packless):
    # packless (auditor 2026-12-29): demand-ranked, so no real channel's `demand: gate` (every live one) flattens the scores
    from generator import topics as tp
    many = [_t(f"t{i}", "2026-10-25", 100_000 * (i + 1)) for i in range(tp.MAX_OPEN + 5)]
    kept, gone = tp.prune(many, [], "2026-10-26")
    assert len(kept) == tp.MAX_OPEN and len(gone) == 5
    assert "t0" not in {t["id"] for t in kept}


def test_prune_keeps_each_mixed_formats_best_topics_past_the_cap(packless):
    # research geo-prune-keeps-format-minimum (2026-12-11): the cap cut all of war_contested's open topics
    from generator import topics as tp
    many = [{**_t(f"t{i}", "2026-10-25", 100_000 * (i + 5)), "stories": ["why_shaped"]} for i in range(tp.MAX_OPEN + 1)]
    war = [{**_t(f"w{i}", "2026-10-25", 10_000 * (i + 1)), "stories": ["war_contested"]} for i in range(4)]
    kept, gone = tp.prune(many + war, [], "2026-10-26", {"war_contested": 3, "why_shaped": 3})
    ids = {t["id"] for t in kept}
    assert {"w3", "w2", "w1"} <= ids and "w0" not in ids          # the format's best 3 stay, its 4th competes and goes
    assert len(kept) == tp.MAX_OPEN
    unprotected = {t["id"] for t in tp.prune(many + war, [], "2026-10-26")[0]}
    assert not unprotected & {"w0", "w1", "w2", "w3"}             # without it the cap empties the format


def test_untried_formats_and_our_results_move_the_ranking():
    from generator.topics import score_parts
    t = {"id": "x", "found": "2026-10-26", "priority": "high", "reach": "global", "stories": ["money_scale"], "demand": {"views": 2_000_000}}
    fresh = score_parts(t, "2026-10-26", {"recent": {}, "ours": {}})
    worn = score_parts(t, "2026-10-26", {"recent": {"money_scale": 5}, "ours": {"money_scale": {"n": 3, "relative": 0.5}}})
    assert fresh["explore"] == 0.5 and worn["explore"] == 0 and worn["ours"] < 0     # never a penalty for a format told often
    huge = score_parts({**t, "demand": {"views": 54_000_000}}, "2026-10-26")
    assert huge["demand"] == 7.0      # capped: a giant reference proves nothing more past 10M


def test_an_idea_told_by_a_long_video_is_not_offered_as_a_short():
    from generator.topics import too_close
    long_entry = {"id": "L-1", "created_at": "2026-10-20T00:00:00+00:00", "topic": {"title": "How McDonald's really makes money from land"}}
    assert too_close({"title": "How McDonald's really makes money: land"}, [long_entry], "2026-10-26") == "L-1"
    assert too_close({"title": "Why casinos always win"}, [long_entry], "2026-10-26") is None


def test_a_long_topic_is_not_a_duplicate_of_the_short_it_expands():
    # Scout, 2026-11-16: the McDonald's and casino long topics were dropped as copies of their own Shorts
    from generator.topics import too_close
    short = {"id": "v-20261031-01", "created_at": "2026-10-31T00:00:00+00:00", "topic": {"title": "How McDonald's really makes money: it's a landlord"}}
    old_long = {"id": "L-1", "created_at": "2026-11-01T00:00:00+00:00", "topic": {"title": "How McDonald's really makes money: it's a landlord"}}
    t = {"title": "How McDonald's really makes money: a landlord", "from_short": "v-20261031-01"}
    assert too_close(t, [short], "2026-11-16") is None
    assert too_close(t, [short, old_long], "2026-11-16") == "L-1"       # another video still counts
    assert too_close({"title": t["title"]}, [short], "2026-11-16") == "v-20261031-01"


def test_every_long_topic_is_usable_without_a_winning_short(root: Path) -> None:
    # Scout, 2026-11-05: `state --format long` shows `from_short`; owner, 2026-11-22: it is never required, and
    # a Short's views never block a long topic (the gate stalled Studio on every new channel)
    (root / "improvement" / "longform").mkdir(parents=True, exist_ok=True)
    (root / "metrics").mkdir(parents=True, exist_ok=True)
    (root / "metrics" / "videos.json").write_text(json.dumps({"videos": [{"id": "v-1", "views": 1500}, {"id": "v-2", "views": 0}]}), encoding="utf-8")
    long_topics = [topic("won", format="long", from_short="v-1", facts=[]), topic("weak", format="long", from_short="v-2", facts=[]),
                   topic("none", format="long", facts=[])]
    (root / "improvement" / "longform" / "topics.json").write_text(json.dumps({"topics": long_topics}), encoding="utf-8")
    s = topics.for_state([], TODAY, [], ["long_story"], root, fmt="long")
    shown = {t["id"]: t for t in s["topics"]}
    assert shown["won"]["from_short"] == "v-1"
    assert all(shown[i]["usable_now"] for i in ("won", "weak", "none")), shown


# ---------------- the source line fits the frame with its month (2026-11-09: 5 Shorts cut it) ----------------

def test_a_script_may_cut_the_feeds_source_to_the_publisher() -> None:
    from generator.topics import short_source, source_matches
    feed = "Delta Air Lines (SEC 8-K, 13 Jan 2026)"
    assert short_source(feed) == "Delta Air Lines"
    assert short_source("JPMorgan Chase 2025 Form 10-K") == "JPMorgan Chase"
    assert source_matches("Delta Air Lines", feed) and source_matches(feed, feed)
    assert not source_matches("Delta Ai", feed)        # not a whole word
    assert not source_matches("United Airlines", feed)  # not the feed's source at all
    assert not source_matches("", feed)


def test_a_source_line_too_wide_for_a_short_fails_and_names_the_short_form() -> None:
    from generator.topics import source_line_problems
    def script(*sources: str, fmt: str = "short") -> dict:
        return {"format": fmt, "facts": [{"source": s, "as_of": "2026-01-13"} for s in sources]}
    problems = " ".join(source_line_problems(script("Delta Air Lines (SEC 8-K, 13 Jan 2026)")))
    assert "too wide" in problems and "'Delta Air Lines'" in problems
    assert source_line_problems(script("Delta Air Lines")) == []
    assert source_line_problems(script("JPMorgan Chase 2025 Form 10-K", "JPMorgan Chase 4Q25 earnings"))
    assert source_line_problems(script("JPMorgan Chase", "JPMorgan Chase")) == []
    assert source_line_problems(script("Delta Air Lines (SEC 8-K, 13 Jan 2026)", fmt="long")) == []


def test_breakout_demand_ranks_up_and_a_giant_channels_ordinary_video_down():
    # owner, 2026-11-11: huge views on a small channel prove the topic; a big channel's audience doesn't
    from generator.topics import breakout_of, score_parts
    t = {"title": "x", "stories": ["money_scale"], "found": "2026-11-11", "demand": {"views": 900_000}}
    plain = score_parts(t, "2026-11-11")
    small = score_parts({**t, "demand": {"views": 900_000, "channelSubs": 40_000}}, "2026-11-11")
    giant = score_parts({**t, "demand": {"views": 900_000, "channelSubs": 20_000_000}}, "2026-11-11")
    assert "breakout" not in plain and small["breakout"] == 1.0 and giant["breakout"] < 0
    assert breakout_of({"outlier": 4.2}) == 4.2 and breakout_of({"views": 10}) is None


def test_plan_demand_from_a_giant_channel_fails():
    from generator import formats
    story = formats.load()[0]["id"]
    base = {"story": story, "demand": {"title": "t", "views": 2_000_000, "url": "https://youtube.com/watch?v=x"}}
    assert not any("audience" in p for p in formats.check_plan(base))
    giant = {**base, "demand": {**base["demand"], "channelSubs": 20_000_000}}
    assert any("audience, not demand" in p for p in formats.check_plan(giant))
    small = {**base, "demand": {**base["demand"], "channelSubs": 50_000}}
    assert not any("audience" in p for p in formats.check_plan(small))


def test_a_rising_reference_lifts_its_topic() -> None:
    """Owner, 2026-11-19 (tech channel): "choose topics which are gaining traction"."""
    from generator.topics import score_parts, traction
    assert traction({"viewsPerDay": 10_000, "ageDays": 5}) == 0.3
    assert traction({"viewsPerDay": 100_000, "ageDays": 5}) == 0.7
    assert traction({"viewsPerDay": 542_329, "ageDays": 8.9}) == 1.0
    assert traction({"viewsPerDay": 100_000, "ageDays": 60}) == 0.35      # half-faded between 30 and 90 days
    assert traction({"viewsPerDay": 500_000, "ageDays": 120}) == 0.0
    assert traction({"views": 4_000_000}) == 0.0 and traction(None) == 0.0
    base = {"id": "x", "found": "2026-11-20", "demand": {"views": 2_000_000}}
    rising = {**base, "demand": {"views": 2_000_000, "viewsPerDay": 245_193, "ageDays": 17.4}}
    assert "traction" not in score_parts(base, "2026-11-21")
    assert sum(score_parts(rising, "2026-11-21").values()) > sum(score_parts(base, "2026-11-21").values())


def test_owner_pins_lead_the_feed_in_pin_order(root: Path) -> None:
    # the owner's running order beats the score (2026-11-23: "start with a bang"); urgent topics still lead
    feed(root, topic("top", "high", category="a"), {**topic("second", "normal", category="b"), "pin": 2},
         {**topic("first", "normal", category="c"), "pin": 1}, topic("news", "breaking", category="d"))
    ids = [t["id"] for t in topics.for_state([], TODAY, [], TEMPLATES, root)["topics"]]
    assert ids == ["news", "first", "second", "top"]


def _event(**o):
    base = {"event_date": "2026-10-15", "verdict": "worth it",
            "evidence": [{"url": "https://youtube.com/watch?v=x", "views": 250_000, "age_days": 2, "channelSubs": 900_000}]}
    return {**base, **o}


def test_a_long_event_topic_jumps_only_with_proof(root: Path) -> None:
    # owner, 2026-11-23: a fresh disaster's recreation can beat a famous old one, but only when it's worth it
    facts = [{"label": f"f{i}", "value": i} for i in range(3)]
    proven = {**topic("event", "trending", category="a"), "format": "long", "facts": facts, "opportunity": _event()}
    weak = {**topic("weak", "trending", category="b"), "format": "long", "facts": facts,
            "opportunity": _event(evidence=[{"url": "https://youtube.com/watch?v=y", "views": 4_000, "age_days": 1, "channelSubs": 50_000}])}
    feed(root, {**topic("pinned", "normal", category="c"), "format": "long", "pin": 1}, weak, proven)
    shown = topics.for_state([], TODAY, [], TEMPLATES, root, fmt="long")
    # the proven event leads, the owner's pin next, the unproven "trend" is an ordinary topic
    assert [t["id"] for t in shown["topics"]] == ["event", "pinned", "weak"]
    assert topics.event_problems(proven, TODAY) == []
    assert any("no proof of demand" in p for p in topics.event_problems(weak, TODAY))
    assert any("days old" in p for p in topics.event_problems({**proven, "opportunity": _event(event_date="2026-09-01")}, TODAY))
    assert any("sourced facts" in p for p in topics.event_problems({**proven, "facts": []}, TODAY))
    # a Shorts trend keeps its own rules
    assert topics.event_problems(topic("s", "trending"), TODAY) == []


def test_urgency_judges_an_event_on_the_ist_day(root: Path, monkeypatch) -> None:
    # 04:07 IST on 16 Oct is still 15 Oct in UTC (the cloud clock): an event of 16 Oct IST must stay urgent at ship
    import datetime as dt
    facts = [{"label": f"f{i}", "value": i} for i in range(3)]
    feed(root, {**topic("event", "trending", category="a"), "format": "long", "facts": facts,
                "opportunity": _event(event_date="2026-10-16")})
    plan = make_plan(topic={"title": "x", "category": "a", "feed_id": "event"})
    assert topics.urgency(plan, root, today="2026-10-16") == {"level": "trending", "until": "2026-10-30"}

    class Clock(dt.datetime):
        @classmethod
        def now(cls, tz=None):
            return dt.datetime(2026, 10, 15, 22, 37, tzinfo=dt.timezone.utc).astimezone(tz)

        @classmethod
        def today(cls):
            return dt.datetime(2026, 10, 15, 22, 37)

    class Day(dt.date):
        @classmethod
        def today(cls):
            return dt.date(2026, 10, 15)

    monkeypatch.setattr(topics, "datetime", Clock, raising=False)
    monkeypatch.setattr(topics, "date", Day)
    assert topics.urgency(plan, root) == {"level": "trending", "until": "2026-10-30"}


def _metrics(root: Path, *videos: dict) -> None:
    (root / "metrics").mkdir(exist_ok=True)
    (root / "metrics" / "videos.json").write_text(json.dumps({"videos": list(videos)}), encoding="utf-8")


def test_own_results_score_categories_with_live_views_and_stayed(root: Path) -> None:
    """Our own Shorts feed back (owner, 2026-11-27): a category that got more views and kept more viewers
    lifts its topics, one that didn't sinks; the live 48 h counter stands in until Analytics has a figure."""
    entries = [entry(i, category="borders" if i < 3 else "trade") for i in range(6)]
    for e in entries:
        e["story"] = "why_shaped"
    _metrics(root,
             *({"id": f"v-test-{i:02d}", "format": "short", "views48h": None, "views48hLive": 2000, "stayed": 0.62} for i in range(3)),
             *({"id": f"v-test-{i:02d}", "format": "short", "views48h": 200, "stayed": 0.38} for i in range(3, 6)))
    ctx = topics.context(entries, root)
    assert ctx["categories"]["borders"]["n"] == 3 and ctx["categories"]["borders"]["relative"] > 1
    assert ctx["categories"]["borders"]["stayed_vs_channel"] > 0 > ctx["categories"]["trade"]["stayed_vs_channel"]
    up = topics.score_parts(topic("a", category="borders"), TODAY, ctx)
    down = topics.score_parts(topic("b", category="trade"), TODAY, ctx)
    assert up["ours_category"] > 0 > down["ours_category"]
    summary = topics.own_summary(ctx)
    assert "borders" in summary["winning"] and "trade" in summary["losing"]


def test_one_short_moves_a_category_only_a_little(root: Path) -> None:
    """A single lucky Short is shrunk: a third of the weight until three of a kind are measured."""
    entries = [entry(i, category="islands" if i == 0 else "trade") for i in range(4)]
    _metrics(root, *({"id": f"v-test-{i:02d}", "format": "short", "views48h": 5000 if i == 0 else 500} for i in range(4)))
    part = topics.score_parts(topic("c", category="islands"), TODAY, topics.context(entries, root))["ours_category"]
    assert 0 < part <= topics.CATEGORY_WEIGHT / 3 + 0.01


def test_no_metrics_means_no_own_results(root: Path) -> None:
    ctx = topics.context([entry(1)], root)
    assert ctx["ours"] == {} and ctx["categories"] == {}
    assert "ours_category" not in topics.score_parts(topic("d"), TODAY, ctx)


def test_long_plan_reads_the_long_feed_first(root: Path) -> None:
    # 2026-12-05 (Carmont, L-20261205-41): the same id in both feeds with different facts; a long plan's
    # number check must trace its facts to Scout's long feed, a Short's to the Shorts feed
    long_fact = {**FACT, "value": 99, "url": "https://example.org/long"}
    feed(root, topic("both"))
    (root / "improvement" / "longform").mkdir(parents=True, exist_ok=True)
    (root / "improvement" / "longform" / "topics.json").write_text(
        json.dumps({"topics": [topic("both", facts=[long_fact])]}), encoding="utf-8")
    short_plan = {"format": "short", "template": "short_story", "topic": {"feed_id": "both"}}
    long_plan = {"format": "long", "template": "long_story", "topic": {"feed_id": "both"}}
    assert topics.source_topic(short_plan, root)["facts"] == [FACT]
    assert topics.source_topic(long_plan, root)["facts"] == [long_fact]
    assert topics.source_topic({"template": "long_story", "topic": {"feed_id": "both"}}, root)["facts"] == [long_fact]
    # a long plan on a topic only the Shorts feed has still finds it
    feed(root, topic("short-only"))
    assert topics.source_topic({**long_plan, "topic": {"feed_id": "short-only"}}, root)["id"] == "short-only"


def test_a_wikipedia_fact_is_refused_where_the_profile_does_not_allow_it(root: Path) -> None:
    """geo-sources-not-wikipedia (2026-12-10): a channel whose profile doesn't name Wikipedia picks another topic."""
    wiki = {**FACT, "source": "Wikipedia", "url": "https://en.wikipedia.org/wiki/Geography_of_Chile"}
    feed(root, topic("wk", facts=[wiki]), topic("ok"))
    profile = topics.cpath(root, "channel/profile.md")
    profile.parent.mkdir(parents=True, exist_ok=True)
    profile.write_text("**Where facts come from.** National statistics offices, the UN, Britannica.", encoding="utf-8")
    plan = make_plan()
    plan["topic"]["feed_id"] = "wk"
    assert any("come from Wikipedia" in p for p in topics.check_plan(plan, [], TODAY, [], TEMPLATES, root))
    plan["topic"]["feed_id"] = "ok"
    assert not any("Wikipedia" in p for p in topics.check_plan(plan, [], TODAY, [], TEMPLATES, root))
    profile.write_text("Wikipedia only with its cited source checked.", encoding="utf-8")
    plan["topic"]["feed_id"] = "wk"
    assert not any("Wikipedia" in p for p in topics.check_plan(plan, [], TODAY, [], TEMPLATES, root))


def test_state_shows_a_wikipedia_topic_as_blocked(root: Path) -> None:
    """tech-long-state-hides-wikipedia (2026-12-14): state showed Wikipedia-sourced topics as usable that check-plan
    then refused; blocked_reason names the problem before the topic is chosen, Shorts and long alike."""
    wiki = {**FACT, "source": "Wikipedia", "url": "https://en.wikipedia.org/wiki/Starlink"}
    profile = topics.cpath(root, "channel/profile.md")
    profile.parent.mkdir(parents=True, exist_ok=True)
    profile.write_text("**Where facts come from.** Official and reputable publishers.", encoding="utf-8")
    for fmt in ("short", "long"):
        why = topics.blocked_reason(topic("wk", facts=[wiki]), TODAY, fmt, root)
        assert why and "come from Wikipedia" in why
        assert topics.blocked_reason(topic("ok"), TODAY, fmt, root) is None
    profile.write_text("Wikipedia only with its cited source checked.", encoding="utf-8")
    assert topics.blocked_reason(topic("wk", facts=[wiki]), TODAY, "long", root) is None


def test_prune_file_parks_topics_no_live_format_can_tell(tmp_path, packless):
    # research kch-prune-count-usable (2026-12-21): on a strict channel the cap counted topics whose format had mix 0
    # and cut usable ones; now the unusable ones are parked (not counted), and come back when their format reopens
    from generator import topics as tp
    research = tmp_path / "improvement" / "research"
    research.mkdir(parents=True)
    fmts = {"strict": {"since": "2026-12-21"}, "formats": [
        {"id": "live", "name": "Live", "format": "short", "tier": "core", "mix": 14, "demand": {"views": 1_000_000}},
        {"id": "off", "name": "Off", "format": "short", "tier": "core", "mix": 0, "demand": {"views": 1_000_000}}]}
    (research / "formats.json").write_text(json.dumps(fmts), encoding="utf-8")
    good = [{**_t(f"g{i}", "2026-12-20", 100_000 * (i + 1)), "stories": ["live"]} for i in range(tp.MAX_OPEN)]
    off = [{**_t(f"o{i}", "2026-12-20", 50_000_000), "stories": ["off"]} for i in range(5)]
    (research / "topics.json").write_text(json.dumps({"topics": good + off}), encoding="utf-8")
    gone = tp.prune_file([], "2026-12-21", tmp_path)
    feed = {t["id"] for t in json.loads((research / "topics.json").read_text())["topics"]}
    assert feed == {t["id"] for t in good}                      # every usable topic stays, the higher-scored off ones don't push them out
    parked = {t["id"] for t in json.loads((research / "off-mix-topics.json").read_text())["topics"]}
    assert parked == {t["id"] for t in off} and len(gone) == 5
    fmts["formats"][1]["mix"] = 2                                # the owner reopens the format
    (research / "formats.json").write_text(json.dumps(fmts), encoding="utf-8")
    tp.prune_file([], "2026-12-21", tmp_path)
    feed = {t["id"] for t in json.loads((research / "topics.json").read_text())["topics"]}
    assert {t["id"] for t in off} <= feed and len(feed) == tp.MAX_OPEN
    assert json.loads((research / "off-mix-topics.json").read_text())["topics"] == []
    assert not (research / "parked-topics.json").exists()          # research's own hold list is never written
