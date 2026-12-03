"""Crowded topics rank by supply against demand, never blocked (owner, 2026-11-28; reworked 2026-12-03)."""
import json

from generator import saturation, topics

DAY = "2026-11-28"
CHECKED = "2026-11-27T21:00:00Z"


def _write(tmp_path, verdicts, our_views=None):
    d = tmp_path / "improvement" / "research"
    d.mkdir(parents=True, exist_ok=True)
    (d / "saturation.json").write_text(json.dumps({"topics": verdicts}))
    if our_views is not None:
        m = tmp_path / "metrics"
        m.mkdir(parents=True, exist_ok=True)
        (m / "videos.json").write_text(json.dumps({"videos": [{"id": f"v{i}", "views48h": x} for i, x in enumerate(our_views)]}))


def v(recent7, recent30, median30, **extra):
    return {"checkedAt": CHECKED, "recent7": recent7, "recent30": recent30, "median30": median30, **extra}


def test_a_dead_pile_sinks_and_a_crowd_that_still_beats_us_does_not():
    # Northwest 255 on Disaster Desk: 11 Shorts this week, median 21 views, ours 361
    dead = saturation.score(v(11, 16, 21), 361)
    assert dead <= -1.0
    # Why Russia sold Alaska on Geography: 29 this week, but median 1,565 against our 735
    alaska = saturation.score(v(29, 50, 1565, capped=True), 735)
    assert alaska >= 0
    # Furby on Craze & Crash: copies at 2,342 against our 123
    assert saturation.score(v(5, 47, 2342), 123) >= 0.5


def test_a_full_30_day_search_alone_costs_nothing():
    assert saturation.parts(v(2, 50, 735, capped=True), 735) == {"demand": 0.0}


def test_breakouts_and_open_stories_add():
    assert saturation.parts(v(2, 10, 735, breakouts30=4), 735)["breakouts"] > 0
    assert saturation.parts(v(2, 10, 735, breakouts30=0), 735)["breakouts"] < 0
    assert saturation.parts(v(0, 0, None), 735) == {"open": saturation.OPEN_BONUS}


def test_crowd_part_needs_a_fresh_check(tmp_path):
    _write(tmp_path, {"old": {**v(9, 20, 10), "checkedAt": "2026-11-01T21:00:00Z"}, "now": v(9, 20, 10)})
    assert saturation.crowd_part("old", DAY, 500, tmp_path) is None
    assert saturation.crowd_part("never", DAY, 500, tmp_path) is None
    assert saturation.crowd_part("now", DAY, 500, tmp_path) < 0


def test_crowded_is_never_blocked_but_ranks_lower(tmp_path):
    _write(tmp_path, {"fedex": v(33, 40, 41), "darien": v(1, 3, 290)}, our_views=[300, 400, 500])
    assert topics.blocked_reason({"id": "fedex"}, DAY, "short", tmp_path) is None
    ctx = topics.context([], tmp_path)
    fedex = topics.score_parts({"id": "fedex", "found": DAY}, DAY, ctx)
    darien = topics.score_parts({"id": "darien", "found": DAY}, DAY, ctx)
    assert fedex["crowd"] < 0 < darien["crowd"]


def _plan_on(tmp_path, verdict):
    _write(tmp_path, {"t1": verdict}, our_views=[300, 400, 500])
    feed = tmp_path / "improvement" / "research" / "topics.json"
    feed.write_text(json.dumps({"topics": [{"id": "t1", "title": "Nike Paid $35 for the Swoosh", "format": "short", "found": "2026-11-27"}]}))
    return lambda topic: topics.check_plan({"topic": {"feed_id": "t1", **topic}}, [], DAY, [], ["short_story"], tmp_path, "short")


def test_a_plan_on_a_crowded_story_names_its_angle(tmp_path):
    check = _plan_on(tmp_path, v(6, 20, 41))
    assert any("angle_vs_crowd" in p for p in check({})), check({})
    assert check({"angle_vs_crowd": "the designer's later stock, not the $35"}) == []


def test_a_quiet_story_needs_no_angle(tmp_path):
    check = _plan_on(tmp_path, v(1, 3, 900))
    assert check({}) == []


def test_no_file_means_no_crowd(tmp_path):
    assert saturation.load(tmp_path) == {}
    assert saturation.crowd_part("x", DAY, 500, tmp_path) is None
    assert saturation.needs_angle("x", DAY, 500, tmp_path) is None


def test_history_snapshot_groups_our_results(tmp_path):
    _write(tmp_path, {"t1": v(12, 30, 20)}, our_views=[300, 400, 500])
    snap = saturation.snapshot("t1", DAY, "short", tmp_path)
    assert snap and snap["score"] < 0 and snap["our_median"] == 400
    assert saturation.group(snap) == "crowded_dead"
    assert saturation.group({**snap, "score": 0.2}) == "crowded_hot"
    assert saturation.group({"recent30": 2}) == "open"
    assert saturation.group(None) is None
