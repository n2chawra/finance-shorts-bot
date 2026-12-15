import json
from pathlib import Path

from generator import planrules
from generator.channels import cpath


def test_map_answer_is_checked_only_where_the_channel_asks(tmp_path: Path) -> None:
    plan = {"topic": {"title": "Why is Gambia so thin?"}}
    assert planrules.check_plan(plan, tmp_path) == []          # no plan-rules.json: nothing asked
    f = cpath(tmp_path, planrules.FILE)
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(json.dumps({"mapAnswer": {"since": "2026-11-21"}}), encoding="utf-8")
    assert "missing" in planrules.check_plan(plan, tmp_path)[0]
    plan["topic"]["map_answer"] = "how the turbine inside the mountain pumps water"
    assert "can't show" in planrules.check_plan(plan, tmp_path)[0]
    plan["topic"]["map_answer"] = "something very interesting happens"
    assert "nothing a map draws" in planrules.check_plan(plan, tmp_path)[0]
    plan["topic"]["map_answer"] = "Senegal wraps round a thin strip along the Gambia river"
    assert planrules.check_plan(plan, tmp_path) == []
    plan["topic"]["map_answer"] = "two rings of borders: the camera pulls out from each country to the nearest coast"
    assert planrules.check_plan(plan, tmp_path) == []


RULES = {"stakes": {"since": "2026-12-16", "formats": {"war_alt_history": "stakes", "war_empires": "how"}}}


def test_alt_history_plan_lists_stakes_not_sizes() -> None:
    # owner, 2026-12-15 (v-20261215-11): the USSR what-if only compared sizes
    plan = {"story": "war_alt_history", "topic": {"title": "What if the Soviet Union never broke up?"}}
    assert "0 stakes" in planrules.stakes_problems(plan, RULES)[0]
    plan["topic"]["stakes"] = ["it would cover more land than the United States and Canada together",
                               "it would be bigger in area than today's Russia by a fifth",
                               "the map would cover two continents from the Baltic to the Pacific"]
    assert "measure size" in planrules.stakes_problems(plan, RULES)[0]
    plan["topic"]["stakes"] = ["its combined army would be the largest standing force in Europe",
                               "it would hold the Black Sea ports of Odesa and Sevastopol",
                               "its oil and gas from Kazakhstan and Azerbaijan would be one supplier",
                               "it would cover more land than the United States and Canada together"]
    assert planrules.stakes_problems(plan, RULES) == []
    assert planrules.stakes_problems({"story": "what_if_world", "topic": {}}, RULES) == []   # other formats: nothing asked


def test_empire_plan_says_how_each_place_was_won() -> None:
    # owner, 2026-12-15 (v-20261215-12): the British Empire Short listed red countries, never how
    plan = {"story": "war_empires", "topic": {"how": [{"place": "India", "how": "it covered a huge area"}]}}
    assert "lists 0 places" in planrules.stakes_problems(plan, RULES)[0]
    plan["topic"]["how"] = [{"place": "India", "how": "the East India Company traded, then ruled after Plassey in 1757"},
                            {"place": "Canada", "how": "won from France in the Seven Years' War, 1763"},
                            {"place": "Australia", "how": "claimed by Cook in 1770 and settled from 1788"}]
    assert planrules.stakes_problems(plan, RULES) == []


def test_script_says_the_how_and_measures_little() -> None:
    plan = {"story": "war_empires", "topic": {"how": [
        {"place": "India", "how": "the East India Company traded, then ruled after Plassey in 1757"},
        {"place": "Canada", "how": "won from France in the Seven Years' War, 1763"},
        {"place": "Australia", "how": "claimed by Cook in 1770 and settled from 1788"}]}}
    good = {"beats": [{"say": "One small island ran a quarter of the world."},
                      {"say": "In India, a trading company came first, then ruled after it won at Plassey."},
                      {"say": "Canada was won from France at the end of the Seven Years' War."},
                      {"say": "Australia was claimed by Cook, then settled by convict ships."},
                      {"say": "At its peak the red covered {fact1}."},
                      {"say": "All of it run from one small island."}]}
    assert planrules.spoken_stakes_problems(plan, good, RULES) == []
    bad = {"beats": [{"say": "One small island ran a quarter of the world."},
                     {"say": "India, all of it."}, {"say": "Canada, coast to coast."},
                     {"say": "Australia covers a whole continent."}, {"say": "The red covered {fact1}."},
                     {"say": "The empire was {x} times its size."}]}
    out = planrules.spoken_stakes_problems(plan, bad, RULES)
    assert sum("never said" in o for o in out) == 3
    assert any("measure size or area" in o for o in out)


def test_script_rule_starts_on_its_day(tmp_path: Path) -> None:
    f = cpath(tmp_path, planrules.FILE)
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(json.dumps(RULES), encoding="utf-8")
    plan = {"story": "war_empires", "topic": {"how": [{"place": "India", "how": "traded then ruled after Plassey"}]}}
    script = {"beats": [{"say": "hook"}, {"say": "India covers a big area"}]}
    assert planrules.check_script("v-20261215-12", plan, script, tmp_path) == []   # made before the rule
    assert planrules.check_script("v-20261216-11", plan, script, tmp_path) != []
