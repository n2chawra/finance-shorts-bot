"""The long video's progress HUD spec (structure.progress, params.hud.step), remotion/src/fx/progress.tsx."""
import pytest

from renderer.timeline.build import _check_hud_steps, _structure


def test_progress_alone_is_fine():
    out = _structure({"progress": {"kind": "rounds", "steps": ["Equator", "Tropics", "Poles"], "label": "LEFT"}})
    assert out == {"levels": [], "progress": {"kind": "rounds", "steps": ["Equator", "Tropics", "Poles"], "label": "LEFT"}}


def test_levels_still_checked():
    assert _structure({"levels": ["Sell", "Borrow"]}) == {"levels": ["Sell", "Borrow"]}
    with pytest.raises(ValueError):
        _structure({"levels": ["Only"]})


@pytest.mark.parametrize("prog", [
    {"kind": "laps", "steps": ["A", "B"]},
    {"kind": "steps", "steps": ["One"]},
    {"kind": "steps", "steps": ["Era 1", "Era 2"]},
    {"kind": "rounds", "steps": ["A", "B"], "label": "TOP 10"},
])
def test_bad_progress_rejected(prog):
    with pytest.raises(ValueError):
        _structure({"progress": prog})


def test_hud_step_in_range():
    s = {"structure": {"progress": {"kind": "steps", "steps": ["First", "Union", "Today"]}},
         "beats": [{"params": {"hud": {"step": 1}}}, {"params": {"hud": {"step": 3}}}]}
    _check_hud_steps(s)
    s["beats"].append({"params": {"hud": {"step": 4}}})
    with pytest.raises(ValueError):
        _check_hud_steps(s)


def test_hud_step_needs_progress():
    with pytest.raises(ValueError):
        _check_hud_steps({"beats": [{"params": {"hud": {"step": 1}}}]})
