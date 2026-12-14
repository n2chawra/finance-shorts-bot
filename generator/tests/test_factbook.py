"""generator/factbook.py: per-country tables from the Factbook mirror (owner, 2026-12-14: long topics sat blocked
because the routines can't reach cia.gov; this makes the tables in code, so it never happens again)."""
from __future__ import annotations

import json
from pathlib import Path

from generator import factbook


def _entry(name: str, **geo) -> dict:
    return {"Government": {"Country name": {"conventional short form": {"text": name}}}, "Geography": geo}


def _mirror(tmp: Path) -> Path:
    (tmp/".git").mkdir(parents=True)
    (tmp/"asia").mkdir()
    (tmp/"europe").mkdir()
    (tmp/"oceans").mkdir()
    china = _entry("China", **{"Land boundaries": {"total": {"text": "22,457 km"}, "border countries": {"text":
        "Afghanistan 91 km; India 2,659 km; Russia (northeast) 4,133 km and Russia (northwest) 46 km; Vietnam 1,297 km"}},
        "Coastline": {"text": "14,500 km"}, "Elevation": {"highest point": {"text": "Mount Everest 8,849 m"}}})
    swiss = _entry("Switzerland", **{"Land boundaries": {"total": {"text": "1,770 km"}, "border countries": {"text":
        "Austria 158 km; France 525 km; Italy 698 km; Liechtenstein 41 km; Germany 362 km"}},
        "Coastline": {"text": "0 km (landlocked)"}, "Area": {"total ": {"text": "41,277 sq km"}},
        "Elevation": {"highest point": {"text": "Dufourspitze 4,634"}}})
    japan = _entry("Japan", **{"Land boundaries": {"total": {"text": "0 km"}}, "Coastline": {"text": "29,751 km"}})
    burma = _entry("Burma", **{"Coastline": {"text": "1,930 km"}})
    bermuda = _entry("Bermuda", **{"Coastline": {"text": "103 km"}})
    bermuda["Government"]["Dependency status"] = {"text": "overseas territory of the UK"}
    for d, n, e in [("asia", "ch", china), ("europe", "sz", swiss), ("asia", "ja", japan), ("asia", "bm", burma),
                    ("europe", "bd", bermuda), ("oceans", "xo", _entry("Indian Ocean", Coastline={"text": "66,526 km"}))]:
        (tmp/d/f"{n}.json").write_text(json.dumps(e), encoding="utf-8")
    return tmp


def test_neighbours_are_counted_once_each() -> None:
    assert factbook.neighbour_names("India 2,659 km; Russia (northeast) 4,133 km and Russia (northwest) 46 km") == ["India", "Russia"]


def test_tables_parse_counts_landlocked_islands_and_aliases(tmp_path: Path) -> None:
    m = _mirror(tmp_path)
    nb = factbook.table("neighbours", m)
    assert nb["values"]["China"] == 4 and nb["values"]["Switzerland"] == 5 and nb["values"]["Japan"] == 0
    coast = factbook.table("coastline", m)
    assert coast["values"]["Switzerland"] == 0 and coast["values"]["Myanmar"] == 1930   # Burma -> the map's name
    assert "Bermuda" not in coast["values"] and "Indian Ocean" not in coast["values"]   # dependencies, oceans out
    assert factbook.table("land_border", m)["values"]["China"] == 22457
    hp = factbook.table("highest_point", m)["values"]
    assert hp["China"] == 8849 and hp["Switzerland"] == 4634   # a height written without its unit still counts
    for t in (nb, coast):
        assert t["url"].startswith("https://www.cia.gov/the-world-factbook/") and t["source"] and t["as_of"]


def test_fill_writes_values_and_drops_the_shapes_entry(tmp_path: Path) -> None:
    m = _mirror(tmp_path)
    topics = [{"id": "x", "sources": [], "tables": [
        {"factbook": "coastline", "name": "coast", "what": "coastline"},
        {"what": "country shapes", "url": "https://www.naturalearthdata.com/downloads/10m/"}]}]
    done = factbook.fill(topics, cache=m)
    tabs = topics[0]["tables"]
    assert len(done) == 1 and len(tabs) == 1 and tabs[0]["name"] == "coast" and tabs[0]["values"]["Japan"] == 29751
    assert tabs[0]["url"] in topics[0]["sources"]
    from renderer.timeline.tables import TABLE_KEYS
    assert all(k in tabs[0] for k in TABLE_KEYS)
