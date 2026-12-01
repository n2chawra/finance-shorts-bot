"""A Short's first spoken line is slower than the rest (owner, 2026-12-01)."""
from renderer.timeline.build import FIRST_LINE_FLOOR, line_speed


def test_first_line_of_a_short_is_slower():
    assert line_speed(1.4, "short", True) < 1.4
    assert line_speed(1.4, "short", False) == 1.4


def test_long_videos_and_later_lines_keep_their_speed():
    assert line_speed(1.25, "long", True) == 1.25
    assert line_speed(1.5, "short", False) == 1.5


def test_never_below_the_floor_nor_faster_than_the_video():
    assert line_speed(1.0, "short", True) == FIRST_LINE_FLOOR
    assert line_speed(0.85, "short", True) == 0.85
