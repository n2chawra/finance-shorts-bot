"""Sourced per-country tables (renderer/timeline/tables.py): a choropleth's values reach Remotion as data through
"@table.<name>", with code-made labels and bins, never typed into a .tsx."""
import json
from pathlib import Path

import pytest

from renderer.timeline import build as tb
from renderer.timeline import tables as tt
from generator.channels import cpath

REPO = Path(__file__).resolve().parents[2]
CHANNEL = "geography-maps-geopolitical-mysteries"
VIDEO = "v-20261208-12"

TABLE = {"name": "leader", "label": "Longest rule, years", "unit": "count", "as_of": "2025-01-01",
         "source": "Example Source", "url": "https://example.org/table",
         "values": {"India": 17, "Canada": 15, "United Kingdom": 11, "United States of America": 12, "Australia": 16,
                    "France": 14, "Brazil": 8, "Japan": 9, "Kenya": 15, "Chile": 6}, "bins": 4}


@pytest.fixture(autouse=True)
def _its_channel(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("CHANNEL", CHANNEL)


def test_a_numeric_table_gets_text_bins_and_rank() -> None:
    out, sources, dates = tt.tables({"tables": [TABLE]}, "USD")
    t = out["leader"]
    assert sources == ["Example Source"] and dates == ["2025-01-01"]
    assert t["text"]["India"] == "17" and t["rank"][0] == "India"
    assert 2 <= len(t["bins"]) <= 4
    assert t["bins"][0]["lo"] == 6 and t["bins"][-1]["hi"] == 17
    assert t["bins"][0]["label"].startswith("under ") and t["bins"][-1]["label"].endswith("+")
    assert all(b["lo"] < b["hi"] for b in t["bins"])


def test_a_category_table_lists_its_words() -> None:
    t = tt.tables({"tables": [{**TABLE, "name": "side", "values": {"India": "left", "France": "right", "Japan": "left"}}]}, "USD")[0]["side"]
    assert t["cats"] == ["left", "right"] and "bins" not in t


@pytest.mark.parametrize("change, error", [
    ({"url": "example.org"}, "source's address"),
    ({"name": "Leader"}, "lower-case id"),
    ({"values": {"India": 3, "France": "left"}}, "all numbers"),
    ({"values": {"India": "left 2"}}, "without digits"),
    ({"bins": 9}, "2 to 7"),
])
def test_a_bad_table_is_refused(change: dict, error: str) -> None:
    with pytest.raises(ValueError, match=error):
        tt.tables({"tables": [{**TABLE, **change}]}, "USD")


def test_an_unknown_country_name_is_refused() -> None:
    if not tt.map_names():
        pytest.skip("world-atlas not installed")
    with pytest.raises(ValueError, match="not a country name"):
        tt.tables({"tables": [{**TABLE, "values": {"USA": 3}}]}, "USD")


def test_a_beat_pulls_the_table_and_the_source_line_names_it() -> None:
    s = json.loads((cpath(REPO, "videos", CHANNEL) / VIDEO / "script.json").read_text(encoding="utf-8"))
    s["tables"] = [TABLE]
    s["beats"][1]["params"] = {**s["beats"][1]["params"], "data": "@table.leader"}
    tb.check_script(s)
    assert tb._resolve(s["beats"][1]["params"], {}, tb._table_results(s, {}), "x")["data"]["text"]["Canada"] == "15"
    _, line = tb._facts(s)
    assert line and "Example Source" in line
    s["beats"][1]["params"]["data"] = "@table.nope"
    with pytest.raises(ValueError, match="no value or series"):
        tb.check_script(s)
