"""When a beat's named events fire: by word, by time, or counted back from the beat's end."""
import pytest

from renderer.timeline.build import _event_time

WORDS = [("one", 0.0, 0.2), ("two", 0.3, 0.5), ("three", 0.6, 0.9)]


def test_words_by_index_and_by_text() -> None:
    assert _event_time({"word": 1}, WORDS, 0.5, 3.0, "b") == pytest.approx(0.8)
    assert _event_time({"word": "Three!"}, WORDS, 0.5, 3.0, "b") == pytest.approx(1.1)
    assert _event_time({"word": 9}, WORDS, 0.5, 3.0, "b") == pytest.approx(1.1)   # past the end: the last word


def test_negative_word_counts_from_the_end() -> None:
    assert _event_time({"word": -1}, WORDS, 0.5, 3.0, "b") == pytest.approx(1.1)
    assert _event_time({"word": -2}, WORDS, 0.5, 3.0, "b") == pytest.approx(0.8)
    assert _event_time({"word": -9}, WORDS, 0.5, 3.0, "b") == pytest.approx(0.5)   # before the start: the first word


def test_end_zero_is_the_beats_last_moment() -> None:
    assert _event_time({"end": 0}, WORDS, 0.5, 3.0, "b") == pytest.approx(3.0)
    assert _event_time({"end": 1.0}, WORDS, 0.5, 3.0, "b", tempo=2.0) == pytest.approx(2.5)


def test_unknown_spec_is_a_writer_error() -> None:
    with pytest.raises(ValueError, match="an event is"):
        _event_time({"at": 1}, WORDS, 0.5, 3.0, "b")


def test_event_names_a_later_occurrence():
    # doc-event-nth-word (L-20261127-31): "So why toys? ... came back for toys" must cut on the second 'toys'
    words = [("So", 0.0, 0.2), ("why", 0.2, 0.4), ("toys?", 0.4, 0.8), ("came", 1.0, 1.2), ("back", 1.2, 1.4),
             ("for", 1.4, 1.5), ("toys.", 1.5, 1.9)]
    assert _event_time({"word": "toys"}, words, 0.0, 3.0, "b") == pytest.approx(0.4)
    assert _event_time({"word": "toys", "nth": 2}, words, 0.0, 3.0, "b") == pytest.approx(1.5)
    with pytest.raises(ValueError, match="said 2 time"):
        _event_time({"word": "toys", "nth": 3}, words, 0.0, 3.0, "b")


def test_repeated_event_word_is_a_note():
    from renderer.timeline.build import repeated_event_words
    beats = [{"id": "x", "say": "So why toys? It came back for toys.", "events": {"t": {"word": "toys"}, "c": {"word": "came"}}},
             {"id": "y", "say": "So why toys? It came back for toys.", "events": {"t": {"word": "toys", "nth": 2}}}]
    notes = repeated_event_words(beats)
    assert len(notes) == 1 and notes[0].startswith("note: beat 'x' event 't'")


def test_word_count_matches_like_events() -> None:
    """A word before a danda or in curly quotes counts (v-20261223-72: 'चौड़ी।' was said 0 times)."""
    from renderer.timeline.build import word_count
    assert word_count("हर एक {fact3} मीटर चौड़ी।", "चौड़ी") == 1
    assert word_count("“toys” and toys…", "toys") == 2
