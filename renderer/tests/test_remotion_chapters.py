"""YouTube chapters from a timeline (renderer/remotion.py `chapters`)."""
from renderer.remotion import chapters


def _tl(beats):
    return {"fps": 30, "beats": beats}


def test_directed_beats_with_a_chapter_card_make_chapters():
    tl = _tl([{"id": "a", "scene": "directed", "from": 0, "params": {}},
              {"id": "b", "scene": "directed", "from": 1206, "params": {"chapter": "THE LAST HALF MINUTE"}},
              {"id": "c", "scene": "doc", "from": 3000, "params": {"chapter": "What changed"}}])
    assert chapters(tl) == [{"title": "Intro", "start": 0.0}, {"title": "The Last Half Minute", "start": 40.2},
                            {"title": "What changed", "start": 100.0}]


def test_chapter_scenes_still_work_and_one_at_zero_needs_no_intro():
    tl = _tl([{"id": "a", "scene": "chapter", "from": 0, "params": {"title": "Start"}},
              {"id": "b", "scene": "build", "from": 300, "params": {}},
              {"id": "c", "scene": "chapter", "from": 900, "params": {"title": "Next"}}])
    assert chapters(tl) == [{"title": "Start", "start": 0.0}, {"title": "Next", "start": 30.0}]


def test_no_chapters_gives_intro_only():
    assert chapters(_tl([{"id": "a", "scene": "directed", "from": 0, "params": {"chapter": "  "}}])) == [{"title": "Intro", "start": 0.0}]
