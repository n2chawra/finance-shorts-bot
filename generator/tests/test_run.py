import json
from datetime import timedelta
from pathlib import Path

import pytest

from generator import history, run
from generator.channels import cpath

from .conftest import NOW, entry, example, make_plan

pytestmark = pytest.mark.usefixtures("packless")   # the built-in values, no channel's own pack

VID = "v-20261013-01"


def put(root: Path, name: str, data: object) -> None:
    d = root / "videos" / VID
    d.mkdir(parents=True, exist_ok=True)
    (d / name).write_text(json.dumps(data), encoding="utf-8")


def script_for(plan: dict) -> dict:
    """A small Short: ₹10,000 a month for 20 years at 12%, matching make_plan's title."""
    return {"template": "short_story", "format": "short", "seed": plan["seed"], "style": plan["style"], "currency": plan.get("currency", "INR"),
            "maths": [{"name": "sip", "kind": "sip", "monthly": 10000, "rate_pct": 12, "years": 20}],
            "thumbnail": {"who": "rohan", "figure": "{sip_final}", "words": "What it becomes", "layout": "story"},
            "beats": [{"id": "hook", "scene": "bignumber", "say": "What does {sip_amount} a month become in {sip_years} years?",
                       "params": {"lines": [{"text": "{sip_final}", "style": "hero", "at": "start"}]}},
                      {"id": "outro", "scene": "end", "say": "Follow for one money idea a day.", "params": {"cta": "Start early."}}]}


@pytest.fixture(autouse=True)
def no_story_spine(monkeypatch: pytest.MonkeyPatch) -> None:
    """These tests are about running and shipping; the story spine has its own (test_story.py)."""
    from generator import story
    monkeypatch.setattr(story, "applies", lambda script: False)


@pytest.fixture(autouse=True)
def fake_render(monkeypatch: pytest.MonkeyPatch) -> None:
    """Remotion stands in: tests don't launch Chrome. A 36 s video in the script's style."""
    def story(script: dict, out: Path, preview: bool = False, stop_if=None) -> dict:
        report = {"renderer": "remotion", "template": script["template"], "seed": script["seed"], "duration_sec": 36,
                  "style": dict(script["style"]), "voice": None, "layout_problems": [], "liveliness_problems": []}
        out.mkdir(parents=True, exist_ok=True)
        (out / "render.json").write_text(json.dumps(report), encoding="utf-8")
        return report
    monkeypatch.setattr(run.remotion, "render_story", story)


def settings(root: Path, **values) -> None:
    (root / "config" / "settings.json").write_text(json.dumps(values), encoding="utf-8")


# ---------------- history ----------------

def test_history_append_validates_and_rejects_duplicates(root: Path) -> None:
    history.append(entry(1), root)
    assert [e["id"] for e in history.load(root)] == ["v-test-01"]
    with pytest.raises(ValueError, match="already has"):
        history.append(entry(1), root)
    with pytest.raises(ValueError, match="missing"):
        history.append({"id": "x"}, root)


def test_next_id_skips_used_ids(root: Path) -> None:
    assert history.next_id([], NOW, root) == "v-20261013-01"
    (root / "videos" / "v-20261013-01").mkdir()
    assert history.next_id([{"id": "v-20261013-02"}], NOW, root) == "v-20261013-03"


def test_ready_count_adds_videos_shipped_since_last_ingest() -> None:
    entries = [entry(1, days_ago=3), entry(2, days_ago=1)]
    assert history.ready_count(entries, {"backlog": 0, "ingestedAt": None}) == 2
    assert history.ready_count(entries, {"backlog": 10, "ingestedAt": entry(9, days_ago=2)["created_at"]}) == 11


def test_ready_count_compares_timestamps_across_utc_offsets() -> None:
    # 20:00 IST is 14:30 UTC: later than an ingest at 14:00 UTC, though the string sorts earlier
    shipped = {"created_at": "2026-10-14T20:00:00+05:30"}
    assert history.ready_count([shipped], {"backlog": 0, "ingestedAt": "2026-10-14T14:00:00+00:00"}) == 1
    assert history.ready_count([shipped], {"backlog": 0, "ingestedAt": "2026-10-14T15:00:00+00:00"}) == 0


# ---------------- state: what a run does ----------------

def test_state_makes_a_video_when_backlog_has_room(root: Path) -> None:
    s = run.state(root)
    assert s["mode"] == "video" and s["backlog"] == 0
    assert set(s["allowed_templates"]) == set(s["templates"])
    assert s["template_window"] == 0 and s["allowed_templates"] == ["short_story"]


def test_generation_pause_stops_everything(root: Path) -> None:
    settings(root, generationPaused=True)
    assert run.state(root)["mode"] == "paused"


def test_full_backlog_idles_video_runs(root: Path) -> None:
    settings(root, backlog=30)
    s = run.state(root)
    assert s["mode"] == "idle" and "cap" in s["reason"]


def test_template_cap_stops_new_templates(root: Path) -> None:
    settings(root, backlog=30, templateWork={"maxTemplates": 2})
    s = run.state(root)["template_work"]
    assert s["may_add_template"] is False and s["templates"] == 2


@pytest.fixture
def today(monkeypatch: pytest.MonkeyPatch) -> None:
    """Freeze the clock at NOW, so entries made with small days_ago count as today (IST)."""
    monkeypatch.setattr(history, "now", lambda: NOW)


def test_video_runs_stop_at_the_daily_target(root: Path, today: None) -> None:
    # 3 a day (back from 2 after the 48-hour test, 2026-11-02)
    history.append(entry(0, days_ago=0.1), root)
    history.append(entry(1, days_ago=0.08), root)
    s = run.state(root)
    assert s["mode"] == "video" and s["videos_today"] == 2 and s["daily_target"] == 3
    history.append(entry(2, days_ago=0.05), root)
    s = run.state(root)
    assert s["mode"] == "idle" and "3 videos are made" in s["reason"]   # template work is the improver's


def test_every_run_makes_its_full_number_whatever_the_day_has(root: Path, today: None) -> None:
    # owner, 2026-12-26: a run never says "today's count is done"
    for i in range(3):
        history.append(entry(i, days_ago=0.1), root)
    start = (NOW - timedelta(days=0.05)).isoformat()
    s = run.state(root, since=start)
    assert s["mode"] == "video" and s["videos_this_run"] == 0 and s["to_make"] == 3 and "videos_today" not in s
    history.append(entry(3, days_ago=0.02), root)
    assert run.state(root, since=start)["to_make"] == 2
    for i in (4, 5):
        history.append(entry(i, days_ago=0.01), root)
    s = run.state(root, since=start)
    assert s["mode"] == "idle" and "this run has made 3 of its 3" in s["reason"]
    settings(root, generationPaused=True)
    assert run.state(root, since=start)["mode"] == "paused"


def test_a_runs_start_is_kept_until_the_next_run(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(run.tempfile, "gettempdir", lambda: str(tmp_path))
    at = lambda h: monkeypatch.setattr(history, "now", lambda: NOW + timedelta(hours=h))  # noqa: E731
    at(0)
    first = run.run_started("a")
    at(12)
    assert run.run_started("a") == first and run.run_started("b") != first
    at(24)
    assert run.run_started("a") != first


def test_state_lists_experiment_instructions_for_the_next_video(root: Path) -> None:
    (root / "config" / "experiments.json").write_text(json.dumps({"experiments": [
        {"id": "x", "area": "hook", "status": "running", "share": 1.0, "prompt": {"on": "Open with the number."}},
        {"id": "done", "status": "kept", "prompt": {"on": "ignored"}}]}), encoding="utf-8")
    notes = run.state(root)["experiments"]
    assert [n["id"] for n in notes] == ["x"] and notes[0]["variant"] == "on" and notes[0]["instruction"] == "Open with the number."


def test_videos_from_yesterday_do_not_count_toward_today(root: Path, today: None) -> None:
    for i in range(5):
        history.append(entry(i, days_ago=1), root)
    assert run.state(root)["videos_today"] == 0 and run.state(root)["mode"] == "video"


def test_daily_target_is_a_setting(root: Path, today: None) -> None:
    settings(root, dailyVideoTarget=1, uploadTimes=["19:07"], templateWork={"everyNthRun": 0})
    history.append(entry(1, days_ago=0.1), root)
    assert run.state(root)["mode"] == "idle"                 # no template work outside a full backlog


def test_runs_keep_a_full_day_of_slots_ready(root: Path, today: None) -> None:
    # 12 Nov 2026: the target was 2 while 3 slots ran; the spare run went idle and 19:07 had no Short
    settings(root, dailyVideoTarget=2, uploadTimes=["07:07", "12:37", "19:07"])
    history.append(entry(0, days_ago=0.1), root)
    history.append(entry(1, days_ago=0.08), root)
    s = run.state(root)
    assert s["mode"] == "video" and "2 Shorts are ready for 3 daily slots" in s["reason"]
    history.append(entry(2, days_ago=0.05), root)
    assert run.state(root)["mode"] == "idle"
    # one Short every other day needs fewer ready
    settings(root, dailyVideoTarget=1, uploadTimes=["07:07", "12:37", "19:07"], shortEveryDays=3)
    assert run.state(root)["mode"] == "idle"


def test_no_template_runs_once_templates_are_at_the_limit(root: Path, today: None) -> None:
    settings(root, templateWork={"everyNthRun": 3, "maxTemplates": 4})
    for i in range(3):
        history.append(entry(i, days_ago=0.1), root)
    assert run.state(root)["mode"] == "idle"


def test_disabled_template_is_not_offered(root: Path) -> None:
    settings(root, templates={"quiz_countdown": {"enabled": False}})
    assert "quiz_countdown" not in run.state(root)["allowed_templates"]


# ---------------- steps ----------------

def test_full_run_ships_manifest_and_history(root: Path) -> None:
    settings(root, lengthMinSec=30, lengthMaxSec=45)   # the sample script runs 36 s
    plan = make_plan()
    put(root, "plan.json", plan)
    put(root, "script.json", script_for(plan))
    assert run.check_plan(VID, root) == []
    assert run.run_number_check(VID, root) == []
    run.record(VID, "fact_review", True, ["Claims OK."], root)
    assert run.render(VID, preview=True, root=root) == []
    run.record(VID, "qa_review", True, ["No overlaps."], root)

    with pytest.raises(ValueError, match="video.mp4 is missing"):
        run.ship(VID, root=root)
    (root / "videos" / VID / "video.mp4").write_bytes(b"stand-in for the encoded video")
    manifest = run.ship(VID, root=root)

    assert manifest["status"] == "qa_passed"
    assert [c["checker"] for c in manifest["checks"]] == ["number_check", "fact_review", "qa_review"]
    assert all(c["passed"] for c in manifest["checks"])
    assert [s["agent"] for s in manifest["agentRuns"]] == ["planner", "number_check", "fact_review", "render", "qa_review", "ship"]
    assert manifest["release"] == {"tag": f"video-{VID}", "asset": "video.mp4", "uploaded": False}
    assert manifest["style"] == {**plan["style"], "voice": None} and manifest["durationSec"] == 36
    assert set(manifest["heard"]) == {"hookVoice", "narratorShare"}
    assert json.loads((root / "videos" / VID / "manifest.json").read_text(encoding="utf-8"))["id"] == VID
    assert [e["id"] for e in history.load(root)] == [VID]
    with pytest.raises(ValueError, match="already shipped"):
        run.ship(VID, root=root)
    assert run.state(root)["backlog"] == 1


def test_ship_refuses_when_a_check_failed_or_is_missing(root: Path) -> None:
    plan = make_plan()
    put(root, "plan.json", plan)
    put(root, "script.json", script_for(plan))
    run.run_number_check(VID, root)
    run.record(VID, "fact_review", False, ["Tax claim is wrong."], root)
    run.render(VID, preview=True, root=root)
    (root / "videos" / VID / "video.mp4").write_bytes(b"x")
    with pytest.raises(ValueError, match="fact_review has not passed; qa_review has not passed"):
        run.ship(VID, root=root)
    assert history.load(root) == []
    run.record(VID, "fact_review", True, ["Fixed."], root)      # a later pass replaces the earlier failure
    run.record(VID, "qa_review", True, ["OK."], root)
    assert run.ship(VID, root=root)["status"] == "qa_passed"


def test_check_plan_reports_variety_problems(root: Path) -> None:
    history.append(entry(1, "quiz_countdown", "sip"), root)
    put(root, "plan.json", make_plan(hashtags=["#SIP"]))
    problems = run.check_plan(VID, root)
    assert any("category 'sip'" in p for p in problems)
    assert any("#Shorts" in p for p in problems)


def test_number_check_failure_is_logged(root: Path) -> None:
    plan = make_plan(title="Quiz: how a SIP makes you ₹9 Cr richer")
    put(root, "plan.json", plan)
    put(root, "script.json", script_for(plan))
    problems = run.run_number_check(VID, root)
    assert any("'₹9 Cr'" in p for p in problems)
    log = json.loads((root / "videos" / VID / "run.json").read_text(encoding="utf-8"))
    assert log[-1]["agent"] == "number_check" and log[-1]["status"] == "failed"


def test_a_long_short_beat_with_no_event_warns_but_passes(root: Path, capsys: pytest.CaptureFixture[str]) -> None:
    plan = make_plan()
    script = script_for(plan)
    script["beats"][0]["say"] = ("What does {sip_amount} a month become if you leave it alone, never touch it, "
                                 "never stop it, and simply let the years do the heavy lifting for you?")
    put(root, "plan.json", plan)
    put(root, "script.json", script)
    assert run.run_number_check(VID, root) == []
    assert "WARN: beat 'hook'" in capsys.readouterr().out
    log = json.loads((root / "videos" / VID / "run.json").read_text(encoding="utf-8"))
    assert log[-1]["status"] != "failed" and any(n.startswith("warning: beat 'hook'") for n in log[-1]["notes"])


def test_render_rejects_length_outside_settings(root: Path) -> None:
    settings(root, lengthMinSec=50, lengthMaxSec=60)
    plan = make_plan()
    put(root, "plan.json", plan)
    put(root, "script.json", script_for(plan))
    assert any("length 36 s is outside 50–60 s" in p for p in run.render(VID, preview=True, root=root))


def test_long_story_renders_with_remotion_and_fails_a_frozen_picture(root: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    seen = {}

    def fake_story(script: dict, out: Path, preview: bool = False, stop_if=None) -> dict:
        seen["template"] = script["template"]
        return {"renderer": "remotion", "duration_sec": 360, "layout_problems": [], "style": {"palette": "night", "genre": "lofi"},
                "voice": {"name": "am_michael", "lines": [{"scene": "a", "fill": 0.8, "window": 5, "seconds": 4}]},
                "audio": {"peak_db": -1.0, "mean_db": -17.0},
                "liveliness_problems": ["12 s with nothing moving (limit 4 s)"]}

    monkeypatch.setattr(run.remotion, "render_story", fake_story)
    plan = make_plan(template="long_story")
    put(root, "plan.json", plan)
    put(root, "script.json", {"template": "long_story", "format": "long", "seed": 1, "beats": []})
    assert run.render(VID, root=root)[0].startswith("full render refused: QA has not passed")   # stills and QA first
    problems = run.render(VID, root=root, force=True)
    assert seen["template"] == "long_story"
    assert problems == ["liveliness: 12 s with nothing moving (limit 4 s)"]


def test_fail_writes_manifest_but_not_history(root: Path) -> None:
    put(root, "plan.json", make_plan())
    m = run.fail(VID, "Fact review rejected it twice.", root)
    assert m["status"] == "failed" and m["failReason"].startswith("Fact review")
    assert history.load(root) == []

def test_release_uploads_and_marks_manifest(root: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    plan = make_plan()
    put(root, "plan.json", plan)
    put(root, "script.json", script_for(plan))
    run.run_number_check(VID, root)
    run.record(VID, "fact_review", True, ["OK."], root)
    run.render(VID, preview=True, root=root)
    run.record(VID, "qa_review", True, ["OK."], root)
    (root / "videos" / VID / "video.mp4").write_bytes(b"x")
    run.ship(VID, root=root)

    calls: list[list[str]] = []
    monkeypatch.setattr(run, "gh_exe", lambda: "gh")
    monkeypatch.setattr(run.subprocess, "run", lambda cmd, **kw: calls.append(cmd))
    m = run.upload_release(VID, root)
    assert calls[0][:4] == ["gh", "release", "create", f"video-{VID}"] and calls[0][4].endswith(".mp4") and "video.mp4" not in calls[0][4]   # named after its title (2026-10-31)
    assert m["release"]["uploaded"] is True and "uploadedAt" in m["release"]
    assert json.loads((root / "videos" / VID / "manifest.json").read_text(encoding="utf-8"))["release"]["uploaded"] is True
    with pytest.raises(ValueError, match="already uploaded"):
        run.upload_release(VID, root)


def test_failed_video_is_never_released(root: Path) -> None:
    put(root, "plan.json", make_plan())
    run.fail(VID, "QA rejected it.", root)
    with pytest.raises(ValueError, match="only qa_passed videos are released"):
        run.upload_release(VID, root)

def test_media_branch_is_head_plus_the_video(root: Path, tmp_path_factory: pytest.TempPathFactory, monkeypatch: pytest.MonkeyPatch) -> None:
    import subprocess
    for k, v in {"GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@example.com", "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@example.com"}.items():
        monkeypatch.setenv(k, v)

    def git(*args: str, cwd: Path = root) -> str:
        return subprocess.run(["git", *args], cwd=cwd, check=True, capture_output=True).stdout.decode().strip()

    remote = tmp_path_factory.mktemp("remote")
    git("init", "-q", "--bare", str(remote))
    git("init", "-q", "-b", "main")
    git("remote", "add", "origin", str(remote))
    (root / ".gitignore").write_text("*.mp4\n", encoding="utf-8")
    (root / "workflow.yml").write_text("on: push\n", encoding="utf-8")
    git("add", ".gitignore", "workflow.yml")
    git("commit", "-q", "-m", "base")
    git("push", "-q", "origin", "main")
    d = root / "videos" / VID
    d.mkdir(parents=True)
    (d / "video.mp4").write_bytes(b"fake video bytes")

    assert run.push_media_branch(VID, root) == f"media/{VID}"
    assert sorted(git("ls-tree", "--name-only", f"media/{VID}", cwd=remote).split()) == [".gitignore", "video.mp4", "workflow.yml"]
    assert subprocess.run(["git", "show", f"media/{VID}:video.mp4"], cwd=remote, check=True, capture_output=True).stdout == b"fake video bytes"
    assert git("rev-parse", f"media/{VID}^", cwd=remote) == git("rev-parse", "HEAD")      # built on HEAD
    assert git("status", "--porcelain", "--untracked-files=no") == ""                     # index and tree untouched
    assert git("rev-parse", "--abbrev-ref", "HEAD") == "main"

def test_a_video_over_the_push_limit_goes_in_parts_that_join_back(root: Path, tmp_path_factory: pytest.TempPathFactory,
                                                                  monkeypatch: pytest.MonkeyPatch) -> None:
    """GitHub refuses a file over 100 MB; a long video (244 MB on 2026-10-21) is pushed in parts."""
    import subprocess
    for k, v in {"GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@example.com", "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@example.com"}.items():
        monkeypatch.setenv(k, v)
    monkeypatch.setattr(run, "MEDIA_PART_BYTES", 10)

    def git(*args: str, cwd: Path = root) -> str:
        return subprocess.run(["git", *args], cwd=cwd, check=True, capture_output=True).stdout.decode().strip()

    remote = tmp_path_factory.mktemp("remote")
    git("init", "-q", "--bare", str(remote))
    git("init", "-q", "-b", "main")
    git("remote", "add", "origin", str(remote))
    (root / "workflow.yml").write_text("on: push\n", encoding="utf-8")
    git("add", "workflow.yml")
    git("commit", "-q", "-m", "base")
    git("push", "-q", "origin", "main")
    d = root / "videos" / VID
    d.mkdir(parents=True)
    video = bytes(range(256)) * 3 + b"tail"          # 772 bytes -> 78 parts of at most 10
    (d / "video.mp4").write_bytes(video)

    run.push_media_branch(VID, root)
    names = sorted(n for n in git("ls-tree", "--name-only", f"media/{VID}", cwd=remote).split() if n.startswith("video"))
    assert "video.mp4" not in names and len(names) == 78 and names[0] == "video.mp4.part-000"
    joined = b"".join(subprocess.run(["git", "show", f"media/{VID}:{n}"], cwd=remote, check=True, capture_output=True).stdout for n in names)
    assert joined == video


def test_media_branch_needs_the_video(root: Path) -> None:
    with pytest.raises(ValueError, match="video.mp4 is missing"):
        run.push_media_branch(VID, root)


def test_a_trending_topic_earns_one_extra_video(root: Path, today: None) -> None:
    for i in range(3):          # the day's target (3)
        history.append(entry(i, days_ago=0.1), root)
    assert run.state(root)["mode"] == "idle"
    (root / "improvement" / "research").mkdir(parents=True)
    (root / "improvement" / "research" / "topics.json").write_text(json.dumps({"topics": [
        {"id": "hot", "title": "Gold at a record", "category": "gold", "kind": "trend", "priority": "trending",
         "templates": ["any"], "found": "2026-10-13", "expires": "2026-10-15", "status": "new"}]}), encoding="utf-8")
    s = run.state(root)
    assert s["mode"] == "video" and "trending topic is waiting" in s["reason"]
    assert s["topic_feed"]["urgent"] == "hot" and s["topic_feed"]["required"] is None
    history.append(entry(3, days_ago=0.05), root)
    assert run.state(root)["mode"] == "idle"                     # only one extra a day


def test_each_format_has_its_story_template(root: Path) -> None:
    settings_ = run.load_settings(root)
    assert run.enabled_templates(settings_, "short", root) == ["short_story"]
    assert run.enabled_templates(settings_, "long", root) == ["long_story"]
    assert run.plan_format({"template": "short_story"}) == "short" and run.plan_format({"template": "long_story"}) == "long"


def test_narrators_rotate_per_video(root: Path) -> None:
    """Four videos in a row get four different narrators, least recently used first."""
    voices = []
    for i in range(4):
        voices.append(run.next_narrator([entry(n, voice=v) for n, v in enumerate(voices)]))
    assert sorted(voices) == sorted(run.NARRATOR_VOICES)
    assert run.next_narrator([entry(n, voice=v) for n, v in enumerate(voices)]) == voices[0]


def test_narrator_never_shares_a_speaking_cast_members_voice(root: Path) -> None:
    """A script where Sharma speaks never gets his voice (am_fenrir) as narrator, even when it is due."""
    others = [v for v in run.NARRATOR_VOICES if v != "am_fenrir"]
    entries = [entry(n, voice=v) for n, v in enumerate(others)]            # am_fenrir used longest ago
    assert run.next_narrator(entries) == "am_fenrir"
    script = {"beats": [{"id": "a", "speaker": "sharma"}, {"id": "b", "speaker": "narrator"}]}
    assert run.cast_voices(script) == {"am_fenrir"}
    assert run.next_narrator(entries, run.cast_voices(script)) == others[0]
    history.append({**entry(1, voice="am_michael"), "format": "short"}, root)
    plan = make_plan()
    put(root, "plan.json", plan)
    put(root, "script.json", {**script_for(plan), "narrator": "am_fenrir"})
    saved = json.loads((root / "videos" / VID / "script.json").read_text(encoding="utf-8"))
    saved["beats"][0]["speaker"] = "sharma"
    put(root, "script.json", saved)
    run.render(VID, preview=True, root=root)
    narrator = json.loads((root / "videos" / VID / "script.json").read_text(encoding="utf-8"))["narrator"]
    # every Short has the channel's one narrator since 2026-11-11; no cast member uses that voice
    assert narrator == run.SHORTS_NARRATOR and narrator not in run.CAST_VOICES.values()


def test_render_gives_every_short_the_one_narrator_and_keeps_it(root: Path) -> None:
    history.append({**entry(1, voice="am_michael"), "format": "short"}, root)
    plan = make_plan()
    put(root, "plan.json", plan)
    put(root, "script.json", {**script_for(plan), "narrator": "af_bella"})
    run.render(VID, preview=True, root=root)
    saved = json.loads((root / "videos" / VID / "script.json").read_text(encoding="utf-8"))
    # every Short gets the channel's one narrator (2026-11-11), whatever the script named
    assert saved["narrator"] == run.SHORTS_NARRATOR and "experiments" not in saved
    run.render(VID, preview=True, root=root)
    assert json.loads((root / "videos" / VID / "script.json").read_text(encoding="utf-8"))["narrator"] == saved["narrator"]


def test_a_short_without_a_designed_cover_fails_the_render(root: Path) -> None:
    plan = make_plan()
    put(root, "plan.json", plan)
    script = script_for(plan)
    del script["thumbnail"]
    put(root, "script.json", script)
    assert any("needs a `thumbnail`" in p for p in run.render(VID, preview=True, root=root))


def test_heard_names_the_hook_voice_and_the_narrator_share() -> None:
    script = {"beats": [{"speaker": "sharma", "say": "Rich people never let cash sleep, ever."},
                        {"speaker": "narrator", "say": "Here is why."}, {"speaker": "rohan", "say": ""},
                        {"say": "Same money, more years."}]}
    assert run.heard(script, "am_michael") == {"hookVoice": "am_fenrir", "narratorShare": 50}
    assert run.heard({"beats": [{"say": "One line."}]}, "af_heart") == {"hookVoice": "af_heart", "narratorShare": 100}
    assert run.heard({"beats": []}, "af_heart") == {}


def test_loudness_warnings() -> None:
    """Loudness is a warning, never a failure (adopted 2026-11-03)."""
    from generator.run import loudness_warnings
    assert loudness_warnings({"lufs": -14.2, "music_under_voice_db": 21.0}, "short") == []
    assert loudness_warnings(None, "short") == []
    w = loudness_warnings({"lufs": -18.5, "music_under_voice_db": 12.4}, "short")
    assert len(w) == 2 and "LUFS" in w[0] and "12.4 dB" in w[1]
    assert loudness_warnings({"music_under_voice_db": 12.4}, "long") == []


def test_failure_kinds_name_board_and_event_gaps() -> None:
    """The 2026-11-03 Shorts' most common unnamed notes get their own kind and advice."""
    from generator.failures import _kind
    assert "6.5 s" in _kind("number_check", "board beat 'y1994' speaks for about 7 s; at most 6.5: one sentence")
    assert "every 3 s" in _kind("render", "warning: beat 'turn' runs 11.2 s with 3.2 s and no event: add an event")
    assert "every 3 s" in _kind("number_check", "warning: beat 'promise' runs 9.0 s with 3.0 s and no event")


def test_number_check_requires_the_plans_arms_in_the_script(root: Path) -> None:
    # the style and length checks (generator/story.py) read script.arms: a script without them skipped both
    arms = {"length": "20-27", "topic": "big_money", "hook": "question", "title": "figure_or_name", "style": "shot", "category": "22"}
    plan = {**make_plan(), "arms": arms}
    put(root, "plan.json", plan)
    put(root, "script.json", script_for(plan))
    assert any("script.arms must be the plan's arms" in p for p in run.run_number_check(VID, root))
    put(root, "script.json", {**script_for(plan), "arms": {**arms, "style": "board"}})
    assert any("script.arms must be the plan's arms" in p for p in run.run_number_check(VID, root))
    put(root, "script.json", {**script_for(plan), "arms": dict(arms)})
    assert not any("script.arms" in p for p in run.run_number_check(VID, root))


def test_a_long_video_over_the_maximum_fails_the_gate_with_words_to_cut() -> None:
    # L-20261104-01 shipped at 421 s (Scout, 2026-11-09); the settings now say 300-400 s
    settings = {"lengthMinSec": 20, "lengthMaxSec": 35, "longLengthMinSec": 300, "longLengthMaxSec": 400}
    problems = run.gate_problems({"duration_sec": 421}, settings, "long")
    assert any("length 421 s is outside 300–400 s" in p and "cut about 63 spoken words" in p for p in problems)
    assert not any("length" in p for p in run.gate_problems({"duration_sec": 380}, settings, "long"))
    assert any("add about" in p for p in run.gate_problems({"duration_sec": 18}, settings, "short"))


# ---------------- the licence gate (business documentaries, 2026-11-19) ----------------

def _with_media(plan: dict) -> dict:
    s = script_for(plan)
    s["beats"][0]["params"]["src"] = f"media/{run.channels.current()}/pexels-video-42.mp4"   # a staged file a doc layer names
    return s


def test_render_fails_on_an_unlogged_asset_before_drawing(root: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from generator.media import library
    seen: dict = {}
    monkeypatch.setattr(library, "check", lambda slug, script, vid=None, root=None, files=True:
                        seen.setdefault("check", (slug, vid)) and ["media:pexels-video-42 is not in channels/x/media/licences.json"])
    monkeypatch.setattr(library, "stage", lambda *a, **k: pytest.fail("never staged when the check fails"))
    monkeypatch.setattr(run.remotion, "render_story", lambda *a, **k: pytest.fail("never drawn when the check fails"))
    plan = make_plan()
    put(root, "plan.json", plan)
    put(root, "script.json", _with_media(plan))
    problems = run.render(VID, preview=True, root=root)
    assert problems == ["licence: media:pexels-video-42 is not in channels/x/media/licences.json"]
    assert seen["check"] == (run.channels.current(), VID)
    steps = json.loads((root / "videos" / VID / "run.json").read_text(encoding="utf-8"))
    assert steps[-1]["agent"] == "render" and steps[-1]["status"] != "ok"


def test_render_stages_logged_media_and_ship_credits_it(root: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from generator.media import library
    staged: list = []
    monkeypatch.setattr(library, "check", lambda *a, **k: [])
    monkeypatch.setattr(library, "stage", lambda slug, script, vid=None, root=None: staged.append((slug, vid)) or [])
    monkeypatch.setattr(library, "credit_lines", lambda *a, **k: ["Trading floor by Jane Doe (Pexels License)"])
    plan = make_plan()
    put(root, "plan.json", plan)
    put(root, "script.json", _with_media(plan))
    run.run_number_check(VID, root)
    run.record(VID, "fact_review", True, ["OK."], root)
    assert not any(p.startswith("licence") for p in run.render(VID, preview=True, root=root))
    assert staged == [(run.channels.current(), VID)]
    run.record(VID, "qa_review", True, ["OK."], root)
    (root / "videos" / VID / "video.mp4").write_bytes(b"x")
    m = run.ship(VID, root=root)
    assert m["description"].endswith("Trading floor by Jane Doe (Pexels License)")


def test_a_script_without_media_never_touches_the_licence_log(root: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from generator.media import library
    monkeypatch.setattr(library, "check", lambda *a, **k: pytest.fail("no media, no check"))
    monkeypatch.setattr(library, "stage", lambda *a, **k: pytest.fail("no media, nothing staged"))
    plan = make_plan()
    script = script_for(plan)
    assert run.media_problems(script, VID, root) == [] and run.media_credits("Story.", script, VID, root) == "Story."


def test_a_doc_channel_tells_every_beat_as_a_doc_beat(root: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    script = {"beats": [{"id": "a", "scene": "doc"}, {"id": "b", "scene": "directed"}, {"id": "end", "scene": "end"}]}
    assert run.engine_problems(script, root) == []                      # every other channel: unchanged
    monkeypatch.setattr(run.pack, "load", lambda *a, **k: {"look": {"engine": "doc"}})
    bad = run.engine_problems(script, root)
    assert len(bad) == 1 and "not b " in bad[0] + " "
    assert run.engine_problems({"beats": [{"id": "a", "scene": "doc"}, {"id": "end", "scene": "end"}]}, root) == []


def test_a_channel_prompt_is_appended_to_the_shared_one(tmp_path: Path) -> None:
    from generator import channels
    (tmp_path / "generator" / "prompts").mkdir(parents=True)
    (tmp_path / "generator" / "prompts" / "director.md").write_text("# Director\nshared\n", encoding="utf-8")
    (tmp_path / "channels" / "docs" / "prompts").mkdir(parents=True)
    (tmp_path / "channels" / "docs" / "prompts" / "director.md").write_text("# Doc director\nown\n", encoding="utf-8")
    (tmp_path / "channels" / "other").mkdir(parents=True)
    both = channels.prompt("director", "docs", tmp_path)
    assert both.index("shared") < both.index("own") and "channels/docs/prompts/director.md" in both
    assert channels.prompt("director", "other", tmp_path) == "# Director\nshared\n"
    with pytest.raises(ValueError):
        channels.prompt("../secrets", "docs", tmp_path)


def test_a_channel_with_a_voice_pool_rotates_its_shorts_narrator(root: Path) -> None:
    """Geography owner, 2026-11-20: "Use more voice type so that I can know which sound better": a channel's
    cycle/voices.json lists voices its Shorts rotate through, the one used longest ago first."""
    pool = ["am_puck", "am_michael", "af_heart"]
    f = cpath(root, "improvement/cycle/voices.json")
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(json.dumps({"shortsNarrators": pool + ["ef_dora", "nobody"]}), encoding="utf-8")
    assert run.shorts_narrators({}, root) == pool          # only Kokoro voices in the channel's language
    history.append({**entry(1, voice="am_puck"), "format": "short"}, root)
    plan = make_plan()
    put(root, "plan.json", plan)
    put(root, "script.json", {**script_for(plan), "narrator": "af_bella"})
    run.render(VID, preview=True, root=root)
    saved = json.loads((root / "videos" / VID / "script.json").read_text(encoding="utf-8"))
    assert saved["narrator"] == "am_michael"               # never used, first in the pool
    run.render(VID, preview=True, root=root)                # a re-render keeps its voice
    assert json.loads((root / "videos" / VID / "script.json").read_text(encoding="utf-8"))["narrator"] == "am_michael"
    f.unlink()
    assert run.shorts_narrators({}, root) == []


def test_a_new_short_does_not_keep_a_pool_narrator_it_arrived_with(root: Path) -> None:
    """Geography, 21-30 Nov: every new script came in with the channel's bm_george, which is in the pool, so the
    rotation never moved. The script's narrator is kept only once the video was voiced with it."""
    pool = ["am_puck", "am_michael", "af_heart"]
    f = cpath(root, "improvement/cycle/voices.json")
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(json.dumps({"shortsNarrators": pool}), encoding="utf-8")
    history.append({**entry(1, voice="am_puck"), "format": "short"}, root)
    plan = make_plan()
    put(root, "plan.json", plan)
    put(root, "script.json", {**script_for(plan), "narrator": "am_puck"})
    run.render(VID, preview=True, root=root)
    saved = json.loads((root / "videos" / VID / "script.json").read_text(encoding="utf-8"))
    assert saved["narrator"] == "am_michael"               # rotated, not the copied am_puck
    # a video already voiced with a pool voice keeps it (the full render after the stills, a re-render)
    put(root, "script.json", {**saved, "narrator": "af_heart"})
    tl_file = root / "videos" / VID / "timeline.json"
    tl = json.loads(tl_file.read_text(encoding="utf-8")) if tl_file.exists() else {"beats": []}
    put(root, "timeline.json", {**tl, "voices": {**(tl.get("voices") or {}), "narrator": "af_heart"}})
    run.render(VID, preview=True, root=root)
    assert json.loads((root / "videos" / VID / "script.json").read_text(encoding="utf-8"))["narrator"] == "af_heart"
    f.unlink()


def test_shared_code_left_behind_lists_uncommitted_shared_code(tmp_path):
    """Ship refuses while shared code is uncommitted; a video's own folder doesn't count (owner, 2026-12-24)."""
    import subprocess
    from generator import run as R
    assert R.shared_code_left_behind(tmp_path) == []          # not a git checkout
    subprocess.run(["git", "init", "-q"], cwd=tmp_path, check=True)
    (tmp_path / "renderer" / "models").mkdir(parents=True)
    (tmp_path / "renderer" / "models" / "maths.py").write_text("x = 1\n")
    (tmp_path / "remotion" / "src" / "videos" / "L-1").mkdir(parents=True)
    (tmp_path / "remotion" / "src" / "videos" / "L-1" / "Beat.tsx").write_text("export {}\n")
    assert R.shared_code_left_behind(tmp_path) == ["renderer/models/maths.py"]


def test_no_shorts_a_day_pauses_shorts_even_with_empty_slots(root):
    settings(root, dailyVideoTarget=0, uploadTimes=["00:37", "20:37"], longPerWeek=3)
    assert run.state(root)["mode"] == "paused" and run.state(root)["to_make"] == 0
    assert run.state(root, since="2026-12-28T00:00:00+00:00")["mode"] == "paused"
    assert run.state(root, fmt="long")["mode"] == "video"      # long videos go on
