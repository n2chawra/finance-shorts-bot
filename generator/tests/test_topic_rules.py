"""A channel's own topic rules (channel.json `topics`; owner, 2026-12-05, How Tech Works): demand as a yes/no
gate, a heavier category weight, and no Shorts whose payoff is invisible. Channels without the block: unchanged."""
import json
from pathlib import Path

import pytest

from generator import topics

from .conftest import TEMPLATES, make_plan

TODAY = "2026-10-16"
SLUG = "topic-rules-test"
RULES = {"facets": "tech", "demand": "gate", "categoryWeight": 0.6, "requireVisible": True}


def topic(id_: str, **over) -> dict:
    return {"id": id_, "title": f"Topic {id_}", "category": "chips", "kind": "evergreen", "priority": "normal",
            "templates": ["any"], "found": "2026-10-15", "expires": "2026-10-30", "status": "new", **over}


@pytest.fixture
def chan(root: Path, monkeypatch: pytest.MonkeyPatch):
    """A channel folder in the test root; `make(rules)` writes its channel.json and returns a feed writer."""
    monkeypatch.setenv("CHANNEL", SLUG)
    d = root / "channels" / SLUG
    (d / "research").mkdir(parents=True)

    def make(rules: dict | None):
        (d / "channel.json").write_text(json.dumps({"name": "Test", **({"topics": rules} if rules else {})}), encoding="utf-8")

        def feed(*items: dict) -> None:
            (d / "research" / "topics.json").write_text(json.dumps({"topics": list(items)}), encoding="utf-8")
        return feed
    return make


def ctx(rules: dict | None = None, categories: dict | None = None) -> dict:
    return {"recent": {}, "ours": {}, "categories": categories or {}, "rules": rules or {}}


def test_gate_demand_is_yes_or_no_and_drops_breakout() -> None:
    big = topic("a", demand={"views": 3_000_000, "channelSubs": 10_000})
    small = topic("b", demand={"views": 60_000, "channelSubs": 1_000})
    p = topics.score_parts(big, TODAY, ctx(RULES))
    assert p["demand"] == 5.0 and "breakout" not in p
    assert topics.score_parts(small, TODAY, ctx(RULES))["demand"] == 4.0
    # traction stays
    rising = topic("c", demand={"views": 500_000, "viewsPerDay": 50_000, "ageDays": 5})
    assert topics.score_parts(rising, TODAY, ctx(RULES))["traction"] > 0
    # without the rule: log10 views plus the breakout, as before
    q = topics.score_parts(big, TODAY, ctx())
    assert q["demand"] == round(min(topics.DEMAND_CAP, 6.477), 2) and q["breakout"] == 1.0


def test_category_weight_override() -> None:
    cats = {"chips": {"n": 3, "relative": 2.0, "stayed_n": 0, "stayed_vs_channel": None}}
    t = topic("a")
    assert topics.score_parts(t, TODAY, ctx(RULES, cats))["ours_category"] == 0.6
    assert topics.score_parts(t, TODAY, ctx(None, cats))["ours_category"] == topics.CATEGORY_WEIGHT


def test_invisible_topic_is_blocked_for_shorts_only(root: Path, chan) -> None:
    feed = chan(RULES)
    sig = topic("sig", facets={"visible": "signal"}, oddity="light that never leaves the cable")
    mov = topic("mov", facets={"visible": "motion"}, oddity="a gearbox the size of a house")
    feed(sig, mov)
    assert topics.blocked_reason(sig, TODAY, "short", root) == topics.INVISIBLE
    assert topics.blocked_reason(mov, TODAY, "short", root) is None
    assert topics.blocked_reason(sig, TODAY, "long", root) is None
    s = topics.for_state([], TODAY, [], TEMPLATES, root)
    rows = {t["id"]: t for t in s["topics"]}
    assert rows["sig"]["usable_now"] is False and rows["sig"]["blocked_by"] == topics.INVISIBLE
    assert rows["mov"]["usable_now"] is True and rows["mov"]["oddity"] == "a gearbox the size of a house"
    assert s["topics"][0]["id"] == "mov"   # usable first


def test_check_plan_fails_invisible_or_missing_visible(root: Path, chan) -> None:
    feed = chan(RULES)
    feed(topic("sig", facets={"visible": "signal"}), topic("mov", facets={"visible": "motion"}))
    run = lambda plan, fmt="short": topics.check_plan(plan, [], TODAY, [], TEMPLATES, root, fmt)
    # a feed topic with an invisible payoff: one failure, the clear reason
    bad = run(make_plan(topic={"title": "x", "category": "chips", "feed_id": "sig", "facets": {"visible": "signal"}}))
    assert len(bad) == 1 and topics.INVISIBLE in bad[0]
    # the plan's own facets say signal (no feed topic)
    assert any(topics.INVISIBLE in p for p in run(make_plan(topic={"title": "x", "category": "chips", "facets": {"visible": "signal"}})))
    # facets.visible missing
    assert any("facets.visible is missing" in p for p in run(make_plan(topic={"title": "x", "category": "chips", "feed_id": "mov"})))
    # fine
    assert run(make_plan(topic={"title": "x", "category": "chips", "feed_id": "mov", "facets": {"visible": "motion"}})) == []
    # long videos are exempt
    assert topics.visible_problems(make_plan(topic={"title": "x", "facets": {"visible": "signal"}}), root, "long") == []
    assert topics.visible_problems(make_plan(topic={"title": "x"}), root, "long") == []


def test_channels_without_the_block_are_unchanged(root: Path, chan) -> None:
    feed = chan(None)
    sig = topic("sig", facets={"visible": "signal"}, demand={"views": 3_000_000, "channelSubs": 10_000})
    feed(sig)
    assert topics.rules(root) == {}
    assert topics.blocked_reason(sig, TODAY, "short", root) is None
    assert topics.check_plan(make_plan(topic={"title": "x", "category": "chips", "feed_id": "sig"}), [], TODAY, [], TEMPLATES, root) == []
    p = topics.for_state([], TODAY, [], TEMPLATES, root)["topics"][0]["why_score"]
    assert p["demand"] == 6.48 and p["breakout"] == 1.0


def test_require_facets_learns_never_blocks(root: Path, chan) -> None:
    """How Tech Works since the owner's 2026-12-05 follow-up: an invisible payoff is never a hard rule; the plan
    only has to carry its facets so topic fit keeps learning (and an invisible one ranks lower while data says so)."""
    soft = {**{k: v for k, v in RULES.items() if k != "requireVisible"}, "requireFacets": True}
    feed = chan(soft)
    feed(topic("sig", facets={"visible": "signal"}))
    run = lambda plan: topics.check_plan(plan, [], TODAY, [], TEMPLATES, root, "short")  # noqa: E731
    assert run(make_plan(topic={"title": "x", "category": "chips", "feed_id": "sig", "facets": {"visible": "signal"}})) == []
    assert any("facets.visible is missing" in p for p in run(make_plan(topic={"title": "x", "category": "chips", "feed_id": "sig"})))
    assert topics.blocked_reason(topic("sig", facets={"visible": "signal"}), TODAY, "short", root) is None


def test_like_rate_is_a_small_tiebreaker() -> None:
    """Likes per view (owner, 2026-12-05): from Shorts with 300+ views only, per category, at most a third of views."""
    from generator import topicfit
    assert topicfit.like_rate(5, 120) is None            # too few views to read
    assert topicfit.like_rate(40, 1000) > topicfit.like_rate(4, 1000)
    rows = [("buildings", 46, 1140), ("chips", 4, 1014), ("cars", 28, 1153), ("ships", 3, 125)]
    cl = topics.category_likes(rows)
    assert "ships" not in cl and cl["buildings"]["lift"] > 0 > cl["chips"]["lift"]
    up = topics.score_parts(topic("a", category="buildings"), TODAY, {**ctx({**RULES, "likes": True}), "category_likes": cl})
    down = topics.score_parts(topic("b", category="chips"), TODAY, {**ctx({**RULES, "likes": True}), "category_likes": cl})
    assert 0 < up["likes_category"] <= topicfit.LIKES_CLAMP * topicfit.LIKES_W
    assert down["likes_category"] < 0
    # off without the flag
    assert "likes_category" not in topics.score_parts(topic("a", category="buildings"), TODAY, {**ctx(RULES), "category_likes": cl})


KCH = {"facets": "kch", "demand": "gate", "sweep": {"facet": "lane", "per": 2, "bonus": 1.5, "until": "2026-10-20"},
       "maxShare": {"lane=infra": 0.2, "window": 10}}


def test_kch_vocab_normalizes() -> None:
    """Kaise Chalta Hai's lanes (owner, 2026-12-09) are a facet vocabulary topic fit learns from views."""
    from generator import facets as F, topicfit
    f = F.normalize({"lane": "Danger", "stakes": "life", "users": "everyone", "fame": "known", "odd": True,
                     "india": True, "visible": "motion"}, "kch")
    assert f == {"lane": "danger", "stakes": "life", "users": "everyone", "fame": "known", "odd": True, "india": True}
    assert "lane=danger" in F.pairs(f, "kch") and "india=yes" in F.pairs(f, "kch")
    assert "kch" in topicfit.REACH_VOCABS


def test_sweep_tries_every_lane_before_the_date() -> None:
    made = [{"lane": "infra"}, {"lane": "infra"}, {"lane": "danger"}]
    assert topics.sweep_part({"lane": "body"}, made, KCH["sweep"], TODAY) == 1.5      # never made
    assert topics.sweep_part({"lane": "danger"}, made, KCH["sweep"], TODAY) == 1.5    # made once
    assert topics.sweep_part({"lane": "infra"}, made, KCH["sweep"], TODAY) == 0.0     # made twice
    assert topics.sweep_part({"lane": "body"}, made, KCH["sweep"], "2026-10-21") == 0.0   # sweep over
    assert topics.sweep_part({"lane": "body"}, made, None, TODAY) == 0.0


def test_infra_share_is_capped() -> None:
    """Infrastructure at most 1 in 5 of the last 10 Shorts (owner, 2026-12-09): over it, the topic ranks lower."""
    one = [{"lane": "infra"}] + [{"lane": "danger"}] * 9
    two = [{"lane": "infra"}] * 2 + [{"lane": "danger"}] * 8
    assert topics.share_part({"lane": "infra"}, one, KCH["maxShare"]) == 0.0
    assert topics.share_part({"lane": "infra"}, two, KCH["maxShare"]) == topics.MAX_SHARE_PENALTY
    assert topics.share_part({"lane": "danger"}, two, KCH["maxShare"]) == 0.0
    parts = topics.score_parts(topic("i", facets={"lane": "infra"}), TODAY, {**ctx(KCH), "made_facets": two})
    assert parts["share"] == topics.MAX_SHARE_PENALTY and "sweep" not in parts
    parts = topics.score_parts(topic("b", facets={"lane": "body"}), TODAY, {**ctx(KCH), "made_facets": two})
    assert parts["sweep"] == 1.5 and "share" not in parts
