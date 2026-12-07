

def test_the_top_two_formats_alternate_which_opens_the_day():
    from datetime import datetime, timezone
    from generator.editor import alternate_first
    rows = [{"id": "a", "story": "why_shaped", "score": 7}, {"id": "b", "story": "what_if_world", "score": 6}, {"id": "c", "story": "why_shaped", "score": 5}]
    even = datetime(2026, 12, 4, 6, tzinfo=timezone.utc)          # IST day ordinal parity decides
    first = {d: alternate_first(rows, d)[0]["story"] for d in (even, datetime(2026, 12, 5, 6, tzinfo=timezone.utc))}
    assert set(first.values()) == {"why_shaped", "what_if_world"}
    assert all(r.get("alternated") for r in alternate_first(rows, even)[:2]) and alternate_first(rows, even)[2]["id"] == "c"
    same = [{"id": "a", "story": "x", "score": 7}, {"id": "b", "story": "x", "score": 6}]
    assert alternate_first(same, even) == same                     # one format: untouched
