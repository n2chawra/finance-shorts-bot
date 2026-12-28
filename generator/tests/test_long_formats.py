"""Long videos on the geography channel (owner, 2026-12-08): long formats in turn, never in the Shorts mix, and the
long stop rule (a flop kills its topic and angle; none of the first 4 past 2,000 views at 7 days pauses long videos)."""
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

from generator import formats, run

from .conftest import entry

EX = [{"title": "t", "views": 500_000, "url": "u"}]
NOW = datetime(2026, 12, 30, 12, 0, tzinfo=timezone.utc)


def short(id_: str, mix: float = 2) -> dict:
    return {"id": id_, "format": "short", "name": id_, "tier": "core", "hook": "h", "beats": "b", "examples": EX, "mix": mix}


def long_(id_: str) -> dict:
    return {"id": id_, "format": "long", "name": id_, "tier": "core", "hook": "h", "beats": "b", "examples": EX}


ROT = ["long_elimination", "long_world_rule", "long_map_history"]
FORMATS = [short("why_shaped"), short("shape_play")] + [long_(i) for i in ROT]


def put(root: Path, **top) -> None:
    (root / formats.FILE).parent.mkdir(parents=True, exist_ok=True)
    (root / formats.FILE).write_text(json.dumps({"formats": FORMATS, **top}), encoding="utf-8")


def made(i: int, story: str, days_ago: float, feed_id: str | None = None, title: str | None = None) -> dict:
    e = {**entry(i), "id": f"L-{i}", "format": "long", "template": "long_story", "story": story,
         "created_at": (NOW - timedelta(days=days_ago)).isoformat()}
    e["topic"] = {**e["topic"], "feed_id": feed_id or f"t-{i}", "title": title or e["topic"]["title"]}
    return e


def metrics(root: Path, videos: list[dict], reach: list[dict]) -> None:
    (root / "metrics").mkdir(parents=True, exist_ok=True)
    (root / "metrics" / "videos.json").write_text(json.dumps({"videos": videos}), encoding="utf-8")
    (root / "metrics" / "analytics.json").write_text(json.dumps({"videos": reach}), encoding="utf-8")


def pub(days_ago: float) -> str:
    return (NOW - timedelta(days=days_ago)).isoformat().replace("+00:00", "Z")


# ---- formats ----

def test_long_formats_never_enter_the_shorts_mix(root: Path) -> None:
    put(root, longRotation={"formats": ROT})
    assert {r["id"] for r in formats.due([], root)} == {"why_shaped", "shape_play"}
    assert formats.ids(root, "long") == ROT
    assert formats.has_mix(root, "long") is False
    assert formats.length_of("long_elimination", root, "long") is None


def test_long_formats_take_turns(root: Path) -> None:
    put(root, longRotation={"formats": ROT})
    assert all(r["due"] for r in formats.long_due([], root))
    es = [made(1, "long_elimination", 5), made(2, "long_world_rule", 3)]
    rows = formats.long_due(es, root)
    assert [r["id"] for r in rows if r["due"]] == ["long_map_history"]
    plan = {"story": "long_world_rule"}
    assert any("long_map_history" in p for p in formats.long_rotation_problems(plan, es, root))
    assert formats.long_rotation_problems({"story": "long_map_history"}, es, root) == []
    # never a gap: a due format without an open feed topic lets another through
    assert formats.long_rotation_problems(plan, es, root, open_stories={"long_world_rule"}) == []
    assert formats.long_rotation_problems(plan, es, root, open_stories={"long_map_history", "long_world_rule"})
    # three in a row are one of each
    es.append(made(3, "long_map_history", 1))
    assert [r["id"] for r in formats.long_due(es, root) if r["due"]] == ["long_elimination"]


def test_no_rotation_or_stop_without_the_settings(root: Path) -> None:
    put(root)
    assert formats.long_due([made(1, "long_elimination", 1)], root) == []
    assert formats.long_stop([made(1, "long_elimination", 10)], root, NOW) is None
    assert formats.long_rotation_problems({"story": "long_elimination"}, [made(1, "long_elimination", 1)], root) == []


# ---- the stop rule ----

def test_a_long_video_without_impressions_or_clicks_kills_its_topic(root: Path) -> None:
    put(root, longStop={"since": "2026-12-01"})
    es = [made(1, "long_elimination", 12), made(2, "long_world_rule", 10), made(3, "long_map_history", 9), made(4, "long_world_rule", 3)]
    metrics(root, [{"id": "L-1", "publishAt": pub(11)}, {"id": "L-2", "publishAt": pub(9)}, {"id": "L-3", "publishAt": pub(8)},
                   {"id": "L-4", "publishAt": pub(2)}],
            [{"id": "L-1", "impressions": 800, "ctr": 0.06}, {"id": "L-2", "impressions": 5000, "ctr": 0.02},
             {"id": "L-3", "impressions": 4000, "ctr": 0.05}, {"id": "L-4", "impressions": 10, "ctr": 0.0}])
    stop = formats.long_stop(es, root, NOW)
    killed = {k["video"]: k for k in stop["killed"]}
    assert set(killed) == {"L-1", "L-2"}          # L-3 passes, L-4 is under 7 days
    assert "800 impressions" in killed["L-1"]["why"] and "2.0% click-through" in killed["L-2"]["why"]
    assert killed["L-1"]["feed_id"] == "t-1" and killed["L-1"]["story"] == "long_elimination"
    assert stop["paused"] is False


def test_a_missing_reach_report_waits_then_counts_as_none(root: Path) -> None:
    put(root, longStop={})
    es = [made(1, "long_elimination", 12)]
    metrics(root, [{"id": "L-1", "publishAt": pub(10)}], [{"id": "L-1", "impressions": None, "ctr": None}])
    stop = formats.long_stop(es, root, NOW)
    assert stop["killed"] == [] and stop["waiting_for_reach"] == ["L-1"]
    metrics(root, [{"id": "L-1", "publishAt": pub(15)}], [{"id": "L-1", "impressions": None, "ctr": None}])
    assert [k["video"] for k in formats.long_stop(es, root, NOW)["killed"]] == ["L-1"]


def test_the_same_format_and_angle_is_killed_too(root: Path) -> None:
    put(root, longStop={})
    killed = [{"video": "L-1", "feed_id": "t-1", "story": "long_world_rule", "title": "What If Every Country Were as Big as Its Coastline?"}]
    assert formats.killed_like({"id": "t-1", "stories": ["long_world_rule"], "title": "x"}, killed, root)
    assert formats.killed_like({"id": "t-9", "stories": ["long_world_rule"],
                                "title": "What If Every Country Were as Big as Its Coastline Today?"}, killed, root)
    # another format, or another angle, is fine
    assert formats.killed_like({"id": "t-9", "stories": ["long_elimination"],
                                "title": "What If Every Country Were as Big as Its Coastline?"}, killed, root) is None
    assert formats.killed_like({"id": "t-9", "stories": ["long_world_rule"], "title": "Every Country Resized by Its Airports"},
                               killed, root) is None


def test_none_of_the_first_four_past_2000_pauses_long_videos_once(root: Path) -> None:
    put(root, longStop={"since": "2026-12-01"})
    es = [made(i, ROT[i % 3], 20 - i) for i in range(1, 6)]
    vids = [{"id": f"L-{i}", "publishAt": pub(19 - i), "views7d": 900 + i} for i in range(1, 6)]
    reach = [{"id": f"L-{i}", "impressions": 5000, "ctr": 0.05} for i in range(1, 6)]
    metrics(root, vids, reach)
    stop = formats.long_stop(es, root, NOW)
    assert stop["paused"] and "none of the first 4" in stop["why"]
    assert [r["video"] for r in stop["first"]] == ["L-1", "L-2", "L-3", "L-4"]
    # one notification, never twice
    assert formats.notify_long_pause(stop, root) is True
    assert formats.notify_long_pause(stop, root) is False
    notes = json.loads((root / "improvement" / "notifications" / "studio.json").read_text())["notifications"]
    assert [n["key"] for n in notes] == ["long-stop-paused"]
    # one of the four past the floor: no pause
    vids[2]["views7d"] = 2400
    metrics(root, vids, reach)
    assert formats.long_stop(es, root, NOW)["paused"] is False
    # a 7-day count still missing: no pause yet
    vids[2]["views7d"] = None
    metrics(root, vids, reach)
    assert formats.long_stop(es, root, NOW)["paused"] is False
    # the owner's override resumes them
    vids[2]["views7d"] = 300
    metrics(root, vids, reach)
    put(root, longStop={"since": "2026-12-01", "override": True})
    assert formats.long_stop(es, root, NOW)["paused"] is False


def test_long_videos_made_before_since_dont_count(root: Path) -> None:
    put(root, longStop={"since": "2026-12-25"})
    es = [made(i, ROT[i % 3], 20 - i) for i in range(1, 5)]
    metrics(root, [{"id": f"L-{i}", "publishAt": pub(19 - i), "views7d": 10} for i in range(1, 5)],
            [{"id": f"L-{i}", "impressions": 10, "ctr": 0.0} for i in range(1, 5)])
    stop = formats.long_stop(es, root, NOW)
    assert stop["paused"] is False and stop["killed"] == []


def test_long_plan_problems_name_the_rotation_the_kill_and_the_pause(root: Path, monkeypatch) -> None:
    put(root, longRotation={"formats": ROT}, longStop={"since": "2026-12-01"})
    feed = {"topics": [{"id": "t-1", "format": "long", "stories": ["long_elimination"], "title": "Five rules elimination"},
                       {"id": "t-7", "format": "long", "stories": ["long_map_history"], "title": "How Poland's borders moved"}]}
    (root / "improvement" / "longform").mkdir(parents=True, exist_ok=True)
    (root / "improvement" / "longform" / "topics.json").write_text(json.dumps(feed), encoding="utf-8")
    monkeypatch.setattr(run.history, "now", lambda: NOW)
    es = [made(1, "long_elimination", 12, "t-1", "Five rules elimination"), made(2, "long_world_rule", 4)]
    metrics(root, [{"id": "L-1", "publishAt": pub(11)}], [{"id": "L-1", "impressions": 200, "ctr": 0.01}])
    plan = {"story": "long_world_rule", "topic": {"title": "x", "feed_id": "t-2"}}
    probs = run.long_plan_problems(plan, es, root)
    assert any("long_map_history" in p for p in probs)
    plan = {"story": "long_elimination", "topic": {"title": "Five rules elimination", "feed_id": "t-1"}}
    assert any("killed by the long stop rule" in p for p in run.long_plan_problems(plan, es, root))


def test_state_shows_the_rotation_and_pauses_on_the_stop_rule(tmp_path: Path, monkeypatch) -> None:
    from generator import history
    monkeypatch.setenv("CHANNEL", "geo")
    ch = tmp_path / "channels" / "geo"
    (ch / "history").mkdir(parents=True)
    es = [made(i, ROT[(i - 1) % 3], 20 - i) for i in range(1, 5)]
    (ch / "history" / "history.json").write_text(json.dumps(es), encoding="utf-8")
    (ch / "research").mkdir()
    (ch / "research" / "formats.json").write_text(json.dumps(
        {"formats": FORMATS, "longRotation": {"formats": ROT}, "longStop": {"since": "2026-12-01"}}), encoding="utf-8")
    (tmp_path / "config").mkdir()
    (tmp_path / "config" / "settings.json").write_text(json.dumps({"ingestedAt": NOW.isoformat()}), encoding="utf-8")
    (tmp_path / "config" / "channels.json").write_text(json.dumps({"channels": {"geo": {
        "status": "active", "settings": {"longPerWeek": 3, "longUploadDays": [2, 4, 6], "longLengthMinSec": 240,
                                         "longLengthMaxSec": 360}, "backlog": 0, "backlogByFormat": {"short": 0, "long": 0}}}}),
        encoding="utf-8")
    monkeypatch.setattr(history, "now", lambda: NOW)
    (ch / "metrics").mkdir()
    (ch / "metrics" / "videos.json").write_text(json.dumps({"videos": [
        {"id": f"L-{i}", "publishAt": pub(19 - i), "views7d": 2500 if i == 2 else 100} for i in range(1, 5)]}), encoding="utf-8")
    st = run.state(tmp_path, fmt="long")
    assert st["mode"] == "video" and st["length_range_sec"] == [240, 360]
    assert [f["id"] for f in st["formats"]] == ROT
    assert [r["id"] for r in st["long_formats_due"] if r["due"]] == ["long_world_rule"]
    assert st["long_stop"]["paused"] is False
    (ch / "metrics" / "videos.json").write_text(json.dumps({"videos": [
        {"id": f"L-{i}", "publishAt": pub(19 - i), "views7d": 100} for i in range(1, 5)]}), encoding="utf-8")
    st = run.state(tmp_path, fmt="long")
    assert st["mode"] == "paused" and "long stop rule" in st["reason"] and st["long_stop"]["notified_now"] is True
    assert (ch / "notifications" / "studio.json").is_file()
    assert run.state(tmp_path, fmt="long")["long_stop"]["notified_now"] is False


def test_a_table_format_topic_without_tables_is_blocked_so_the_rotation_steps_aside(root: Path) -> None:
    """Owner, 2026-12-11: elimination topics sat 'usable' with no per-country tables, the rotation demanded them and
    Studio made nothing. A `needsTables` format's topic is blocked until research adds its tables."""
    from generator import topics
    global FORMATS
    saved = FORMATS
    FORMATS = [short("why_shaped")] + [{**long_(i), **({"needsTables": True} if i != "long_map_history" else {})} for i in ROT]
    try:
        put(root, longRotation={"formats": ROT})
        bare = {"id": "a", "stories": ["long_elimination"], "format": "long"}
        assert "tables" in (topics.missing_tables(bare, "long", root) or "")
        assert topics.blocked_reason(bare, "2026-12-11", "long", root)
        assert topics.missing_tables({**bare, "tables": [{"name": "pop", "values": {"India": 1}}]}, "long", root) is None
        assert topics.missing_tables({**bare, "tables": [{"what": "population", "url": "https://x"}]}, "long", root)
        assert topics.missing_tables({**bare, "stories": ["long_map_history"]}, "long", root) is None
        # 2026-12-14: the map's shapes link (Natural Earth, drawn in code) is not a table to fill and never blocks
        shapes = {"what": "country shapes", "url": "https://www.naturalearthdata.com/downloads/x/"}
        assert topics.missing_tables({**bare, "tables": [{"name": "pop", "values": {"India": 1}}, shapes]}, "long", root) is None
        assert topics.missing_tables({**bare, "tables": [shapes]}, "long", root)
    finally:
        FORMATS = saved


# ---- one long format, judged on Facebook, no Shorts (owner, 2026-12-28, The Why Atlas) ----

def test_the_only_long_format_is_always_due_and_may_follow_itself(root: Path) -> None:
    put(root, longRotation={"formats": ["long_map_history"]})
    es = [made(1, "long_map_history", 5), made(2, "long_map_history", 2)]
    assert [r["due"] for r in formats.long_due(es, root)] == [True]
    assert formats.only_long("long_map_history", root) and not formats.only_long("long_world_rule", root)
    assert run._told_rules("long_map_history", es, root, "long") is False
    assert run._told_rules("long_map_history", es, root, "short") is True
    put(root, longRotation={"formats": ROT})      # several formats: never twice in a row, as before
    assert run._told_rules("long_map_history", es, root, "long") is True


def test_a_long_video_facebook_watched_is_never_killed(root: Path) -> None:
    es = [made(1, "long_map_history", 12), made(2, "long_map_history", 12)]
    metrics(root, [{"id": "L-1", "publishAt": pub(12), "fbPlays": 5277}, {"id": "L-2", "publishAt": pub(12), "fbPlays": 210}],
            [{"id": i, "publishAt": pub(12), "impressions": 552, "ctr": 0.025} for i in ("L-1", "L-2")])
    put(root, longStop={"since": "2026-12-01", "minFacebookPlays": 1000})
    assert [k["video"] for k in formats.long_stop(es, root, NOW)["killed"]] == ["L-2"]
    put(root, longStop={"since": "2026-12-01"})
    assert len(formats.long_stop(es, root, NOW)["killed"]) == 2
