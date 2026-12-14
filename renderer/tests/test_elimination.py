"""maths `elimination` (owner, 2026-12-14): rounds over sourced per-country tables, every count from code, and the
number check's second route agrees with it."""
from __future__ import annotations

import pytest

from generator.numbers import _elimination
from renderer.engine.formatting import Money
from renderer.models import maths

TABLES = {
    "pop": {"name": "pop", "unit": "count", "values": {"A": 50, "B": 5, "C": 30, "D": 80}},
    "peak": {"name": "peak", "unit": "m", "values": {"A": 6100, "C": 900, "D": 4000}},
}
M = {"name": "cut", "kind": "elimination", "rounds": [{"table": "pop", "min": 10}, {"table": "peak", "min": 3000},
                                                     {"table": "pop", "min": 60}],
     "picks": {"top": ["peak", "A"]}, "misses": {"close": [2, "C"]}}


def test_rounds_count_players_survivors_and_picks() -> None:
    r = maths.compute([M], Money("USD"), TABLES)["cut"]
    f = r["figures"]
    assert f["start"] == "3"   # B has no peak: only countries with every round's value play
    assert (f["left_1"], f["out_1"], f["left_2"], f["out_2"], f["left_3"]) == ("3", "0", "2", "1", "1")
    assert f["min_2"] == "3,000 m" and f["top"] == "6,100 m" and f["survivors"] == "1" and f["close"] == "2,100 m"
    assert r["series"]["left_3"]["x"] == ["D"] and r["series"]["out_2"]["x"] == ["C"]
    script = {"currency": "USD", "tables": list(TABLES.values())}
    assert all(_elimination(M, script)[f"cut_{k}"] == v for k, v in f.items())


def test_bad_rounds_and_empty_maps_fail() -> None:
    with pytest.raises(ValueError, match="the script carries"):
        maths.compute([{**M, "rounds": [{"table": "gdp", "min": 1}]}], Money("USD"), TABLES)
    with pytest.raises(ValueError, match="no country survives"):
        maths.compute([{**M, "rounds": [{"table": "pop", "min": 1000}]}], Money("USD"), TABLES)
