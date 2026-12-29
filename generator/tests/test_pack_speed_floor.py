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
    """How Tech Works, 16 Dec: 'Increase the pace by 1.3x'; the note is its pace while channel.json names none."""
    monkeypatch.setattr(pack, "load", lambda slug=None, root=None: {})
    assert pack.voice_speed("short", "how-tech-and-ai-actually-work-chips-ai-p") == 1.3
    assert pack.voice_speed("long", "how-tech-and-ai-actually-work-chips-ai-p") is None   # long keeps the default
    monkeypatch.setattr(pack, "load", lambda slug=None, root=None: {"voiceSpeed": {"short": 1.5}})
    assert pack.voice_speed("short", "how-tech-and-ai-actually-work-chips-ai-p") == 1.5   # channel.json's own pace wins
