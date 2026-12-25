"""A line people pass on, never a request for it (generator/sendable.py)."""
import pytest

from generator import sendable

VID = "v-20261226-81"
LINE = "Next time someone at dinner can't stop hiccuping, you'll know it's a door."


def script(last: str = LINE, share: str | None = LINE) -> dict:
    return {"format": "short", "share": share, "beats": [{"id": f"b{i}", "say": "A nerve fires."} for i in range(6)] + [{"id": "end", "say": last}]}


def test_a_spoken_share_line_passes_and_older_shorts_are_left_alone():
    assert sendable.script_problems(script(), VID) == []
    assert sendable.script_problems(script(share=None), "v-20261225-81") == []
    assert sendable.script_problems({**script(share=None), "format": "long"}, "L-20261226-01") == []


def test_missing_unspoken_and_repeated_lines_fail():
    assert "needs `share`" in sendable.script_problems(script(share=None), VID)[0]
    assert "word for word" in sendable.script_problems(script(last="Something else."), VID)[0]
    assert "opens like" in sendable.script_problems(script(), VID, [{"share": "Next time someone sneezes, listen."}])[0]


@pytest.mark.parametrize("text", ["Send this to someone who hiccups.", "Tag a friend!", "Would you borrow or sell? Comment",
                                  "Guess, then comment below", "Aapki raay? Comment karo", "वीडियो शेयर करें", "Share this with your dad", "कमेंट में बताओ"])
def test_asking_for_engagement_is_bait(text):
    assert sendable.bait(text)


@pytest.mark.parametrize("text", ["Which one would you pick?", "Two states share a river.", "The nerves send this signal to the brain.",
                                  "Banks send it to your account.", "Shares fell.", "Birds like this tree.", "Kerala ka share kitna hai?", "A price tag on a shoe.", LINE])
def test_ordinary_words_are_not_bait(text):
    assert sendable.bait(text) is None


def test_the_plan_never_asks_either():
    assert sendable.plan_problems({"title": "T", "description": "D", "cta": "Which one? Comment"}, VID)
    assert sendable.plan_problems({"title": "T", "description": "D", "cta": "Which one?"}, VID) == []
