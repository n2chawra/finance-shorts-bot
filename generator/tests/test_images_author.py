"""A Commons author that the HTML doubled is credited once (research tech-credit-author-doubled, 2026-12-03)."""
from generator import images


def test_a_doubled_author_is_credited_once():
    html = '<a href="//commons.wikimedia.org/wiki/x"><span>Unknown author</span></a><span>Unknown author</span>'
    assert images.author(images._text(html)) == "Unknown author"
    assert images.author("Unknown authorUnknown author") == "Unknown author"
    assert images.author("Masahiro Hara") == "Masahiro Hara"
    assert images.author("Sirhan Sirhan") == "Sirhan Sirhan"   # a real repeated name stays
    assert images.author("") == ""
