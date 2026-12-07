import json

from generator.run import load_study_rules, studied_problems

HAVE = {"id": "map-route-trace", "name": "Route trace", "when": "a journey", "how": "trace it", "area": "look",
        "from": [], "kit": {"have": ["MapRoute"], "lack": None}}
LACK = {"id": "rain-sheet", "name": "Rain", "when": "a storm", "how": "rain", "area": "look",
        "from": [], "kit": {"have": [], "lack": "a rain layer"}}


def script(*studied, skip=None):
    s = {"beats": [{"scene": "directed", "params": ({"studied": x} if x else {})} for x in (studied or [None])]}
    if skip is not None:
        s["studied_skip"] = skip
    return s


def test_no_rules_ok():
    assert studied_problems(script(), None) == []


def test_rules_with_have_unused_fails():
    p = studied_problems(script(), [HAVE])
    assert len(p) == 1 and "studied_skip" in p[0]


def test_studied_skip_ok():
    assert studied_problems(script(skip="no journey in this story"), [HAVE]) == []
    assert studied_problems(script(skip="  "), [HAVE]) != []


def test_used_valid_id_ok():
    assert studied_problems(script(None, "map-route-trace"), [HAVE]) == []
    assert studied_problems(script("R-map-route-trace"), [HAVE]) == []


def test_unknown_id_fails():
    p = studied_problems(script("nope"), [HAVE])
    assert len(p) == 1 and "not a rule" in p[0]
    assert studied_problems(script("map-route-trace"), None)


def test_rules_only_lack_ok():
    assert studied_problems(script(), [LACK]) == []


def test_loader(tmp_path):
    assert load_study_rules(tmp_path, "x") is None
    f = tmp_path / "channels" / "x" / "study" / "rules.json"
    f.parent.mkdir(parents=True)
    f.write_text(json.dumps([HAVE]), encoding="utf-8")
    assert load_study_rules(tmp_path, "x") == [HAVE]
