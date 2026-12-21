"""The opening check (owner, 2026-12-21): a Short's first word comes about 0.45 s in, so its hook must already move."""
import numpy as np

from renderer import strips as st


def _frames(move: bool) -> tuple[list[np.ndarray], list[float]]:
    times = [i / 4 for i in range(8)]
    out = []
    for i, _ in enumerate(times):
        f = np.zeros((240, 135), dtype=np.float32)
        x = 20 + (i * 12 if move else 0)
        f[100:140, x:x + 30] = 255.0
        out.append(f)
    return out, times


def test_a_hook_that_has_not_moved_by_a_quarter_second_is_flagged() -> None:
    still = st.measure(*_frames(False))
    moving = st.measure(*_frames(True))
    assert still["open"] == 0.0 and moving["open"] > st.STILL_DIFF
    assert "nothing moves in the first 0.25 s" in (st.opening_flag("hook", still) or "")
    assert st.opening_flag("hook", moving) is None
    assert st.opening_flag("hook", {"open": None}) is None
