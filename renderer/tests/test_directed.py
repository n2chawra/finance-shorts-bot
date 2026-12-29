"""Directed beats (owner, 2026-11-13: the flat 2D remake is how new videos are made): the script
says where each line happens, its shot sizes and its moments; the craft gates read them; a video's own
code draws them on the flat kit with no figure typed into it."""
import json
from pathlib import Path

import pytest

from renderer import craft, remotion
from renderer.timeline import build as tb

# a shipped directed Short (22 Nov) stands in for an approved reference
CHANNEL = "how-your-house-works"   # draws on the flat kit
REFERENCE = Path(__file__).parent / "fixtures" / "directed_short.json"


@pytest.fixture(autouse=True)
def _its_channel(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("CHANNEL", CHANNEL)


def reference() -> dict:
    return json.loads(REFERENCE.read_text(encoding="utf-8"))


def test_the_reference_script_passes_the_checks() -> None:
    s = reference()
    assert all(b["scene"] == "directed" for b in s["beats"])
    out = tb.check_script(s)
    assert [b["scene"] for b in out["beats"]] == ["directed"] * len(s["beats"])


@pytest.mark.parametrize("change, error", [
    ({"component": "vault"}, "params.component"),
    ({"place": ""}, "params.place"),
    ({"camera": [{"sec": 0, "size": "huge"}]}, "has a size"),
    ({"camera": [{"at": "nowhere", "size": "close"}]}, "not one of this beat's events"),
    ({"moments": []}, "params.moments"),
    ({"moments": [{"at": "nowhere", "what": "x"}]}, "not one of this beat's events"),
    ({"moments": [{"at": ["kept"], "what": "x"}]}, "not one of this beat's events"),   # was a TypeError (2026-11-14)
    ({"moments": [{"what": "x"}]}, "not one of this beat's events"),
])
def test_a_directed_beat_names_its_component_place_sizes_and_moments(change: dict, error: str) -> None:
    s = reference()
    s["beats"][1]["params"] = {**s["beats"][1]["params"], **change}
    with pytest.raises(ValueError, match=error):
        tb.check_script(s)


def tl_of(beats: list[dict], seconds: float = 30) -> dict:
    return {"format": "short", "fps": 30, "durationInFrames": int(seconds * 30), "beats": beats}


def directed(i: int, size: str, place: str, sec: float, frames: int = 120, moments: list[dict] | None = None) -> dict:
    return {"id": f"d{i}", "scene": "directed", "from": int(sec * 30), "frames": frames, "events": {"w": 30, "x": 60},
            "params": {"component": f"Shot{i}", "place": place, "camera": [{"sec": 0, "size": size}],
                       "moments": moments if moments is not None else [{"at": "w", "what": "a"}, {"at": "x", "what": "b"}], "things": [f"thing{i}"]}}


def test_directed_beats_count_as_composed_shots_and_their_places_as_sets() -> None:
    varied = [directed(0, "close", "living room", 0), directed(1, "wide", "film set", 4), directed(2, "close", "vault", 8),
              directed(3, "wide", "city", 12), directed(4, "medium", "harbour", 16), directed(5, "close", "studio lot", 20)]
    assert craft.shot_problems(tl_of(varied)) == []
    same = [directed(i, "medium", "vault", i * 4) for i in range(7)]
    problems = craft.shot_problems(tl_of(same))
    assert any("set 'vault'" in p for p in problems) and any("shot sizes" in p for p in problems)


def test_a_directed_beat_with_long_gaps_between_its_moments_fails() -> None:
    lazy = directed(0, "close", "vault", 0, frames=300, moments=[{"at": "w", "what": "the door opens"}])
    assert any("nothing new on screen" in p for p in craft.picture_problems(tl_of([lazy], 10)))
    busy = directed(0, "close", "vault", 0, frames=90)
    assert craft.picture_problems(tl_of([busy], 3)) == []


def test_places_are_not_the_last_videos_places_again() -> None:
    mine = tl_of([directed(i, "close", p, i * 4) for i, p in enumerate(["vault", "harbour", "film set", "city"])])
    theirs = tl_of([directed(i, "close", p, i * 4) for i, p in enumerate(["vault", "harbour", "film set", "desert"])])
    assert any("places were in" in p for p in craft.prop_problems(mine, [("v-old", theirs)]))
    fresh = tl_of([directed(i, "close", p, i * 4) for i, p in enumerate(["casino", "airport", "farm", "garage"])])
    assert not any("places were in" in p for p in craft.prop_problems(fresh, [("v-old", theirs)]))
    # a repeat fails the video (every video must be unique), it is not a note
    assert any(p.startswith(tuple("0123456789")) for p in craft.prop_problems(mine, [("v-old", theirs)]) if "places were in" in p)


def test_a_video_never_copies_the_reference_videos_places(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(craft, "reference_scripts", lambda skip="": [("v-reference", reference())])
    ref = [b["params"]["place"] for b in reference()["beats"]]
    flat = list(dict.fromkeys(x for p in ref for x in ([p] if isinstance(p, str) else p)))
    copy = tl_of([directed(i, "close", p, i * 4) for i, p in enumerate(flat[:5])])
    assert any("places were in v-reference" in p for p in craft.prop_problems(copy, []))
    own = tl_of([directed(i, "close", p, i * 4) for i, p in enumerate(["a stadium", "a locker room", "a bank lobby", "a jet"])])
    assert not any("v-reference" in p for p in craft.prop_problems(own, []))


@pytest.fixture
def tree(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    monkeypatch.setattr(remotion, "REMOTION", tmp_path / "remotion")     # no node_modules: the type-check is skipped
    (tmp_path / "remotion" / "src" / "videos" / "v-test").mkdir(parents=True)
    (tmp_path / "videos" / "v-test").mkdir(parents=True)
    return tmp_path


def code(tree: Path, name: str, body: str) -> None:
    (tree / "remotion" / "src" / "videos" / "v-test" / f"{name}.tsx").write_text(body, encoding="utf-8")


OK = ('import React from "react";\nimport type { SceneProps } from "../../scenes/kit";\nimport { Stage, Txt, motion } from "../../flat/kit";\n'
      'import { Char } from "../../flat/cast";\n'
      'const Vault: React.FC<SceneProps> = (p) => { const m = motion(p); const fig = (p.beat.params as { fig?: { kept?: string } }).fig?.kept ?? "";\n'
      '  return <Stage p={p} bg="#000"><path d="M 470 1260 L 470 1080" /><Txt x={1} y={2} size={90} fill="#fff">{fig}</Txt>'
      '<Char x={540} y={1800} s={300} face="smirk" /></Stage>; };\nexport default Vault;\n')


def test_a_directed_beat_on_the_flat_kit_passes(tree: Path) -> None:
    code(tree, "Vault", OK)
    assert remotion.custom_problems("v-test") == []


def test_a_figure_typed_into_the_code_fails(tree: Path) -> None:
    code(tree, "Vault", OK.replace("{fig}", "$11B"))
    assert any("figure typed into the code" in p for p in remotion.custom_problems("v-test"))
    code(tree, "Vault", OK.replace("{fig}", "325M paid memberships"))
    assert any("figure typed into the code" in p for p in remotion.custom_problems("v-test"))


def test_every_directed_beat_needs_its_file(tree: Path) -> None:
    code(tree, "Vault", OK)
    script = {"beats": [{"id": "a", "scene": "directed", "params": {"component": "Vault"}},
                        {"id": "b", "scene": "directed", "params": {"component": "Harbour"}}]}
    (tree / "videos" / "v-test" / "script.json").write_text(json.dumps(script), encoding="utf-8")
    problems = remotion.custom_problems("v-test")
    assert any("Harbour.tsx" in p for p in problems) and not any("Vault.tsx" in p for p in problems)


# ---- directed beats sound their own moments (owner, 2026-11-20, geography v-20261120-05)
def test_directed_cues_follow_the_moments_and_the_channel_sounds():
    from pathlib import Path
    from renderer.timeline.build import DIRECTED_MAX_PER_BEAT, auto_directed, directed_cues
    params = {"moments": [{"at": "a", "what": "pins pop up on every continent"},
                          {"at": "b", "what": "a truck drives to the port"},
                          {"at": "c", "what": "the board stamps on"}],
              "camera": [{"sec": 0, "size": "wide"}, {"at": "b", "size": "close"}]}
    events = {"a": 0, "b": 30, "c": 60}
    general = directed_cues(params, events, 1.0)
    assert [s["kind"] for _, s in general] == ["pop", "whoosh"][:DIRECTED_MAX_PER_BEAT]
    assert general[0][0] == 1.0 and all(s["at"] == "auto" for _, s in general)
    maps = directed_cues(params, events, 0.0, ["scribble", "paper", "pin", "pin-high", "thud", "chime"])
    assert [s["kind"] for _, s in maps] == ["pin", "paper"]
    # a channel without any fitting sound gets nothing rather than another channel's sounds
    assert directed_cues(params, events, 0.0, ["groan"]) == []
    # never closer than the minimum gap, never more than the cap
    crowd = {"moments": [{"at": k, "what": "a pin lands"} for k in "abcdef"]}
    many = directed_cues(crowd, {k: i*3 for i, k in enumerate("abcdef")}, 0.0)
    assert len(many) <= DIRECTED_MAX_PER_BEAT
    assert all(b[0] - a[0] >= 0.8 - 1e-9 for a, b in zip(many, many[1:]))
    # published videos re-render as they were
    assert not auto_directed(Path("videos/v-20261120-05")) and auto_directed(Path("videos/v-20261122-01"))
    assert auto_directed(Path("/tmp/anything"))


def test_a_documentary_videos_places_are_not_the_last_videos_places_again() -> None:
    """The documentary kit's beats are `doc`, not `directed` (look.engine "doc"); their places count the same
    (auditor 2026-11-24: Craze & Crash videos were never checked against the last videos' places)."""
    def doc(places: list[str]) -> dict:
        beats = [directed(i, "close", p, i * 4) for i, p in enumerate(places)]
        return tl_of([{**b, "scene": "doc"} for b in beats])
    mine = doc(["a toyota badge on a grille", "toyota's head office", "a mercedes s-class", "a dealer forecourt"])
    theirs = doc(["a toyota badge on a grille", "toyota's head office", "a mercedes s-class", "a test track"])
    assert any("places were in" in p for p in craft.prop_problems(mine, [("v-old", theirs)]))
    fresh = doc(["a krispy kreme shop", "a delivery truck", "a neon sign in atlanta", "a sec filing"])
    assert not any("places were in" in p for p in craft.prop_problems(fresh, [("v-old", theirs)]))


def test_the_directors_prose_may_name_a_model_but_labels_may_not_type_a_figure() -> None:
    """`place` and a moment's `what` are never drawn: a model name there ("Boeing 737") is not a typed figure."""
    from renderer.timeline.build import _resolve
    params = {"place": "high over the Pacific, the Aloha Boeing 737 above the clouds",
              "moments": [{"at": "seam", "what": "the Chapter 11 mark lands"}], "fig": ["{amount}"]}
    out = _resolve(params, {"amount": "6 km"}, {}, "beat 'hook'.params")
    assert out["place"].endswith("737 above the clouds") and out["fig"] == ["6 km"]
    with pytest.raises(ValueError, match="typed number"):
        _resolve({**params, "label": "737 SEATS"}, {"amount": "6 km"}, {}, "beat 'hook'.params")
    # the model's published source (director rule 16, owner 2026-12-08) is prose too
    assert _resolve({**params, "ref": "NVIDIA GB200 NVL72 datasheet"}, {"amount": "6 km"}, {}, "b")["ref"].endswith("NVL72 datasheet")


def test_a_studied_rule_id_with_a_digit_is_not_a_typed_figure() -> None:
    """`params.studied` names a study rule ("exploded-3d-assembly"); it is never drawn (How Tech, 2026-12-25: beats
    failed the number check on it). A label typing a figure still fails."""
    from renderer.timeline.build import _resolve
    for rid in ("exploded-3d-assembly", "3d-cutaway-building-assembly", "R-synced-3d-assembly", "x-ray-opacity-reveal"):
        assert _resolve({"studied": rid, "fig": ["{amount}"]}, {"amount": "6 km"}, {}, "beat 'shafts'.params")["studied"] == rid
    with pytest.raises(ValueError, match="typed number"):
        _resolve({"studied": "exploded-3d-assembly", "label": "3 PARTS"}, {}, {}, "beat 'shafts'.params")
    with pytest.raises(ValueError, match="typed number"):
        _resolve({"studied": "2 parts slide out"}, {}, {}, "beat 'shafts'.params")


def test_filler_moments_never_count_as_something_new() -> None:
    # owner, 2026-12-08 (How Tech, L-20261208-21): 299 "accent" moments met the picture gap with a glint on a word
    filler = [{"at": "w", "do": "accent", "what": "the part in view lights briefly as 'and' is said"},
              {"at": "x", "what": "the part in view lights briefly as 'stand' is said"}]
    frames = int((craft.visual_gap() + 0.5) * 30)          # one moment each second would pass; fillers don't count
    lazy = directed(0, "close", "vault", 0, frames=frames, moments=filler)
    problems = craft.picture_problems(tl_of([lazy], frames / 30))
    assert any("nothing new on screen" in p for p in problems)
    assert any("fillers" in p for p in problems)
    real = directed(0, "close", "vault", 0, frames=frames, moments=[{"at": "w", "what": "the door opens"}, {"at": "x", "what": "the lamp swings"}])
    real["events"] = {"w": frames // 3, "x": 2 * frames // 3}
    assert craft.picture_problems(tl_of([real], frames / 30)) == []
    assert craft.is_filler({"do": "glint"}) and not craft.is_filler({"do": "open", "what": "the lid opens as the line says open"})


def test_a_long_video_needs_a_real_change_at_least_every_three_seconds() -> None:
    gap = craft.visual_gap("long")
    assert gap >= craft.LONG_REAL_GAP
    frames = int((gap + 1.5) * 30)
    one = directed(0, "close", "vault", 0, frames=frames, moments=[{"at": "w", "what": "the door opens"}])
    one["events"] = {"w": 30}
    assert any("nothing new on screen" in p for p in craft.picture_problems({**tl_of([one], frames / 30), "format": "long"}))
    two = directed(0, "close", "vault", 0, frames=frames, moments=[{"at": "w", "what": "the door opens"}, {"at": "x", "what": "the lamp swings"}])
    two["events"] = {"w": frames // 3, "x": 2 * frames // 3}
    assert craft.picture_problems({**tl_of([two], frames / 30), "format": "long"}) == []


def test_a_long_videos_pictures_keep_up_with_its_words() -> None:
    # owner, 2026-12-09 (Geography, L-20261209-11): "animation was very less than the words spoken"; it met the 3 s gap
    # with one real change every 3.7 words, where the channel's Shorts change every ~2
    def spoken(i: int, n_words: int, moments: list[dict]) -> dict:
        b = directed(i, "medium", f"place{i}", i * 4, moments=moments)
        b["voice"] = {"start": 0, "words": [{"w": "word", "s": k * 0.3, "e": k * 0.3 + 0.25} for k in range(n_words)]}
        return b
    two = [{"at": "w", "what": "troops march to the river"}, {"at": "x", "what": "the line moves south"}]
    slow = {**tl_of([spoken(i, 12, two) for i in range(8)], 32), "format": "long"}        # 96 words, 16 moments: 6 each
    assert any("fall behind the words" in p for p in craft.pace_problems(slow))
    four = two + [{"at": "w", "what": "a flag comes down"}, {"at": "x", "what": "money changes hands"}]
    assert craft.pace_problems({**slow, "beats": [spoken(i, 12, four) for i in range(8)]}) == []   # 3 words each
    glints = two + [{"at": "w", "do": "accent", "what": "x"}, {"at": "x", "do": "glint", "what": "y"}]
    assert craft.pace_problems({**slow, "beats": [spoken(i, 12, glints) for i in range(8)]})       # fillers don't count
    assert craft.pace_problems({**slow, "format": "short"}) == []                                   # Shorts keep their own gap


def test_a_long_video_is_not_the_same_marks_again_and_again() -> None:
    # owner, 2026-12-11 (Geography, L-20261211-11): "just same animation getting repeated again and again"; 54% of its
    # moments were fills, pins, labels and arrows on a still map, where the channel's Shorts are ~36%
    marks = [{"at": "w", "what": "Poland lights up red"}, {"at": "x", "what": "a Warsaw pin drops"},
             {"at": "w", "what": "a POLAND label lands"}]
    acts = [{"at": "w", "what": "troops march west"}, {"at": "x", "what": "a ship sails into Gdańsk"},
            {"at": "w", "what": "a signer signs the treaty"}]
    beats = [directed(i, "medium", f"place{i}", i * 4, moments=marks + acts[:1]) for i in range(12)]   # 75% marks
    long = {**tl_of(beats, 48), "format": "long"}
    assert any("same marks" in p for p in craft.repeat_problems(long))
    assert craft.repeat_problems({**long, "beats": [directed(i, "medium", f"place{i}", i * 4, moments=marks[:1] + acts) for i in range(12)]}) == []
    assert craft.repeat_problems({**long, "format": "short"}) == []                                 # Shorts are judged by the animator
    assert craft.is_mark({"what": "the Oder draws itself north"}) and not craft.is_mark({"what": "the crowd cheers"})


def test_a_moment_without_at_says_what_it_got_and_which_words_it_may_name() -> None:
    """2026-12-22: "moment at None is not one of this beat's events" hit 5 videos in two weeks; the note now
    names the keys the moment had (a `sec` instead of `at`) and the beat's events to pick from."""
    s = reference()
    events = list(s["beats"][1]["events"])
    s["beats"][1]["params"] = {**s["beats"][1]["params"], "moments": [{"sec": 1.2, "what": "the door opens"}]}
    with pytest.raises(ValueError) as e:
        tb.check_script(s)
    msg = str(e.value)
    assert "None" not in msg and "keys sec, what" in msg and "the door opens" in msg
    assert all(ev in msg for ev in events)
