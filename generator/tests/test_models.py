"""Owner, 2026-12-22 (Kaise Chalta Hai): the animator goes on until the score is above 7, and a video's models are built
well and approved before any beat is drawn."""
import json
from pathlib import Path

import pytest

from generator import animation, history, models, pack, run

from .test_animator import put, report, short, with_strips

NEW, OLD = "v-20261223-71", "v-20261221-71"


@pytest.fixture
def strict(root: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    real = pack.load
    monkeypatch.setattr(pack, "load", lambda slug=None, root=root: {**real(slug, root),
        "animation": {"above": 7, "since": "20261222", "ratedSince": "2026-12-17"}, "models": {"above": 7, "since": "20261222"}})
    return root


def scored(*scores: float, **over) -> dict:
    return report(beats=[{"id": b, "score": s, "problems": [], "changed": ""} for b, s in zip(("hook", "outro"), scores)], **over)


def test_no_round_limit_until_the_score_is_above_seven(strict: Path) -> None:
    d = short(strict, NEW)
    with_strips(d)
    for data in (scored(7, 7, rounds=40), scored(5, 6, rounds=6)):       # exactly 7 is not above 7; rounds never end it
        (d / "animation.json").write_text(json.dumps(data))
        with pytest.raises(ValueError, match="must be above 7"):
            run.record(NEW, "animator", True, [], strict)
    (d / "animation.json").write_text(json.dumps(scored(7, 8, rounds=9)))
    run.record(NEW, "animator", True, [], strict)
    assert animation.must_beat(OLD, strict) is None                      # made before the rule: as before


def test_from_the_cutoff_the_floor_is_enough(strict: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from datetime import datetime
    was = pack.load
    monkeypatch.setattr(pack, "load", lambda slug=None, root=strict: {**(p := was(slug, root)),
        "animation": {**p["animation"], "cutoff": "06:00", "floor": 6.5}})
    clock = lambda t: monkeypatch.setattr(history, "now", lambda: datetime.fromisoformat(f"2026-12-27T{t}:00+05:30"))  # noqa: E731
    d = short(strict, NEW)
    with_strips(d)
    (d / "animation.json").write_text(json.dumps(scored(6.5, 6.5, rounds=9)))
    for early in ("05:59", "21:45", "00:30"):                             # the night before the cutoff: still above 7
        clock(early)
        with pytest.raises(ValueError, match="must be above 7"):
            run.record(NEW, "animator", True, [], strict)
    clock("06:00")
    assert "must be above" in animation.below(scored(6, 6.5), 7, strict)  # under the floor it goes on
    run.record(NEW, "animator", True, [], strict)
    assert animation.manifest_entry(scored(6.5, 6.5), root=strict)["score"] == 6.5


def test_halves_are_scores_and_count_in_full(strict: Path) -> None:
    assert animation.validate(scored(7.5, 7), ["hook", "outro"]) == []
    assert animation.mean(scored(7.5, 7)) == 7.25 and animation.below(scored(7.5, 7), 7, strict) == ""
    for bad in (7.3, 0.5, 10.5, True):
        assert any("hook: `score`" in p for p in animation.validate(scored(bad, 7), ["hook", "outro"]))


def test_stuck_rounds_are_told_to_rebuild_the_models(strict: Path) -> None:
    assert "rebuild the models" in animation.below(scored(5, 6, means=[4.1, 5.4, 5.5, 5.6]), 7, strict)
    assert "rebuild the models" not in animation.below(scored(5, 6, means=[4.1, 5.0, 5.6]), 7, strict)


def test_only_ratings_of_the_current_scale_correct_the_score(strict: Path) -> None:
    f = animation.calibration_path(strict)
    f.parent.mkdir(parents=True, exist_ok=True)
    rows = [{"video": "a", "date": "2026-12-16", "owner": 5, "animator": 7.3}]
    f.write_text(json.dumps({"ratings": rows}))
    assert animation.offset(strict) == 0.0
    f.write_text(json.dumps({"ratings": [*rows, {"video": "b", "date": "2026-12-24", "owner": 6, "animator": 7.5}]}))
    assert animation.offset(strict) == 1.5
    assert "must be above" in animation.below(scored(8, 8), 7, strict)   # the owner's own eye still wins


def build(root: Path, **over) -> Path:
    d = short(root, NEW)
    code = root / "remotion/src/videos" / NEW
    code.mkdir(parents=True, exist_ok=True)
    (code / "ModelEngine.tsx").write_text("export default 1;")
    kit = root / "remotion/src/three/daylight/engine.tsx"
    kit.parent.mkdir(parents=True, exist_ok=True)
    kit.write_text("v1")
    m = {"name": "engine", "component": "ModelEngine", "kit": ["remotion/src/three/daylight/engine.tsx"],
         "references": ["https://commons.wikimedia.org/x"], "parts": [f"part {i}" for i in range(12)], "score": None, "problems": [], **over}
    put(root, NEW, "models.json", {"models": [m], "rounds": 1, "summary": "x"})
    return d


def draw(root: Path, d: Path, score: float) -> None:
    (d / "models").mkdir(exist_ok=True)
    (d / "models/ModelEngine.jpg").write_bytes(b"x")
    models.save_sheets(NEW, ["ModelEngine"], root)
    data = json.loads((d / "models.json").read_text())
    data["models"][0]["score"] = score
    (d / "models.json").write_text(json.dumps(data))


def test_no_picture_before_the_models_are_approved(strict: Path) -> None:
    short(strict, NEW)
    assert "no models.json" in run.render(NEW, preview=True, root=strict)[0]
    d = build(strict)
    assert "not drawn" in " ".join(models.problems(NEW, strict))
    draw(strict, d, 7)
    with pytest.raises(ValueError, match="above 7"):
        run.record(NEW, "models", True, [], strict)
    draw(strict, d, 8)
    assert "not approved yet" in run.unapproved_models(NEW, strict)[0]
    run.record(NEW, "models", True, [], strict)
    assert run.unapproved_models(NEW, strict) == []
    (strict / "remotion/src/three/daylight/engine.tsx").write_text("v2")          # changed after its review
    assert "not drawn since" in run.unapproved_models(NEW, strict)[0]
    draw(strict, d, 8)
    models.save_sheets(NEW, ["ModelEngine"], strict)                               # same code: the score stays
    assert models.problems(NEW, strict) == []


def test_a_box_is_refused_before_it_is_drawn(strict: Path) -> None:
    build(strict, parts=["body", "wheels", "stripe"], references=[], component="Engine")
    text = " ".join(models.shape_problems(NEW, strict))
    assert "3 parts" in text and "references" in text and "Model<Name>" in text


def test_other_channels_and_older_shorts_are_unchanged(root: Path) -> None:
    assert not models.needed(NEW, root) and animation.must_beat(NEW, root) is None


def test_kaise_chalta_hai_uses_the_shared_animator_rule(root: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """Owner, 2026-12-30: 7.5 or six rounds, as every channel; the old 5/10 must not raise its target."""
    p = pack.load("kaise-chalta-hai")
    assert "above" not in p["animation"] and p["models"]["above"] == 7
    monkeypatch.setattr(pack, "load", lambda slug=None, root=root: p)
    monkeypatch.setattr(animation, "calibration", lambda root=root: [{"date": "2026-12-16", "owner": 5, "animator": 7.3}])
    assert animation.must_beat(NEW, root) is None and animation.offset(root) == 0
    assert animation.short_of_target(scored(7, 7, rounds=5), root)
    assert not animation.short_of_target(scored(7, 7, rounds=6), root)
    assert not animation.short_of_target(scored(7.5, 7.5, rounds=1), root)


def test_after_the_last_round_the_floor_is_enough(root: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    real = pack.load
    monkeypatch.setattr(pack, "load", lambda slug=None, root=root: {**real(slug, root),
        "models": {"above": 7, "since": "20261222", "rounds": 4, "floor": 6}})
    d = build(root)

    def at(rounds: int, score: float) -> str:
        draw(root, d, score)
        data = json.loads((d / "models.json").read_text())
        (d / "models.json").write_text(json.dumps({**data, "rounds": rounds}))
        return " ".join(models.problems(NEW, root))
    assert "above 7" in at(3, 6.5) and "from round 4 on, 6 is enough" in at(3, 6.5)
    assert at(4, 6) == "" and at(1, 8) == ""
    assert "at least 6" in at(5, 5.5)


def test_without_a_floor_rounds_never_end_it(strict: Path) -> None:
    d = build(strict)
    draw(strict, d, 7)
    data = json.loads((d / "models.json").read_text())
    (d / "models.json").write_text(json.dumps({**data, "rounds": 40}))
    assert "no limit on rounds" in " ".join(models.problems(NEW, strict))
