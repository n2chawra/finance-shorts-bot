"""The category overhaul (owner, 2026-12-08): per-format length, the mix quotas with group caps, the war plan rules."""
import json
from pathlib import Path

import pytest

from generator import formats, planrules, run

from .conftest import NOW, entry, make_plan

EX = [{"title": "t", "views": 5_000_000, "url": "u"}]


def fmt(id_: str, mix: float | None = None, group: str | None = None, length: list | None = None, **more) -> dict:
    f = {"id": id_, "format": "short", "name": id_.replace("_", " "), "tier": "core", "hook": "h", "beats": "b", "examples": EX, **more}
    if mix is not None:
        f["mix"] = mix
    if group:
        f["group"] = group
    if length:
        f["length"] = length
    return f


MIXED = [fmt("map_experiment", 3, length=[30, 45]), fmt("your_country", 2), fmt("shape_play", 2, length=[15, 30]),
         fmt("why_shaped", 1), fmt("what_if_world", 1), fmt("every_continent", 1), fmt("maps_through_time", 1),
         fmt("war_alt_history", 1, "war"), fmt("war_contested", 1, "war"), fmt("war_map_decides", 0.5, "war"),
         fmt("war_empires", 0.5, "war"), fmt("name_mystery", 0, "trial"), fmt("scale_journey", 0, "trial"),
         fmt("old_one", 2, retired=True)]


def put(root: Path, entries: list[dict]) -> None:
    (root / formats.FILE).parent.mkdir(parents=True, exist_ok=True)
    (root / formats.FILE).write_text(json.dumps({"formats": entries}), encoding="utf-8")


def told(*stories: str) -> list[dict]:
    return [{**entry(i), "story": s, "format": "short"} for i, s in enumerate(stories)]


# ---- per-format length ----

def test_a_format_with_a_length_overrides_the_channels_for_its_shorts(root: Path) -> None:
    put(root, MIXED)
    settings = {"lengthMinSec": 60, "lengthMaxSec": 80, "longLengthMinSec": 480, "longLengthMaxSec": 720}
    assert formats.length_of("shape_play", root) == (15, 30)
    assert formats.length_of("why_shaped", root) is None
    short = {"template": "short_story", "story": "shape_play"}
    assert run.length_range(run.length_settings(settings, short, root), "short") == (15, 30)
    assert run.length_range(run.length_settings(settings, {**short, "story": "why_shaped"}, root), "short") == (60, 80)
    # long videos never use it
    assert run.length_range(run.length_settings(settings, {**short, "template": "long_story"}, root), "long") == (480, 720)
    assert formats.length_of("shape_play", root, "long") is None
    # a retired format keeps its length for the videos already made in it
    put(root, [fmt("shape_play", 2, length=[15, 30], retired=True)])
    assert formats.length_of("shape_play", root) == (15, 30)


def test_the_length_gate_reads_the_formats_range(root: Path) -> None:
    put(root, MIXED)
    s = run.length_settings({"lengthMinSec": 60, "lengthMaxSec": 80}, {"template": "short_story", "story": "map_experiment"}, root)
    assert run.gate_problems({"duration_sec": 40}, s, "short") == []
    assert any("outside 30–45 s" in p for p in run.gate_problems({"duration_sec": 70}, s, "short"))


def test_a_setup_sample_length_still_wins(root: Path) -> None:
    put(root, MIXED)
    s = run.length_settings({"lengthMinSec": 60, "lengthMaxSec": 80, "channelStatus": "setup"},
                            {"template": "short_story", "story": "shape_play", "sample_length": [40, 50]}, root)
    assert (s["lengthMinSec"], s["lengthMaxSec"]) == (40, 50)


@pytest.mark.parametrize("bad", [None, [30], ["a", "b"], [45, 30], [0, 10], True])
def test_a_malformed_length_is_ignored(root: Path, bad) -> None:
    put(root, [fmt("x", 1, length=bad) if bad is not None else fmt("x", 1)])
    assert formats.length_of("x", root) is None


def test_state_shows_length_mix_group_and_rules_only_when_set(root: Path) -> None:
    put(root, [fmt("a", 2, "war", [30, 40], rules="map only"), fmt("b")])
    a, b = formats.for_state(root)
    assert a["length"] == [30, 40] and a["mix"] == 2 and a["group"] == "war" and a["rules"] == "map only"
    assert not {"length", "mix", "group", "rules"} & set(b)


# ---- the mix rule ----

def test_a_channel_without_mix_keeps_the_two_of_three_core_rule(root: Path) -> None:
    put(root, [fmt("a"), fmt("b"), {**fmt("c"), "tier": "low"}])
    assert not formats.has_mix(root)
    assert formats.due(told("a", "b"), root) == []
    assert formats.core_needed(told("a", "c"), root)


def test_due_orders_by_deficit_and_blocks_full_quotas_and_groups(root: Path) -> None:
    put(root, MIXED)
    history = told("map_experiment", "map_experiment", "map_experiment", "why_shaped", "war_alt_history",
                   "war_contested", "war_empires", "name_mystery", "shape_play")
    rows = {r["id"]: r for r in formats.due(history, root)}
    assert "old_one" not in rows   # retired
    assert rows["map_experiment"]["blocked"] and "quota 3" in rows["map_experiment"]["why"]
    assert rows["why_shaped"]["blocked"]
    assert rows["war_map_decides"]["blocked"] and "war group" in rows["war_map_decides"]["why"]   # 3 war in 14
    assert rows["scale_journey"]["blocked"] and "trial group" in rows["scale_journey"]["why"]     # 1 trial in 14
    assert not rows["your_country"]["blocked"] and rows["your_country"]["deficit"] == 2
    assert not rows["shape_play"]["blocked"] and rows["shape_play"]["count"] == 1
    order = [r["id"] for r in formats.due(history, root)]
    assert order[0] == "your_country"
    assert all(not rows[i]["blocked"] for i in order[:order.index(next(i for i in order if rows[i]["blocked"]))])
    assert formats.core_needed(history, root) is False   # replaced by the mix


def test_only_the_last_14_shorts_count_and_promos_are_left_out(root: Path) -> None:
    put(root, MIXED)
    old = told(*["map_experiment"] * 3)
    recent = told(*(["your_country", "shape_play", "every_continent", "maps_through_time", "what_if_world"] * 3)[:14])
    rows = {r["id"]: r for r in formats.due(old + recent, root)}
    assert rows["map_experiment"]["count"] == 0 and not rows["map_experiment"]["blocked"]
    promo = [{**e, "promo_of": "L-1"} for e in told(*["your_country"] * 5)]
    assert {r["id"]: r for r in formats.due(promo, root)}["your_country"]["count"] == 0


def test_check_plan_rejects_an_over_quota_format_naming_the_most_due(root: Path) -> None:
    put(root, MIXED)
    history = told("why_shaped", "map_experiment")
    problems = formats.mix_problems(make_plan(story="why_shaped"), history, root)
    assert len(problems) == 1 and "over its share" in problems[0] and "map_experiment" in problems[0]
    assert formats.mix_problems(make_plan(story="your_country"), history, root) == []
    # mix 0 trial formats come in only through the trial group's one in 14
    assert formats.mix_problems(make_plan(story="name_mystery"), history, root) == []
    assert formats.mix_problems(make_plan(story="name_mystery"), history + told("scale_journey"), root)


def test_the_mix_never_deadlocks(root: Path) -> None:
    put(root, [fmt("a", 1), fmt("b", 1)])
    assert all(r["blocked"] for r in formats.due(told("a", "b"), root))
    assert formats.mix_problems(make_plan(story="a"), told("a", "b"), root) == []


def test_a_due_format_with_no_topic_never_leaves_a_gap(root: Path) -> None:
    """2026-12-21 (How Tech): machine_works was the only format under quota and its feed was empty, so check-plan
    refused tech_icons and the run would have made nothing. Mix-0 formats stay refused."""
    put(root, [fmt("machine_works", 8), fmt("tech_icons", 6), fmt("ai_robots", 0)])
    history = told(*["tech_icons"] * 6)
    rows = {r["id"]: r for r in formats.due(history, root, open_stories={"tech_icons", "ai_robots"})}
    assert rows["machine_works"]["no_topic"] and not rows["machine_works"]["blocked"]
    plan = make_plan(story="tech_icons")
    # without the feed the old rule holds; with it, tech_icons may fill the slot
    assert formats.mix_problems(plan, history, root)
    assert formats.mix_problems(plan, history, root, open_stories={"tech_icons", "ai_robots"}) == []
    assert formats.mix_problems(make_plan(story="ai_robots"), history, root, open_stories={"tech_icons", "ai_robots"})
    # once machine_works has a topic, it is due again
    assert formats.mix_problems(plan, history, root, open_stories={"tech_icons", "machine_works"})
    assert formats.due(history, root, open_stories={"machine_works"})[0]["id"] == "machine_works"


def test_state_lists_formats_due_only_for_a_mixed_channel(root: Path) -> None:
    assert "formats_due" not in run.state(root)
    put(root, MIXED)
    s = run.state(root)
    assert s["formats_due"][0]["id"] == "map_experiment" and s["core_needed"] is False


def test_state_shows_the_category_verdicts(root: Path) -> None:
    assert "categories" not in run.state(root)
    f = root / "improvement" / "analysis" / "categories.json"
    f.parent.mkdir(parents=True)
    f.write_text(json.dumps({"generatedAt": "x", "baseline": {"n": 3}, "formats": {
        "map_experiment": {"n": 6, "medianViews": 4000, "verdict": "keep", "why": "breakout", "breakoutIds": ["v"]}}}), encoding="utf-8")
    cats = run.state(root)["categories"]
    assert cats["formats"]["map_experiment"] == {"n": 6, "medianViews": 4000, "verdict": "keep", "why": "breakout"}


# ---- war plans ----

WAR = [fmt("war_contested", 1, "war"), fmt("war_map_decides", 0.5, "war"), fmt("why_shaped", 1)]
SRC = "https://example.org/claim"


def war_plan(**over) -> dict:
    topic = {"title": "Why two countries claim one glacier", "category": "borders", "conflict": True,
             "claims": [{"party": "India", "claim": "all of it", "source": SRC}, {"party": "Pakistan", "claim": "the west", "source": SRC}]}
    topic = {**topic, **over.pop("topic", {})}
    return make_plan(**{"story": "war_contested", "title": "Why is this glacier claimed twice?", "topic": topic, **over})


def test_a_war_plan_is_marked_conflict_and_lists_both_sides_claims(root: Path) -> None:
    put(root, WAR)
    assert planrules.conflict_problems(war_plan(), root) == []
    assert any("topic.conflict" in p for p in planrules.conflict_problems(war_plan(topic={"conflict": False}), root))
    one = war_plan(topic={"claims": [{"party": "India", "claim": "all", "source": SRC}]})
    assert any("at least two" in p for p in planrules.conflict_problems(one, root))
    unsourced = war_plan(topic={"claims": [{"party": "India", "claim": "a", "source": SRC}, {"party": "Pakistan", "claim": "b", "source": "a book"}]})
    assert any("at least two" in p for p in planrules.conflict_problems(unsourced, root))
    # war_map_decides needs no claims
    assert planrules.conflict_problems(make_plan(story="war_map_decides", topic={"title": "x", "conflict": True}), root) == []


@pytest.mark.parametrize("title", ["Who would win: India or Brazil?", "Is WW3 coming to this strait?", "The death toll map",
                                   "Why China will win this sea", "If a nuclear war started here"])
def test_war_titles_never_promise_doom_or_a_winner(root: Path, title: str) -> None:
    put(root, WAR)
    assert any("no live war" in p for p in planrules.conflict_problems(war_plan(title=title), root))


def test_war_words_only_matter_on_a_war_or_conflict_plan(root: Path) -> None:
    put(root, WAR)
    assert planrules.conflict_problems(make_plan(story="why_shaped", title="The death toll map"), root) == []
    assert planrules.conflict_problems(make_plan(story="why_shaped", title="The map decides: who wins?",
                                                 topic={"title": "t", "conflict": True}), root)
    assert planrules.banned_war_words("The map decides") == []


def test_check_plan_runs_the_conflict_rules_without_plan_rules_file(root: Path) -> None:
    put(root, WAR)
    assert planrules.check_plan(war_plan(topic={"conflict": False}), root)


@pytest.mark.parametrize("answer", ["every country slides down the slope to the sea", "the centroid of each country sits off its coast",
                                    "each side's claim line drawn over the glacier", "the empire's border grew east every decade",
                                    "the silhouette of Chile looks like a chilli", "two flags with the same three stripes"])
def test_new_format_map_answers_pass(answer: str) -> None:
    assert planrules.map_answer_problems({"topic": {"map_answer": answer}}) == []


def test_off_map_answers_still_fail() -> None:
    assert planrules.map_answer_problems({"topic": {"map_answer": "how the turbine machine spins the slope"}})


# ---- mixSince and the early stop (owner, 2026-12-08: "I don't want my views to go down") ----

def put_cfg(root: Path, entries: list[dict], **top) -> None:
    (root / formats.FILE).parent.mkdir(parents=True, exist_ok=True)
    (root / formats.FILE).write_text(json.dumps({"formats": entries, **top}), encoding="utf-8")


def dated(story: str, day: str, i: int) -> dict:
    return {**entry(i), "id": f"v-{i}", "story": story, "format": "short", "created_at": f"{day}T05:00:00+00:00"}


def test_mix_since_leaves_older_shorts_out_of_the_quota(root: Path) -> None:
    put_cfg(root, MIXED, mixSince="2026-12-09")
    old = [dated("why_shaped", "2026-12-0" + str(1 + i % 7), i) for i in range(6)]
    row = {r["id"]: r for r in formats.due(old, root)}["why_shaped"]
    assert not row["blocked"] and row["count"] == 0
    new = old + [dated("why_shaped", "2026-12-09", 10)]
    assert {r["id"]: r for r in formats.due(new, root)}["why_shaped"]["blocked"]   # quota 1 in MIXED


def test_a_format_whose_first_three_shorts_flop_pauses(root: Path) -> None:
    put_cfg(root, MIXED, mixSince="2026-12-09", earlyStop={"first": 3, "minViews48h": 700})
    es = [dated("shape_play", f"2026-12-{9 + i}", i) for i in range(3)] + [dated("your_country", "2026-12-12", 9)]
    (root / "metrics").mkdir(parents=True, exist_ok=True)
    stats = {"videos": [{"id": "v-0", "views48h": 300}, {"id": "v-1", "views48h": 650}, {"id": "v-2", "views48h": 120},
                        {"id": "v-9", "views48h": 100}]}
    (root / "metrics" / "videos.json").write_text(json.dumps(stats), encoding="utf-8")
    stopped = formats.early_stops(es, root)
    assert "shape_play" in stopped and "your_country" not in stopped      # one Short is not three
    assert "early stop" in {r["id"]: r for r in formats.due(es, root)}["shape_play"]["why"]
    # one of the three over the floor: no stop
    stats["videos"][1]["views48h"] = 900
    (root / "metrics" / "videos.json").write_text(json.dumps(stats), encoding="utf-8")
    assert formats.early_stops(es, root) == {}
    # the third still waiting on its 48 h views: no stop yet
    stats["videos"][1]["views48h"], stats["videos"][2]["views48h"] = 650, None
    (root / "metrics" / "videos.json").write_text(json.dumps(stats), encoding="utf-8")
    assert formats.early_stops(es, root) == {}
    # the owner's override resumes it
    stats["videos"][2]["views48h"] = 120
    (root / "metrics" / "videos.json").write_text(json.dumps(stats), encoding="utf-8")
    put_cfg(root, [f if f["id"] != "shape_play" else {**f, "earlyStopOverride": True} for f in MIXED],
            mixSince="2026-12-09", earlyStop={"first": 3, "minViews48h": 700})
    assert formats.early_stops(es, root) == {}


def test_mix_since_is_an_ist_date(root: Path) -> None:
    """A Short made at 05:19 IST on mixSince's day has a UTC created_at of the day before (auditor 2026-12-11: geography's
    v-20261209-11 fell out of the mix and the early stop)."""
    put_cfg(root, MIXED, mixSince="2026-12-09")
    early = {**dated("why_shaped", "2026-12-08", 10), "created_at": "2026-12-08T23:49:53.725983+00:00"}
    assert {r["id"]: r for r in formats.due([early], root)}["why_shaped"]["count"] == 1
    late = {**dated("why_shaped", "2026-12-08", 11), "created_at": "2026-12-08T18:00:00+00:00"}   # 23:30 IST on 8 Dec
    assert {r["id"]: r for r in formats.due([late], root)}["why_shaped"]["count"] == 0
