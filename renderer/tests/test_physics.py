"""The physics kit (map experiments, 2026-12-08): countries as rigid cut-outs of their Natural Earth outlines,
rolled down a hill or balanced on a pin at their capital. Deterministic, sensible, and every result reaches the
screen only as a named figure."""
import copy
import json
import math
from pathlib import Path

import pytest

from renderer.models import maths
from renderer.physics import shapes, sim
from renderer.timeline import build as tb

ROLL = {"name": "roll", "kind": "physics", "experiment": "roll", "seed": 4,
        "countries": ["Chile", "France", "Burundi", "Italy"]}
CAPITALS = {"France": [2.35, 48.86], "Spain": [-3.70, 40.42], "Russia": [37.62, 55.75], "Chile": [-70.67, -33.45]}
BALANCE = {"name": "bal", "kind": "physics", "experiment": "balance", "countries": list(CAPITALS), "pins": CAPITALS}


def fresh(m: dict) -> dict:
    sim._cache.clear()
    return sim.run(copy.deepcopy(m))


def test_shapes_come_from_the_repo_and_keep_true_areas() -> None:
    assert shapes.DATA.is_file() and shapes.DATA.parent.name == "physics"
    france = shapes.outline("France")                   # the mainland: metropolitan France, not French Guiana
    assert 520_000 < france.area < 580_000               # km² (Natural Earth's metropolitan France ~ 547,000)
    assert 46 < france.lat0 < 47.5 and 1 < france.lon0 < 3.5
    russia = shapes.outline("Russia")                    # crosses the date line: unwrapped, not torn in two
    assert 14e6 < russia.area < 17.5e6
    assert shapes.natural_earth_name("usa") == "United States of America"
    assert shapes.slug("Bosnia and Herz.") == "bosnia_and_herz"
    with pytest.raises(ValueError, match="Natural Earth"):
        shapes.outline("Atlantis")


def test_every_alias_names_a_real_outline() -> None:
    for alias, name in shapes.ALIASES.items():
        assert name in shapes.names(), alias


def test_roll_is_deterministic() -> None:
    a, b = fresh(ROLL), fresh(ROLL)
    assert json.dumps(a, sort_keys=True) == json.dumps(b, sort_keys=True)
    other = fresh({**ROLL, "jitter_deg": 8, "seed": 5})
    assert other["series"]["track"]["bodies"][0]["poses"] != a["series"]["track"]["bodies"][0]["poses"]


def test_a_round_country_rolls_further_than_chile() -> None:
    r = fresh(ROLL)
    v, f = r["values"], r["figures"]
    assert v["distance_burundi"] > v["distance_chile"]
    assert v["distance_france"] > v["distance_chile"]
    assert v["turns_burundi"] > 1 > v["turns_chile"]         # the round ones roll over and over; Chile just falls
    assert f["winner"] in ("Burundi", "France") and f["rank_1"] == f["winner"]
    assert f["distance_burundi"].endswith(" m") and f["place_" + "burundi"] in ("1st", "2nd")
    assert int(f["bottom"]) == sum(v[f"bottom_{k}"] for k in ("chile", "france", "burundi", "italy"))


def test_roll_track_is_what_the_kit_draws() -> None:
    t = fresh(ROLL)["series"]["track"]
    assert t["kind"] == "physics" and t["experiment"] == "roll" and t["fps"] == 30
    for b in t["bodies"]:
        assert len(b["poses"]) == 3*t["frames"]
        assert all(len(r) >= 3 for r in b["shape"])
        assert sum(len(r) for r in b["shape"]) < 900          # thinned for drawing, so the timeline stays small
    assert len(json.dumps(t)) < 200_000


def test_slowmo_stretches_the_same_experiment() -> None:
    full, half = fresh(ROLL), fresh({**ROLL, "slowmo": 0.5})
    assert half["series"]["track"]["frames"] == 2*full["series"]["track"]["frames"]
    assert half["figures"] == full["figures"]


def test_balance_tips_toward_the_centre_of_mass() -> None:
    r = fresh(BALANCE)
    f, v = r["figures"], r["values"]
    assert f["dir_russia"] == "east"                 # Moscow is far in the west of Russia
    assert f["dir_france"] == "south"                # Paris is in the north
    assert f["verdict_spain"] == "balanced" and f["best"] == "Spain"   # Madrid sits almost on Spain's middle
    assert f["worst"] == "Russia" and v["offset_russia"] > 2000
    assert f["offset_russia"].endswith(" km")
    t = {b["name"]: b for b in r["series"]["track"]["bodies"]}
    assert t["Spain"]["tilt"][-1] == 0 and t["France"]["tilt"][-1] == pytest.approx(t["France"]["tiltMax"], abs=1e-3)
    assert 0 < t["France"]["tiltMax"] < math.pi/2
    assert math.cos(t["Russia"]["dir"]) > 0.9         # east, in the track too


def test_inputs_are_checked() -> None:
    with pytest.raises(ValueError, match="experiment"):
        fresh({**ROLL, "experiment": "fly"})
    with pytest.raises(ValueError, match="slope_deg"):
        fresh({**ROLL, "slope_deg": 89})
    with pytest.raises(ValueError, match="pins"):
        fresh({**BALANCE, "pins": {"France": [2.35, 48.86]}})
    with pytest.raises(ValueError, match="needs"):
        maths.compute([{"name": "x", "kind": "physics", "experiment": "roll"}])


def script() -> dict:
    say = [("intro", "Every country cut out the same size, on one hill. Go!", "go"),
           ("race", "{roll_winner} rolls all the way, {roll_distance_burundi}, while Chile just falls over.", "falls")]
    return {
        "template": "short_story", "format": "short", "seed": 7, "currency": "USD",
        "maths": [ROLL],
        "beats": [{"id": i, "scene": "directed", "say": s, "events": {e: {"word": e}},
                   "params": {"component": "Race", "place": "a grass hill", "sim": "@roll.track", **({"simStart": e} if i == "intro" else {}),
                              "camera": [{"sec": 0, "size": "wide"}, {"at": e, "size": "medium"}],
                              "moments": [{"at": e, "what": "the countries let go"}],
                              "fig": {"winner": "{roll_winner}", "far": "{roll_distance_burundi}"}}}
                  for i, s, e in say],
    }


def test_a_script_places_results_only_through_placeholders(tmp_path: Path) -> None:
    s = script()
    checked = tb.check_script(s)
    assert checked["figures"]["roll_winner"] in ("Burundi", "France")
    bad = copy.deepcopy(s)
    bad["beats"][1]["say"] = "Burundi rolls 6.9 m."
    with pytest.raises(ValueError, match="typed number"):
        tb.check_script(bad)
    tl = tb.build(s, tmp_path, voice="estimate")
    b0, b1 = tl["beats"]
    assert b0["params"]["sim"]["kind"] == "physics" and b0["params"]["fig"]["winner"] == checked["figures"]["roll_winner"]
    # the experiment starts on "go" in the first beat and runs on into the next
    assert b0["params"]["simAt"] == pytest.approx(b0["events"]["go"]*tl["tempo"], abs=0.01)
    assert b1["params"]["simAt"] == pytest.approx((b0["from"] + b0["events"]["go"] - b1["from"])*tl["tempo"], abs=0.01)
    assert b1["params"]["simAt"] < 0
