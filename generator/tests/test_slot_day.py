from generator.history import slot_day


def test_evening_run_counts_toward_next_morning_slots():
    slots = ["03:37", "07:37"]
    # 22:37 IST on 8 Dec feeds 9 Dec's 03:37 slot
    assert slot_day("2026-12-08T17:07:00+00:00", slots) == "2026-12-09"
    # 05:38 IST on 8 Dec fed 8 Dec's 07:37 slot
    assert slot_day("2026-12-08T00:08:02+00:00", slots) == "2026-12-08"
    # no slots: the IST calendar day
    assert slot_day("2026-12-08T17:07:00+00:00", None) == "2026-12-08"
