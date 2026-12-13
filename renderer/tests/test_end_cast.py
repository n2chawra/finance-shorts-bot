"""The end card draws channel #1's studio trio and Sikka only for channel #1 (owner note 2026-12-11)."""
from renderer.timeline.build import end_cast


def test_geography_long_video_end_card_draws_no_borrowed_cast() -> None:
    # geography's look.cast is "studio" (the pack default) but its logo is its own, not "sikka"
    assert end_cast({"look": {"cast": "studio"}}, None) == "none"
    assert end_cast({"look": {"cast": "studio"}}, "brand/geography-maps-geopolitical-mysteries/avatar.png") == "none"


def test_channel_without_cast_draws_none() -> None:
    assert end_cast({"look": {"cast": "none"}}, "sikka") == "none"


def test_channel_one_keeps_its_trio() -> None:
    assert end_cast({"look": {"cast": "studio"}}, "sikka") is None
    assert end_cast({}, "sikka") is None
