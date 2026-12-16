"""The animator step (2026-12-11): a fresh agent reads each beat's frame strip and motion measures and reworks the
weakest beats before QA. Its report is checked, QA waits for it on new Shorts, ship records its scores, and the
measures read what the eye sees on synthetic frames."""
import json
from pathlib import Path

import numpy as np
import pytest

from generator import animation, run
from renderer import strips as st

from .conftest import make_plan
from .test_run import fake_render, no_story_spine, script_for, settings  # noqa: F401  (autouse fixtures)

pytestmark = pytest.mark.usefixtures("packless")

NEW = "v-20261211-05"
OLD = "v-20261210-05"


def put(root: Path, vid: str, name: str, data: object) -> Path:
    d = root / "videos" / vid
    d.mkdir(parents=True, exist_ok=True)
    (d / name).write_text(json.dumps(data), encoding="utf-8")
    return d


def report(**over) -> dict:
    return {"beats": [{"id": "hook", "score": 8, "problems": [], "changed": ""},
                      {"id": "outro", "score": 5, "problems": ["the end card sits still"], "changed": "added a slow push on 'early'"}],
            "rounds": 1, "summary": "Outro was static; added a push.", **over}


def short(root: Path, vid: str) -> Path:
    plan = make_plan()
    put(root, vid, "plan.json", plan)
    return put(root, vid, "script.json", script_for(plan))


def with_strips(d: Path) -> None:
    (d / "strips").mkdir(exist_ok=True)
    for b in ("hook", "outro"):
        (d / "strips" / f"{b}.png").write_bytes(b"png")
    (d / "strips" / "metrics.json").write_text("{}")


# ---------------- the report ----------------

def test_a_valid_report_passes_and_its_manifest_entry_sums_it(root: Path) -> None:
    d = short(root, NEW)
    (d / "animation.json").write_text(json.dumps(report()))
    assert animation.problems(NEW, root) == []
    assert animation.manifest_entry(report()) == {"score": 6.5, "min": 5, "beats": 2, "reworked": 1,
                                                    "rounds": 1}


def test_every_beat_must_be_scored_once_with_the_right_types(root: Path) -> None:
    d = short(root, NEW)
    bad = report(rounds="one", summary="")
    bad["beats"] = [{"id": "hook", "score": 11, "problems": "none", "changed": None},
                    {"id": "hook", "score": True, "problems": [], "changed": ""},
                    {"id": "b9", "score": 3, "problems": [], "changed": ""}]
    (d / "animation.json").write_text(json.dumps(bad))
    out = " | ".join(animation.problems(NEW, root))
    for want in ("hook: `score`", "hook: `problems`", "hook: `changed`", "hook: listed twice", "b9: not a beat",
                 "missing from animation.json: outro", "`rounds`", "`summary`"):
        assert want in out, want
    (d / "animation.json").write_text("{not json")
    assert "not valid JSON" in animation.problems(NEW, root)[0]
    (d / "animation.json").unlink()
    assert "no animation.json" in animation.problems(NEW, root)[0]


# ---------------- the gate ----------------

def stills(root: Path, vid: str) -> None:
    run.log_step(vid, "render", True, [f"{run.FP_NOTE}{run.fingerprint(vid, root)}"], root)


def test_qa_waits_for_the_animator_on_a_new_short(root: Path) -> None:
    d = short(root, NEW)
    run.log_step(NEW, "planner", True, [], root)
    stills(root, NEW)
    with pytest.raises(ValueError, match="the animator must pass before QA"):
        run.record(NEW, "qa_review", True, ["ok"], root)
    run.record(NEW, "qa_review", False, ["cut-off text"], root)          # a QA failure is never blocked
    with pytest.raises(ValueError, match="no animation.json"):
        run.record(NEW, "animator", True, [], root)
    (d / "animation.json").write_text(json.dumps(report()))
    with pytest.raises(ValueError, match="no strips"):
        run.record(NEW, "animator", True, [], root)
    with_strips(d)
    (d / "strips" / "outro.png").unlink()
    with pytest.raises(ValueError, match="no strip for outro"):
        run.record(NEW, "animator", True, [], root)
    with_strips(d)
    with pytest.raises(ValueError, match="under 7.5"):                   # mean 6.5: keep improving (2026-12-12)
        run.record(NEW, "animator", True, [], root)
    (d / "animation.json").write_text(json.dumps(report(rounds=animation.MAX_ROUNDS)))   # out of rounds: it stops
    run.record(NEW, "animator", True, ["2 beats, 1 reworked"], root)
    run.record(NEW, "qa_review", True, ["ok"], root)


def test_old_and_long_videos_are_exempt(root: Path) -> None:
    short(root, OLD)                                    # dated before the animator by its id
    stills(root, OLD)
    run.record(OLD, "qa_review", True, ["ok"], root)
    other = "v-remake-old"                              # no date in the id: its run log's first step says when
    short(root, other)
    (root / "videos" / other / "run.json").write_text(json.dumps([{"agent": "planner", "status": "ok", "notes": [],
                                                                    "startedAt": "2026-12-09T03:00:00+00:00"}]))
    assert not run.needs_animator(other, root)
    long_id = "L-20261212-41"
    put(root, long_id, "plan.json", make_plan(template="long_story"))
    assert not run.needs_animator(long_id, root)
    short(root, NEW)
    assert run.needs_animator(NEW, root)


def test_ship_records_the_animators_scores(root: Path) -> None:
    settings(root, lengthMinSec=30, lengthMaxSec=45)
    d = short(root, NEW)
    assert run.check_plan(NEW, root) == []
    assert run.run_number_check(NEW, root) == []
    run.record(NEW, "fact_review", True, ["ok"], root)
    assert run.render(NEW, preview=True, root=root) == []
    good = report()
    good["beats"][1] |= {"before": 4, "score": 7}
    good["beats"][0] |= {"before": 8, "score": 9}
    (d / "animation.json").write_text(json.dumps(good))
    with_strips(d)
    for sub in ("first", "rows"):
        (d / "strips" / sub).mkdir()
        (d / "strips" / sub / "outro.jpg").write_bytes(sub.encode())
    run.record(NEW, "animator", True, ["ok"], root)
    assert (d / "animator" / "outro-before.jpg").read_bytes() == b"first"
    assert (d / "animator" / "outro-after.jpg").read_bytes() == b"rows"
    run.record(NEW, "qa_review", True, ["ok"], root)
    (d / "video.mp4").write_bytes(b"x")
    entry = run.ship(NEW, root=root)["animation"]
    assert {k: entry[k] for k in ("score", "min", "beats", "reworked", "rounds")} == \
        {"score": 8.0, "min": 7, "beats": 2, "reworked": 1, "rounds": 1}
    assert [(t["id"], t["before"], t["after"]) for t in entry["top"]] == [("outro", 4, 7)]
    assert entry["top"][0]["beforeImg"].endswith("animator/outro-before.jpg")


def test_top_gains_are_the_biggest_three(root: Path) -> None:
    beats = [{"id": f"b{i}", "before": 3, "score": 3 + i, "problems": [], "changed": "x"} for i in range(1, 6)]
    beats.append({"id": "b9", "before": 2, "score": 9, "problems": [], "changed": ""})   # unchanged: never listed
    assert [b["id"] for b in animation.gains({"beats": beats})] == ["b5", "b4", "b3"]


# ---------------- the owner's calibration (2026-12-16) ----------------

def calibrate(root: Path, *rows: tuple[float, float]) -> None:
    f = animation.calibration_path(root)
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(json.dumps({"ratings": [{"video": f"v-{i}", "date": "2026-12-16", "owner": o, "animator": a,
                                          "words": "very poor"} for i, (o, a) in enumerate(rows)]}))


def test_no_calibration_changes_nothing(root: Path) -> None:
    assert animation.offset(root) == 0.0 and animation.calibration_note(root) == ""
    assert animation.calibrated(report(), root) == 6.5


def test_the_owners_ratings_take_the_animators_over_scoring_off_its_mean(root: Path) -> None:
    calibrate(root, (5, 7.3))
    assert animation.offset(root) == 2.3
    good = report(beats=[{"id": "hook", "score": 9, "problems": [], "changed": ""},
                         {"id": "outro", "score": 9, "problems": [], "changed": ""}])
    assert animation.calibrated(good, root) == 6.7
    # the rework target rises by at most MAX_PUSH (owner, 2026-12-16: don't push so hard that videos don't get made)
    eights = report(beats=[{**b, "score": 8} for b in good["beats"]])
    assert "less 1" in animation.short_of_target(eights, root)          # a raw 8 counts as 7.0: keep going
    assert animation.short_of_target(eights | {"rounds": animation.MAX_ROUNDS}, root) == ""
    assert animation.short_of_target(good, root) == ""                  # a raw 9 counts as 8.0: done
    entry = animation.manifest_entry(good, root=root)
    assert (entry["score"], entry["raw"], entry["offset"], entry["min"]) == (6.7, 9.0, 2.3, 9)
    note = animation.calibration_note(root)
    assert "you said 7.3, the owner said 5" in note and "very poor" in note


def test_the_offset_is_the_recent_mean_gap_and_never_negative(root: Path) -> None:
    calibrate(root, (2, 9), *[(6, 7)] * animation.RECENT)    # the old 7-point gap has dropped out of the window
    assert animation.offset(root) == 1.0
    calibrate(root, (8, 6))                                  # the animator under-scored: no bonus
    assert animation.offset(root) == 0.0


def test_record_refuses_until_the_calibrated_mean_reaches_the_target(root: Path) -> None:
    d = short(root, NEW)
    with_strips(d)
    calibrate(root, (5, 7.5))
    eights = report(beats=[{"id": b, "score": 8, "problems": [], "changed": ""} for b in ("hook", "outro")])
    (d / "animation.json").write_text(json.dumps(eights))
    assert any("under 7.5" in p for p in run.animator_problems(NEW, root))
    (d / "animation.json").write_text(json.dumps(report(beats=[{**b, "score": 9} for b in eights["beats"]])))
    assert run.animator_problems(NEW, root) == []


# ---------------- the measures ----------------

def scene(seed: int = 1, h: int = 240, w: int = 135) -> np.ndarray:
    """A textured picture: blocks of grey, so shifts and zooms are visible."""
    rng = np.random.default_rng(seed)
    small = rng.integers(0, 255, (h // 8, w // 8)).astype(np.float32)
    return np.kron(small, np.ones((8, 8), dtype=np.float32))[:h, :w]


def test_a_static_picture_is_still_and_never_jerks() -> None:
    f = scene()
    frames = [f.copy() for _ in range(13)]
    times = [i * 0.25 for i in range(13)]
    m = st.measure(frames, times)
    assert m["still"] == 3.0 and m["jerk"] == [] and m["zooms"] == 0 and m["dead"] == 0.0
    assert any("nothing moves for 3 s" in x for x in st.flags("b1", m))


def test_a_sudden_whole_frame_shift_is_a_jerk() -> None:
    base = np.pad(scene(2, 300, 200), 0)
    frames, times = [], []
    for i in range(12):
        x = 10 + i * 1 + (40 if i >= 6 else 0)          # a slow drift, then a snap of 40 px at step 6
        frames.append(base[20:260, x:x + 135])
        times.append(i * 0.25)
    m = st.measure(frames, times)
    assert m["jerk"] == [1.5]
    assert "camera jumps at 1.5 s" in st.flags("b4", m)[0]


def test_zooms_are_counted_once_per_move() -> None:
    base = scene(3)
    seq = [1.0, 1.0, 1.15, 1.32, 1.32, 1.32, 1.15, 1.0, 1.0, 1.15, 1.32, 1.15, 1.0]   # in, out, in, out
    frames = [st._scaled(base, s) for s in seq]
    m = st.measure(frames, [i * 0.25 for i in range(len(seq))])
    assert m["zooms"] == 4
    assert any("4 separate zooms" in x for x in st.flags("b2", m))
    assert st.zoom_count([1.0, 1.15, 1.15, 1.0, 0.87]) == 2


def test_a_thing_that_pops_in_and_sits_is_dead_and_a_busy_frame_is_crowded() -> None:
    empty = np.full((240, 135), 40, dtype=np.float32)
    shown = empty.copy()
    shown[60:150, 20:100] = 220                          # a card (~22% of the frame) appears at step 2 and never moves
    frames = [empty, empty, shown, *[shown] * 9]
    m = st.measure(frames, [i * 0.25 for i in range(len(frames))])
    assert m["dead"] > st.DEAD_MAX
    busy = np.random.default_rng(4).integers(0, 255, (240, 135)).astype(np.float32)   # every pixel an edge
    assert st.crowd(busy) > st.CROWD_MAX > st.crowd(empty)


def test_strip_frames_and_words() -> None:
    bt = {"id": "b1", "from": 100, "frames": 90, "say": "one two",
          "voice": {"start": 6, "words": [{"w": "one", "s": 0.0, "e": 0.4}, {"w": "two", "s": 0.5, "e": 1.0}]}}
    fs = st.beat_frames(bt, 30, 4)
    assert fs[0] == 100 and fs[-1] == 189 and len(fs) == 13
    assert len(st.beat_frames({"from": 0, "frames": 900}, 30, 4)) == st.MAX_FRAMES
    assert st.word_at(bt, 0.3, 30) == "one" and st.word_at(bt, 0.65, 30) == "one" and st.word_at(bt, 0.75, 30) == "two" and st.word_at(bt, 2.5, 30) == ""
