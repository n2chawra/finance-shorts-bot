"""Every thing animated its best way (owner, 2026-12-04): the line's map event is drawn, and something acts on a word."""
from renderer import life

VERBS = {"Join": ["join", "merg"], "Squeeze": ["squeez", "shut"], "Rift": ["crack", "split", "zipper"]}
MAP = 'import { WorldMap } from "../../flat/map";\n'


def beat(say, comp="Med", **params):
    return {"id": comp.lower(), "scene": "directed", "say": say, "params": {"component": comp, **params}}


def test_a_stand_in_for_the_lines_event_fails():
    code = MAP + 'const Med = () => <Tag text="SHUT" hit={m.at("shut")} />;'
    out = life.problems("v", [beat("The Mediterranean is squeezed shut.")], {"Med": code}, verbs=VERBS)
    assert len(out) == 1 and "<Squeeze>" in out[0]


def test_the_piece_passes_even_when_props_draw_it():
    code = MAP + 'import { Sea } from "./props";\nconst Med = () => <Sea hit={m.at("shut")} />;'
    props = 'import { Squeeze } from "../../flat/moments";\nexport const Sea = () => <Squeeze k={1} />;'
    assert life.problems("v", [beat("The sea is squeezed shut.")], {"Med": code, "props": props}, verbs=VERBS) == []


def test_opt_out_and_non_map_beats_and_shipped_videos():
    code = MAP + 'const Med = () => <MapPin hit={m.at("shut")} />;'
    assert life.problems("v", [beat("It shut.", moment="none: a door, not the map")], {"Med": code}, verbs=VERBS) == []
    plain = 'const Med = () => <Alive hit={m.at("shut")} />;'
    assert life.problems("v", [beat("The shop shut.")], {"Med": plain}, verbs=VERBS) == []
    assert life.problems("v", [beat("It shut.")], {"Med": MAP}, shipped=True, verbs=VERBS) == []


def test_something_must_act_on_a_word():
    code = MAP + 'const Med = () => <MapLabel k={m.pop(4)} />;'
    out = life.problems("v", [beat("Here is the sea.")], {"Med": code}, verbs=VERBS)
    assert len(out) == 1 and "acts on a spoken word" in out[0]
    assert life.problems("v", [beat("Here is the sea.")], {"Med": code.replace("m.pop(4)", "m.pop(4)} hit={m.at(\"sea\")")}, verbs=VERBS) == []


def test_figures_in_braces_are_not_words():
    assert life.needed_pieces("In {split_year} it moved.", VERBS) == []
    assert life.needed_pieces("Then it cracked open.", VERBS) == [("Rift", "cracked")]
