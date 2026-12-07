"""Long videos rotate only inside the channel's voices.longNarrators (Disaster Desk, 2026-12-03)."""
from generator import pack, run


def _pool(monkeypatch, voices):
    monkeypatch.setattr(pack, "load", lambda slug=None, root=None: {"voices": {"shortsNarrator": voices[0], "longNarrators": voices}})


def test_one_long_voice_is_always_used(monkeypatch):
    _pool(monkeypatch, ["bm_lewis"])
    earlier = [{"style": {"voice": "bm_lewis"}}]
    assert run.long_narrator("bm_lewis", "bm_lewis", earlier, set()) == "bm_lewis"
    assert run.long_narrator(None, "bm_lewis", earlier, set()) == "bm_lewis"
    assert run.long_narrator("af_bella", "bm_lewis", earlier, set()) == "bm_lewis"


def test_several_rotate_inside_the_list(monkeypatch):
    _pool(monkeypatch, ["bm_george", "bf_emma"])
    earlier = [{"style": {"voice": "bf_emma"}}, {"style": {"voice": "bm_george"}}]
    assert run.long_narrator("bm_george", "bm_george", earlier, set()) == "bf_emma"   # not the previous one
    assert run.long_narrator("bf_emma", "bm_george", earlier, set()) == "bf_emma"     # a listed, fresh one is kept
    assert run.long_narrator("af_bella", "bm_george", earlier, set()) == "bf_emma"    # never one outside the list
    assert run.long_narrator(None, "bm_george", earlier, {"bf_emma"}) == "bm_george"  # a cast voice is never the narrator
