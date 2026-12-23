"""The failures report routes common notes to a fix, not to "other" (2026-12-05)."""
from generator.failures import _kind


def test_common_notes_get_a_fix():
    cases = [
        ("render", "note: the first figure appears at 16.2 s; one by 9 s", "first figure late"),
        ("render", "the hook runs 4.1 s; keep it to 3 s or less", "a long hook"),
        ("render", "note: 1 beats between the hook and the payoff open a new question; at least 2", "story spine"),
        ("render", "note: the turn starts at 47% of the video; between 50% and 85%", "story spine"),
        ("render", "the cover looks like v-20261201-41's: pick another frame", "the cover"),
        ("render", "note: cover: the cover's `pattern`: say in a sentence what those covers share", "the cover"),
        ("render", "the Short runs 66 s but its assigned length (arms.length) is 55-60 s: cut", "length outside"),
        ("number_check", "note: 1 questions in about 56 s of speech; at least 2 (one every 20 s)", "too few questions"),
        ("number_check", "note: the title \"The Wii Was Under Every TV\" is a statement: 13 of 20", "statement title"),
        ("number_check", "the source line 'Data: X' is too wide for the frame (900 of 800 px at 44 px): shorten", "source line too wide"),
        ("number_check", "facts[2] (60 percent, 2020-08-19) is not one of the feed topic's facts; copy them exactly", "isn't the feed's"),
        ("number_check", "beat 'pour': params.camera key at 'another' is not one of this beat's events", "camera key"),
        ("render", "note: the ending asks the viewer nothing: close on the lesson", "asks nothing"),
        ("planner", "note: topic fit: plan.topic.facets is empty; copy the feed topic's facets", "facets"),
        ("planner", "music genre 'atlas' was used by the previous video", "variety"),
        ("planner", "story 'why_shaped' was told in the last 2 videos", "variety"),
        ("planner", "style.bpm must be 70–99 for explorer", "own lists"),
        ("planner", "style.palette must be one of ember, forest, mint", "own lists"),
        ("number_check", "beat 'tip': sfx kind must be one of pop, pop-high, whoosh", "sfx kind"),
        ("number_check", "beat 'tunnels'.events.x: the word 'y' is said 1 time(s) in this beat's line, not 2", "`nth`"),
        ("render", "models: Francis turbine unit: `score` must be the reviewer's 1 to 10", "models before stills"),
        ("render", "models: Francis turbine unit: no reviewer's `score` (1 to 10) in models.json", "models before stills"),
    ]
    for agent, note, want in cases:
        got = _kind(agent, note)
        assert want in got, (note, got)


def test_existing_kinds_unchanged():
    assert "text off the frame" in _kind("render", "text 'CANADA' at 24.7 s runs outside the frame")
    assert "a digit in shown text" in _kind("number_check", "beat 'old'.say contains a typed number; use a placeholder: '1950'")
    assert "the picture doesn't show" in _kind("render", "note: the picture doesn't show what the line says")


def test_pass_line_is_not_a_failure():
    from generator.failures import PASS_LINE
    assert PASS_LINE.search("14 figures computed from inputs; 3 cross-checked against closed-form formulas")
    assert not PASS_LINE.search("text 'X' runs outside the frame")


def test_the_render_fingerprint_is_not_a_failure(tmp_path):
    import json
    from datetime import datetime, timezone
    from generator.channels import cpath
    from generator.failures import recent
    d = cpath(tmp_path, "videos") / "v-20261215-11"
    d.mkdir(parents=True)
    now = datetime(2026, 12, 15, tzinfo=timezone.utc)
    d.joinpath("run.json").write_text(json.dumps([{"agent": "render", "status": "failed", "startedAt": now.isoformat(),
                                                   "notes": ["fingerprint: e732a464ae8248c0.ee30216bd26898ee",
                                                             "the hook runs 4.8 s; keep it to 4 s or less"]}]))
    kinds = [g["kind"] for g in recent(tmp_path, now=now)]
    assert kinds and not any(k.startswith("other") for k in kinds), kinds


def test_directed_params_notes_get_a_fix() -> None:
    """2026-12-22: the two commonest "other number check" notes (10 and 5 videos in two weeks)."""
    assert "without its params" in _kind("number_check", "beat 'hook': params.component must name its file in remotion/src/videos/<id>/ (PascalCase)")
    assert "without its params" in _kind("number_check", "beat 'hook': params.place says where the line happens")
    assert "moment off the beat's events" in _kind("number_check", "beat 'money': moment at None is not one of this beat's events (name the word in `events` first)")
    assert "moment off the beat's events" in _kind("number_check", "beat 'money': moment 'x' has no `at` (keys sec, what), so it is not one of this beat's events; set `at` to one of: a")
    assert "camera key" in _kind("number_check", "beat 'pour': params.camera key at 'another' is not one of this beat's events")
