"""No channel's narrator is slow (owner notes on three channels, 2026-11-23)."""
from generator import pack


def test_a_slow_channel_speed_is_raised_to_the_floor(monkeypatch):
    monkeypatch.setattr(pack, "load", lambda slug=None, root=None: {"voiceSpeed": {"short": 0.92, "long": 0.97}})
    assert pack.voice_speed("short", "some-channel") == pack.MIN_SPEED["short"]
    assert pack.voice_speed("long", "some-channel") == pack.MIN_SPEED["long"]
    monkeypatch.setattr(pack, "load", lambda slug=None, root=None: {"voiceSpeed": {"short": 1.35}})
    assert pack.voice_speed("short", "some-channel") == 1.35          # faster stays
    assert pack.voice_speed("long", "some-channel") is None           # none: the platform default


def test_an_owner_pace_note_sets_a_channel_without_its_own_pace(monkeypatch):
    """Geography, 3 Dec: 'after the first line pace is very fast, slow it down a little' (no voiceSpeed there)."""
    monkeypatch.setattr(pack, "load", lambda slug=None, root=None: {})
    assert pack.voice_speed("short", "geography-maps-geopolitical-mysteries") == 1.3
    assert pack.voice_speed("long", "geography-maps-geopolitical-mysteries") is None   # long keeps the default
    monkeypatch.setattr(pack, "load", lambda slug=None, root=None: {"voiceSpeed": {"short": 1.5}})
    assert pack.voice_speed("short", "geography-maps-geopolitical-mysteries") == 1.5   # channel.json's own pace wins
