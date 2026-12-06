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


# rule 3 (owner, 2026-12-06, v-20261206-12): the Earth turns on a globe, and water moves like water
def test_a_spinning_earth_on_a_flat_map_fails_even_with_an_opt_out():
    flat = MAP + 'const Med = () => <WorldMap kind="world" lon0={m.t} hit={m.at("earth")} />;'
    out = life.problems("v", [beat("If Earth stopped spinning, what then?", moment="none: the hook")], {"Med": flat}, verbs=VERBS)
    assert len(out) == 1 and 'kind="globe"' in out[0]
    globe = flat.replace('kind="world"', 'kind="globe"')
    assert life.problems("v", [beat("If Earth stopped spinning, what then?")], {"Med": globe}, verbs=VERBS) == []
    # a figure in braces and an unrelated "turning" are not the planet spinning
    assert life.problems("v", [beat("The world is turning to {fuel} solar.")], {"Med": flat}, verbs=VERBS) == []


def test_moving_water_needs_map_water_or_the_flood_piece():
    band = MAP + 'import { Band } from "./props";\nconst Med = () => <Band hit={m.at("slides")} />;'
    props = 'export const Band = () => <path d="M0 0" />;\nexport const Sea = () => <MapWater k={1} />;\n'
    out = life.problems("v", [beat("So the water slides toward the poles.")], {"Med": band, "props": props}, verbs=VERBS)
    assert len(out) == 1 and "<MapWater>" in out[0]
    # a props helper this beat doesn't use doesn't count; one it uses does
    used = band.replace("<Band", "<Sea")
    assert life.problems("v", [beat("So the water slides toward the poles.")], {"Med": used, "props": props}, verbs=VERBS) == []
    assert life.problems("v", [beat("So the water slides toward the poles.", moment="none: a diagram")], {"Med": band, "props": props}, verbs=VERBS) == []
    still = MAP + 'const Med = () => <MapLabel hit={m.at("sea")} />;'
    assert life.problems("v", [beat("Here is the sea.")], {"Med": still}, verbs=VERBS) == []


def test_map_water_counts_for_the_flood_moment():
    code = MAP + 'const Med = () => <MapWater k={1} hit={m.at("floods")} />;'
    assert life.problems("v", [beat("The basin floods.")], {"Med": code}, verbs={"Flood": ["flood"]}) == []
