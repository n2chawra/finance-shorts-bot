"""The storyboard gate of a "room first" channel (owner, 2026-12-29; generator/storyboard.py): six scored panels before
any beat is coded, switched on by `lived.since` in the channel's channel.json and off everywhere until then."""
import json
from pathlib import Path

import pytest

from generator import run, storyboard as sb

from .conftest import make_plan
from .test_run import fake_render, no_story_spine, script_for, settings  # noqa: F401  (autouse fixtures)

pytestmark = pytest.mark.usefixtures("packless")

NEW = "v-20261230-91"
OLD = "v-20261229-91"
ON = {"since": "20261230"}


def board(scores: tuple = (8, 8, 7, 7, 8, 8), rounds: int = 1, **over) -> dict:
    views = ("lived", "lived", "cut", "cut", "lived", "under")
    data = {"panels": [{"at": at, "shows": f"what the {at} panel shows", "view": v, "changed": "" if i == 0 else "the wall is open"}
                       for i, (at, v) in enumerate(zip(sb.AT, views))],
            "scores": list(scores), "answers": ["a kitchen at night", "the wall opens at 3 s"],
            "mean": round(sum(scores) / len(scores), 2), "rounds": rounds}
    data["passed"] = data["mean"] >= sb.TARGET and min(scores) >= sb.PANEL_MIN
    return {**data, **over}


def short(root: Path, vid: str, data: object = None) -> Path:
    d = root / "videos" / vid
    d.mkdir(parents=True, exist_ok=True)
    plan = make_plan()
    (d / "plan.json").write_text(json.dumps(plan), encoding="utf-8")
    (d / "script.json").write_text(json.dumps(script_for(plan)), encoding="utf-8")
    if data is not None:
        (d / sb.FILE).write_text(json.dumps(data), encoding="utf-8")
    return d


@pytest.fixture
def lived(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(sb, "rule", lambda root=None: ON)


def test_a_passed_storyboard_is_valid() -> None:
    assert sb.validate(board()) == [] and sb.short_of(board()) == []
    assert sb.mean(board()) == pytest.approx(7.67, abs=0.01)


def test_each_fault_of_the_form_is_named() -> None:
    def panel(i: int, **over) -> dict:
        b = board()
        b["panels"][i].update(over)
        return b
    five = board()
    five["panels"].pop()
    cases = ((five, "exactly 6 panels"), (panel(0, view="cut"), "panel 0s is view 'cut'"), (panel(2, view="wall"), "panel 6s: `view`"),
             (panel(1, at="4s"), "panels[1].at must be '3s'"), (panel(3, shows=" "), "panel 10s: `shows`"),
             (panel(4, changed=""), "panel harm: `changed`"), (board(scores=[8, 8, 8]), "`scores` must be 6 numbers"),
             (board(mean=9.5), "is not the mean"), (board(rounds=4), "`rounds`"), (board(rounds=0), "`rounds`"),
             (board(answers=[]), "`answers`"), (board(passed="yes"), "`passed`"), ([], "must be an object"))
    for data, words in cases:
        assert any(words in p for p in sb.validate(data)), (words, sb.validate(data))


def test_the_bar_is_mean_seven_and_no_panel_under_six() -> None:
    low = board(scores=(7, 7, 7, 6, 7, 7))                         # 6.83
    assert "mean is 6.8, under 7" in sb.short_of(low)[0] and "round 2 of at most 3" in sb.short_of(low)[0]
    weak = board(scores=(9, 9, 5, 9, 9, 9))                        # a fine mean, one panel under 6
    assert "panel 6s (5) scores under 6" in sb.short_of(weak)[0]
    assert sb.short_of(board(scores=(7, 7, 7, 7, 7, 7), rounds=3)) == []
    assert not sb.failed(low) and sb.failed(board(scores=(7, 7, 7, 6, 7, 7), rounds=3))
    assert "fail the video" in sb.short_of(board(scores=(7, 7, 7, 6, 7, 7), rounds=3))[0]
    assert any("`passed` is true" in p for p in sb.short_of({**low, "passed": True}))
    assert any("`passed` is false" in p for p in sb.short_of(board(passed=False)))


def test_only_dated_shorts_from_the_switch_need_one() -> None:
    assert sb.needed(NEW, lived=ON) and not sb.needed(OLD, lived=ON)
    assert not sb.needed("L-20261230-11", lived=ON) and not sb.needed("v-demo-01", lived=ON)
    assert not sb.needed(NEW, lived={}) and not sb.needed(NEW, lived={"since": None})


def test_no_channel_has_the_gate_on(root: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from generator.settings import ROOT
    short(root, NEW)
    assert sb.rule(root) == {} and run.storyboard_gate(NEW, root) == []       # a channel without the block
    for slug in json.loads((ROOT / "config" / "channels.json").read_text(encoding="utf-8")).get("channels", {}):
        monkeypatch.setenv("CHANNEL", slug)
        assert bool(sb.rule(ROOT)) == (slug == "how-your-house-works"), slug    # on there since 20261230 (owner)


def test_the_command_records_a_pass_and_refuses_the_rest(root: Path, lived: None) -> None:
    d = short(root, NEW)
    assert "no storyboard.json" in run.record_storyboard(NEW, root)[0]
    assert "no storyboard.json" in run.storyboard_gate(NEW, root)[0]
    (d / sb.FILE).write_text(json.dumps(board()), encoding="utf-8")
    assert "not recorded yet" in run.storyboard_gate(NEW, root)[0]            # valid, but the step never ran
    assert run.record_storyboard(NEW, root) == []
    step = run._steps(NEW, root)[-1]
    assert step["agent"] == "storyboard" and step["status"] == "ok" and "storyboard 7.7" in step["notes"][0]
    assert run.storyboard_gate(NEW, root) == []
    (d / sb.FILE).write_text(json.dumps(board(scores=(7, 7, 7, 6, 7, 7))), encoding="utf-8")   # redrawn worse afterwards
    assert "under 7" in run.storyboard_gate(NEW, root)[0]
    assert run.record_storyboard(NEW, root) and run._steps(NEW, root)[-1]["status"] == "ok"    # rounds left: nothing logged
    with pytest.raises(ValueError, match="can't pass"):
        run.record(NEW, "storyboard", True, [], root)
    (d / sb.FILE).write_text(json.dumps(board(scores=(7, 7, 7, 6, 7, 7), rounds=3)), encoding="utf-8")
    assert run.record_storyboard(NEW, root) and run._steps(NEW, root)[-1]["status"] == "failed"
    (d / sb.FILE).write_text("{not json", encoding="utf-8")
    assert "not valid JSON" in run.record_storyboard(NEW, root)[0]


def test_render_obeys_the_gate(root: Path, lived: None) -> None:
    d = short(root, NEW)
    out = run.render(NEW, preview=True, root=root)
    assert len(out) == 1 and out[0].startswith("storyboard: no storyboard.json")
    assert run._steps(NEW, root)[-1] == {**run._steps(NEW, root)[-1], "agent": "render", "status": "failed"}
    short(root, OLD)                                                          # dated before the switch: untouched
    assert not any(p.startswith("storyboard") for p in run.render(OLD, preview=True, root=root))
    (d / sb.FILE).write_text(json.dumps(board()), encoding="utf-8")
    assert run.record_storyboard(NEW, root) == []
    assert not any(p.startswith("storyboard") for p in run.render(NEW, preview=True, root=root))


def test_gate_off_changes_nothing(root: Path) -> None:
    short(root, NEW)                                                          # no `lived` block: no storyboard asked for
    assert run.storyboard_gate(NEW, root) == []
    assert not any(p.startswith("storyboard") for p in run.render(NEW, preview=True, root=root))
