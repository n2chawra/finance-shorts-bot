"""The offline voice: figures read the Indian way, line rules and the voice pick. No model needed."""
import pytest

from renderer.engine import voice

@pytest.mark.parametrize("display, said", [
    ("₹12.4 L", "twelve point four lakh rupees"), ("₹2.30 Cr", "two point three crore rupees"),
    ("₹6 Lakh", "six lakh rupees"), ("₹15,00,000", "fifteen lakh rupees"), ("₹10,000", "ten thousand rupees"),
    ("₹83,859", "eighty three thousand eight hundred fifty nine rupees"), ("₹99.9 L", "ninety nine point nine lakh rupees"),
    ("12%", "twelve percent"), ("2.4×", "two point four times"), ("20", "twenty"), ("Rahul", "Rahul"),
])
def test_figures_are_read_the_indian_way(display: str, said: str) -> None:
    assert voice.spoken(display) == said


@pytest.mark.parametrize("n, said", [(0, "zero"), (7, "seven"), (45, "forty five"), (100, "one hundred"),
                                     (2_800, "two thousand eight hundred"), (33_600, "thirty three thousand six hundred"),
                                     (1_50_000, "one lakh fifty thousand"), (2_30_00_000, "two crore thirty lakh")])
def test_number_words(n: int, said: str) -> None:
    assert voice.number_words(n) == said


@pytest.mark.parametrize("line, error", [
    ("Only 5 people know this", "typed number"),
    ("Save ₹ now", "typed number"),
    ("Hi {nope}", "bad placeholder"),
])
def test_bad_lines_are_rejected(line: str, error: str) -> None:
    with pytest.raises(ValueError, match=error):
        voice.fill_lines({"x": line}, ["x"], {"amount": "₹10,000"})


def test_lines_get_spoken_figures() -> None:
    assert voice.fill_lines({"x": "Just {amount} a month."}, ["x"], {"amount": "₹10,000"})["x"] == "Just ten thousand rupees a month."

def test_examples_pass_the_script_check() -> None:
    from pathlib import Path
    import json
    from renderer.timeline.build import check_script
    for f in sorted((Path(__file__).resolve().parents[2] / "examples").glob("*.json")):
        check_script(json.loads(f.read_text(encoding="utf-8")))


def test_a_negative_figure_is_read_as_minus() -> None:
    from renderer.engine.voice import spoken
    assert spoken("-$19,470", "USD") == "about minus nineteen thousand dollars"
    assert spoken("-₹15.0 L") == "minus fifteen lakh rupees"


def test_nordic_and_swiss_money_is_read_with_its_name() -> None:
    from renderer.engine.voice import spoken
    assert spoken("DKK 83.5B", "DKK") == "eighty three point five billion Danish kroner"
    assert spoken("SEK 1", "SEK") == "one Swedish krona"
    assert spoken("CHF 12,500", "CHF") == "twelve thousand five hundred Swiss francs"
    assert spoken("NOK 2 million", "NOK") == "two million Norwegian kroner"


def test_years_are_said_as_years_not_rounded():
    # bug 2026-12-09: short_words turned "1772" into "about one thousand eight hundred"
    from renderer.engine.voice import say_numbers, spoken
    assert say_numbers("in 1945 the border moved", indian=False) == "in nineteen forty five the border moved"
    assert say_numbers("by 1772, Poland lost", indian=False) == "by seventeen seventy two, Poland lost"
    assert say_numbers("since 2007", indian=False) == "since two thousand seven"
    assert spoken("1772", "USD") == "seventeen seventy two"
    assert spoken("1066", "USD") == "ten sixty six"
    # quantities carry a comma and are still said short
    assert say_numbers("5,614 km", indian=False) == "about five thousand six hundred km"
    assert say_numbers("12,500, then 3", indian=False) == "twelve thousand five hundred, then three"
