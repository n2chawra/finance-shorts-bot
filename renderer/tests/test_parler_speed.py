"""Kaise Chalta Hai, owner 2026-12-12: "Improve the speed of videos to 1.25x" (Parler narrator, same pitch)."""
import numpy as np

from generator import pack
from renderer.engine import voice
from renderer.engine.audio import SR
from renderer.engine.stretch import stretch


def _tone(sec: float, hz: float = 200.0) -> np.ndarray:
    t = np.arange(int(sec*SR))/SR
    return np.sin(2*np.pi*hz*t)*(0.5 + 0.5*np.sin(2*np.pi*3*t))


def _crossings_per_sec(x: np.ndarray) -> float:
    core = x[SR//10:-SR//10]
    return float(np.sum(np.diff(np.sign(core)) != 0))/2/(len(core)/SR)


def test_stretch_shortens_at_the_same_pitch():
    x = _tone(2.0)
    y = stretch(x, SR, 1.25)
    assert abs(len(y) - len(x)/1.25) <= 1
    assert abs(_crossings_per_sec(y) - _crossings_per_sec(x)) < 4    # 200 Hz stays ~200 Hz
    assert np.max(np.abs(y)) <= 1.01


def test_stretch_at_speed_one_is_the_same_samples():
    x = _tone(0.5)
    assert np.array_equal(stretch(x, SR, 1.0), x)


def test_stretch_is_deterministic():
    x = _tone(1.0)
    assert np.array_equal(stretch(x, SR, 1.25), stretch(x, SR, 1.25))


def test_parler_line_is_sped_up_with_its_timings(monkeypatch):
    raw = voice.Timed("क ख", "parler:Rohit", 1.0, _tone(2.0), [("k", 0.0, 1.0)], [("क", 0.0, 1.0), ("ख", 1.0, 2.0)])
    monkeypatch.setattr(voice, "_parler_line", lambda text, v, soft: raw)
    t = voice.speak_timed("क ख", "parler:Rohit", 1.25, "hi")
    assert abs(t.seconds - 2.0/1.25) < 0.01
    assert abs(t.words[-1][2] - 1.6) < 0.01 and abs(t.phonemes[0][2] - 0.8) < 0.01
    assert voice.speak_timed("क ख", "parler:Rohit", 1.0, "hi") is raw   # Parler's own pace: untouched


def test_parler_speed_per_channel(monkeypatch):
    monkeypatch.setattr(pack, "load", lambda slug=None, root=None: {})
    assert pack.parler_speed("short", "kaise-chalta-hai") == 1.25
    assert pack.parler_speed("short", "india-maps") == 1.0          # the owner asked only Kaise Chalta Hai
    monkeypatch.setattr(pack, "load", lambda slug=None, root=None: {"parlerSpeed": {"short": 1.1}})
    assert pack.parler_speed("short", "kaise-chalta-hai") == 1.1    # channel.json is the owner's and wins


def test_parler_speed_as_one_number_applies_to_both_formats(monkeypatch):
    # a hand-written channel.json "parlerSpeed": 1.2 used to crash every Hindi video's build (auditor, 2026-12-14)
    monkeypatch.setattr(pack, "load", lambda slug=None, root=None: {"parlerSpeed": 1.2})
    assert pack.parler_speed("short", "india-maps") == 1.2
    assert pack.parler_speed("long", "india-maps") == 1.2
    monkeypatch.setattr(pack, "load", lambda slug=None, root=None: {"parlerSpeed": "fast"})
    assert pack.parler_speed("short", "india-maps") == 1.0          # not a speed: Parler's own pace


def test_parler_pace_challenger_speeds_only_its_on_side(monkeypatch):
    from renderer.timeline import build
    monkeypatch.setattr(pack, "load", lambda slug=None, root=None: {})
    monkeypatch.setattr(pack, "current", lambda: "india-maps")
    assert build.parler_pace({}, "short") == 1.0
    assert build.parler_pace({"experiments": {"im-parler-pace": "off"}}, "short") == 1.0
    assert build.parler_pace({"experiments": {"im-parler-pace": "on"}}, "short") == 1.25
