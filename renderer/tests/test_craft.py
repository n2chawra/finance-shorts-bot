"""Craft gates (renderer/craft.py): a templated-looking video fails, a full, changing one passes."""
from pathlib import Path

import numpy as np
from PIL import Image

from renderer import craft

REPO = Path(__file__).resolve().parents[2]


def flat(color=(230, 220, 200)) -> Image.Image:
    return Image.new("RGB", (540, 960), color)


def busy(seed: int) -> Image.Image:
    rng = np.random.default_rng(seed)
    return Image.fromarray(rng.integers(0, 255, (960, 540, 3), dtype=np.uint8))


def save(tmp: Path, imgs: list[Image.Image]) -> list[Path]:
    out = []
    for i, im in enumerate(imgs):
        p = tmp / f"f{i * 150:05d}.jpg"
        im.save(p)
        out.append(p)
    return out


def test_a_flat_still_is_empty_and_a_busy_one_is_not() -> None:
    assert craft.empty_share(flat()) > 0.95
    assert craft.empty_share(busy(1)) < 0.05


def test_mostly_empty_or_repeated_stills_fail(tmp_path: Path) -> None:
    assert any("mostly empty" in p for p in craft.frame_problems(save(tmp_path, [flat()] * 4 + [busy(i) for i in range(4)])))
    (tmp_path / "b").mkdir()
    same = craft.frame_problems(save(tmp_path / "b", [busy(7)] * 6))
    assert any("look the same" in p for p in same)
    (tmp_path / "c").mkdir()
    assert craft.frame_problems(save(tmp_path / "c", [busy(i) for i in range(8)])) == []


def tl(beats: list[dict], fmt: str = "short", seconds: float = 30) -> dict:
    return {"format": fmt, "fps": 30, "durationInFrames": int(seconds * 30), "beats": beats}


def shot(i: int, size: str, set_: str, sec: float) -> dict:
    return {"id": f"b{i}", "scene": "shot", "from": int(sec * 30), "params": {"set": set_, "camera": [{"size": size}]}}


def test_a_varied_shot_list_passes() -> None:
    beats = [shot(0, "medium", "flat", 0), shot(1, "close", "bank", 4), shot(2, "wide", "penthouse", 8),
             shot(3, "medium", "vault", 12), shot(4, "extreme", "flat", 16), shot(5, "wide", "market", 20), shot(6, "close", "office", 25)]
    assert craft.shot_problems(tl(beats)) == []


def test_old_layouts_one_size_and_one_set_fail() -> None:
    old = [{"id": f"o{i}", "scene": "stage", "from": i * 120, "params": {}} for i in range(6)]
    assert any("composed shots" in p for p in craft.shot_problems(tl(old)))
    same = [shot(i, "medium", "flat", i * 4) for i in range(7)]
    problems = craft.shot_problems(tl(same))
    assert any("shot sizes" in p for p in problems) and any("four shots in a row" in p for p in problems)
    assert any("in a row" in p and "set" in p for p in problems) and any("without a close" in p for p in problems)


def test_cover_gate_flags_the_same_layout_with_new_words(tmp_path: Path):
    from PIL import ImageDraw
    from renderer.craft import cover_problems

    def cover(name: str, words: str, flip: bool = False) -> Path:
        img = Image.new("RGB", (1080, 1920), (20, 30, 60))
        d = ImageDraw.Draw(img)
        d.rectangle((0, 1100, 1080, 1920), fill=(230, 180, 40))          # the layout: a dark sky over a gold ground
        d.ellipse((300, 500, 780, 980), fill=(200, 60, 50))               # one big thing in the middle
        d.text((80, 200), words, fill=(255, 255, 255))                    # the words change
        if flip:
            img = img.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
        img.save(tmp_path / name)
        return tmp_path / name
    first, second, third = cover("a.png", "WHY IT COST $5"), cover("b.png", "HOW IT MADE $9"), cover("c.png", "WHY", flip=True)
    same = cover_problems(second, [("v-20261023-01", first)])
    assert same and "v-20261023-01" in same[0]
    assert cover_problems(third, [("v-20261023-01", first)]) == []


def _build_tl(actions, words, gap_beat_frames=90):
    return {"fps": 30, "beats": [{"id": "b", "scene": "build", "frames": gap_beat_frames, "params": {
        "items": [{"id": "hen", "prop": "hen"}, {"id": "jar", "prop": "jar", "label": "Savings"}], "actions": actions},
        "events": {"hen": 15, "jar": 45}, "voice": {"start": 0, "words": words}}]}


def test_actions_must_show_what_is_said():
    words = [{"w": "The", "s": 0.3, "e": 0.4}, {"w": "hen", "s": 0.5, "e": 0.7}, {"w": "lays", "s": 0.8, "e": 1.0}]
    ok = _build_tl([{"at": "hen", "do": "enter", "target": "hen"}], words)
    assert not any("actions show" in p for p in craft.picture_problems(ok))
    bad = _build_tl([{"at": "hen", "do": "enter", "target": "jar"}], words)
    assert any("actions show" in p for p in craft.picture_problems(bad))


def test_a_flow_lands_on_the_word_that_names_where_the_money_goes():
    # money-travels-not-pops: "flow" sends notes from its target to `to`; saying the destination counts
    words = [{"w": "into", "s": 1.2, "e": 1.4}, {"w": "savings", "s": 1.5, "e": 1.9}]
    ok = _build_tl([{"at": "jar", "do": "flow", "target": "hen", "to": "jar"}], words)
    assert not any("actions show" in p for p in craft.picture_problems(ok))
    bad = _build_tl([{"at": "jar", "do": "flow", "target": "hen", "to": "hen"}], words)
    assert any("actions show" in p for p in craft.picture_problems(bad))


def test_a_long_still_stretch_fails():
    tl = _build_tl([{"at": "hen", "do": "enter", "target": "hen"}], [], gap_beat_frames=150)
    assert any("nothing new on screen" in p for p in craft.picture_problems(tl))


def test_props_must_be_the_videos_own():
    def tl(props):
        return {"beats": [{"scene": "build", "params": {"items": [{"id": p, "prop": p} for p in props]}}]}
    mine = [f"thing{c}" for c in "abcdefgh"]
    assert craft.prop_problems(tl(mine), [("v-old", tl(["other"]))]) == []
    assert any("were in v-old" in p for p in craft.prop_problems(tl(mine), [("v-old", tl(mine[:5]))]))
    assert any("props of its own" in p for p in craft.prop_problems(tl(mine[:3]), []))


def test_long_videos_mix_their_devices():
    def tl(kinds):
        return {"format": "long", "beats": [{"scene": k} for k in kinds]}
    assert craft.device_problems(tl(["build", "framework", "stats", "type", "case", "journey", "build"])) == []
    one_look = craft.device_problems(tl(["stats"] * 4 + ["build", "type"]))
    assert any("kinds of scene" in p for p in one_look) and any("in a row" in p for p in one_look)
    assert any("composed beats" in p for p in craft.device_problems(tl(["type", "build", "type", "case", "type", "build", "type", "stats"])))


def test_directed_long_videos_are_judged_by_component():
    """Every beat is directed (owner, 2026-11-13): the scene name said 'only 1 kind, 4 in a row' on every long
    video (proposal tech-long-device-note-blind). A component is the device; only a long run of one repeats."""
    def tl(comps, secs=8):
        return {"format": "long", "fps": 30, "beats": [{"id": f"b{i}", "scene": "directed", "frames": secs * 30,
                                                        "params": {"component": c}} for i, c in enumerate(comps)]}
    varied = ["Fab", "Plasma", "Plasma", "Plasma", "Plasma", "Mirrors", "Mask", "Wafer", "Route", "Fab"]
    assert craft.device_problems(tl(varied)) == []   # four Plasma beats (32 s) in a row are not a repeat
    long_run = craft.device_problems(tl(["Fab", "Route"] + ["Mirrors"] * 9 + ["Mask", "Wafer", "Route", "Fab"]))
    assert any("Mirrors draws 72 s in a row" in p for p in long_run)
    assert any("composed beats" in p for p in craft.device_problems(tl(["Sky"] * 5 + ["Sea", "Fab", "Mask"], secs=4)))


def _board_tl(dos_per_beat: list[list[str]]) -> dict:
    return {"fps": 30, "beats": [{"id": f"b{i}", "scene": "board", "params": {"actions": [{"do": d} for d in dos]}}
                                 for i, dos in enumerate(dos_per_beat)]}


def test_mark_problems_flags_a_board_video_of_glows_and_stamps():
    # v-20261103-03 (owner: "same stuff coming"): 71% marks
    tl = _board_tl([["glow", "stamp", "bubble"], ["glow", "stamp", "grow"], ["bubble", "cross", "stamp"], ["glow", "bubble", "enter"]])
    probs = craft.mark_problems(tl)
    assert probs and "only mark" in probs[0] and "enters" in probs[0]


def test_mark_problems_passes_a_board_video_that_changes_the_picture():
    tl = _board_tl([["enter", "glow", "flow"], ["swap", "stamp", "doc"], ["bubble", "multiply", "grow"], ["glow", "bars", "stamp"]])
    assert craft.mark_problems(tl) == []
    assert craft.mark_problems(_board_tl([["glow"], ["glow"]])) == []   # fewer than three boards: not a board video


def _stage_tl(items: list[dict], actions: list[dict], fmt: str = "short") -> dict:
    return {"format": fmt, "beats": [{"id": "b1", "scene": "build", "params": {"items": items, "actions": actions}}]}


def test_stage_problems_flags_the_ronaldo_build_beat():
    # v-20261111-01 'day' (owner 2026-11-11: no glow, poor pile growth, everything small in the middle)
    items = [{"id": "week", "size": 0.22}, {"id": "pile", "size": 0.2}, {"id": "he", "size": 0.2}, {"id": "ball", "size": 0.12}]
    acts = [{"do": "glow", "target": "pile"}, {"do": "grow", "target": "pile", "scale": 1.1}]
    probs = " | ".join(craft.stage_problems(_stage_tl(items, acts)))
    assert "4 things" in probs and "no thing is big" in probs and "barely shows" in probs and "no glow" in probs


def test_stage_problems_passes_one_big_hero():
    items = [{"id": "pile", "size": 0.32}, {"id": "week", "size": 0.2}]
    acts = [{"do": "enter", "target": "week"}, {"do": "flow", "target": "week", "to": "pile"}, {"do": "grow", "target": "pile", "scale": 1.5}]
    assert craft.stage_problems(_stage_tl(items, acts)) == []
    # a long video's build beat keeps its own sizes; a glow still fails it
    assert craft.stage_problems(_stage_tl([{"id": "a", "size": 0.1}] * 5, [], "long")) == []
    assert craft.stage_problems(_stage_tl([{"id": "a"}], [{"do": "glow", "target": "a"}], "long"))


def _dir_beat(i: int, sizes: list[str], seconds: float) -> dict:
    """A directed beat whose camera changes size on words spread evenly over `seconds`."""
    step = seconds / max(1, len(sizes))
    cam = [{"sec": 0, "size": sizes[0]}] + [{"at": f"w{k}", "size": s} for k, s in enumerate(sizes[1:], 1)]
    return {"id": f"b{i}", "scene": "directed", "frames": int(seconds * 30), "params": {"camera": cam},
            "events": {f"w{k}": int(k * step * 30) for k in range(1, len(sizes))}}


def test_a_long_video_zooming_in_and_out_all_the_time_fails():
    # owner 2026-11-24 on How Tech Works' L-20261124-21: "too many zoom in and zoom outs"
    churn = tl([_dir_beat(i, ["medium", "close", "medium", "close", "extreme", "medium"], 6) for i in range(10)], "long", 60)
    probs = " | ".join(craft.camera_problems(churn))
    assert "every 1.2 s" in probs and "straight back out" in probs
    calm = tl([_dir_beat(i, ["wide", "close"] if i % 2 else ["medium"], 8) for i in range(10)], "long", 80)
    assert craft.camera_problems(calm) == []
    # Shorts are the weekly loop's to change; this gate reads long videos only
    assert craft.camera_problems({**churn, "format": "short"}) == []


def test_one_set_channel_counts_hard_changes_and_whips():
    """Kaise Chalta Hai (owner, 2026-11-29): a build-up channel's beats flow (`match`); more than 4 hard
    changes or more than 1 whip is noted."""
    from renderer.craft import _cut_problems
    beats = [{"transition": "cut"}] + [{"transition": "match"}] * 6
    assert _cut_problems(beats) == []
    many = [{"transition": "cut"}] * 7
    assert any("hard changes" in p for p in _cut_problems(many))
    whips = [{"transition": "cut"}, {"transition": "whip"}, {"transition": "match"}, {"transition": "zoom-through"}]
    assert any("whips" in p for p in _cut_problems(whips))


def test_effects_must_sit_under_the_voice():
    """Owner, 2026-11-29: effects 9 dB under the narration drowned it; the render refuses under 10 dB."""
    from renderer.remotion import sound_problems
    assert sound_problems({"audio": {"sfx_under_voice_db": 14.2}}) == []
    assert sound_problems({"audio": {"sfx_under_voice_db": 9.0}})
    assert sound_problems({"audio": {}}) == []


def test_a_channel_caps_its_line_length(monkeypatch):
    """Kaise Chalta Hai (owner, 2026-11-29): lines over pace.maxLineSec made the picture wait; they are named."""
    from generator import pack
    from renderer.craft import _pace_problems
    monkeypatch.setattr(pack, "load", lambda *a, **k: {"pace": {"maxLineSec": 4.5}})
    beat = lambda i, e: {"id": i, "say": "x", "frames": 300, "voice": {"words": [{"w": "a", "s": 0.1, "e": 0.5}, {"w": "b", "s": 0.6, "e": e}]}}
    assert _pace_problems({"fps": 30, "beats": [beat("a", 4.0)]}) == []
    assert "b 7.4 s" in _pace_problems({"fps": 30, "beats": [beat("a", 4.0), beat("b", 7.5)]})[0]
    monkeypatch.setattr(pack, "load", lambda *a, **k: {})
    assert _pace_problems({"fps": 30, "beats": [beat("b", 7.5)]}) == []


def test_a_short_beat_holding_one_size_past_six_seconds_gets_a_note():
    from renderer.craft import hold_problems
    beat = {"id": "heavy", "scene": "directed", "frames": 201, "events": {"steel": 30, "close": 195},
            "params": {"camera": [{"sec": 0, "size": "medium"}, {"at": "steel", "size": "medium"}, {"at": "close", "size": "close"}]}}
    tl = {"format": "short", "fps": 30, "beats": [beat]}
    (msg,) = hold_problems(tl)
    assert "'heavy'" in msg and "6.5 s" in msg and "holds one shot size" in msg
    beat["events"]["close"] = 150                                   # a change at 5 s: fine
    assert hold_problems(tl) == []
    assert hold_problems({**tl, "format": "long"}) == []


def _second_beat_tl(first_at: str, vid: str = "v-20261212-01", hook_things=("chile strip",), things=("chile strip", "tape")) -> dict:
    words = [{"w": w, "s": i * 0.3, "e": i * 0.3 + 0.25} for i, w in enumerate(["the", "strip", "runs", "four", "thousand", "kilometres"])]
    ev = {"start": 0, "speech": 9, "end": 90, **{w["w"]: 9 + round(w["s"] * 30) for w in words}}
    return {"id": vid, "format": "short", "fps": 30, "beats": [
        {"id": "hook", "scene": "directed", "events": {}, "params": {"place": "on the map: chile", "things": list(hook_things)}},
        {"id": "length", "scene": "directed", "events": ev, "voice": {"start": 9, "words": words},
         "params": {"place": "on the map: the same strip", "things": list(things),
                    "camera": [{"sec": 0, "size": "medium"}], "moments": [{"at": first_at, "what": "the tape runs out"}]}}]}


def test_beat_two_must_change_by_its_second_word() -> None:
    assert craft.second_beat_problems(_second_beat_tl("strip")) == []
    late = craft.second_beat_problems(_second_beat_tl("thousand"))
    assert len(late) == 1 and "nothing changes until \"thousand\"" in late[0]


def test_beat_two_rule_spares_old_and_long_videos() -> None:
    assert craft.second_beat_problems(_second_beat_tl("thousand", vid="v-20261205-01")) == []
    assert craft.second_beat_problems({**_second_beat_tl("thousand"), "format": "long"}) == []


def test_beat_two_cutaway_is_only_a_note() -> None:
    out = craft.second_beat_problems(_second_beat_tl("strip", hook_things=("volcano",), things=("ocean liner",)))
    assert len(out) == 1 and "cuts away" in out[0]
    problems, notes = craft_advice_split(out)
    assert problems == [] and len(notes) == 1


def craft_advice_split(xs):
    from renderer import advice
    return advice.split(xs)


# ---------------- one stage behind thin wrappers (owner, 2026-12-14, L-20261214-11) ----------------
_WRAP = '''// a chapter on the shared map
import React from "react";
import { GameMap, LOOKS } from "./props";
import { Sign } from "../../flat/life";
const {name}: React.FC<any> = (p) => <GameMap p={p} look={LOOKS.a}><Sign /></GameMap>;
export default {name};
'''


def _stage_video(tmp: Path, own: int, wrapped: int, vid: str = "L-20261215-11") -> tuple[dict, Path]:
    folder = tmp / vid
    folder.mkdir()
    for n in ("People", "Coast"):
        (folder / f"{n}.tsx").write_text(_WRAP.replace("{name}", n), encoding="utf-8")
    body = "\n".join(f"const x{i} = {i};" for i in range(craft.WRAPPER_LINES + 5))
    (folder / "Street.tsx").write_text(f'import {{ GameMap }} from "./props";\n{body}\nexport default () => <GameMap />;\n', encoding="utf-8")
    beats = [{"id": f"w{i}", "scene": "directed", "frames": 90, "params": {"component": ("People", "Coast")[i % 2]}} for i in range(wrapped)]
    beats += [{"id": f"o{i}", "scene": "directed", "frames": 90, "params": {"component": "Street"}} for i in range(own)]
    return {"id": vid, "format": "long", "fps": 30, "beats": beats}, folder


def test_one_stage_behind_wrappers_fails_a_long_video(tmp_path, monkeypatch) -> None:
    monkeypatch.setattr(craft, "_flat_look", lambda: True)
    tl, folder = _stage_video(tmp_path, own=3, wrapped=7)
    out = craft.one_stage_problems(tl, folder)
    assert len(out) == 1 and "props.GameMap" in out[0] and "Coast, People" in out[0]


def test_one_stage_spares_own_code_old_videos_shorts_and_3d(tmp_path, monkeypatch) -> None:
    monkeypatch.setattr(craft, "_flat_look", lambda: True)
    tl, folder = _stage_video(tmp_path, own=6, wrapped=4)
    assert craft.one_stage_problems(tl, folder) == []          # under half: the map comes back between chapters
    tl, folder = _stage_video(tmp_path, own=0, wrapped=8, vid="L-20261214-11")
    assert craft.one_stage_problems(tl, folder) == []          # made before the rule: re-renders unchanged
    assert craft.one_stage_problems({**tl, "id": "L-20261215-12", "format": "short"}, folder) == []
    monkeypatch.setattr(craft, "_flat_look", lambda: False)    # a 3D or one-set channel is one world on purpose
    assert craft.one_stage_problems({**tl, "id": "L-20261215-12"}, folder) == []


def test_wrapped_stage_reads_the_first_local_tag() -> None:
    assert craft.wrapped_stage(_WRAP.replace("{name}", "Coast")) == "props.GameMap"
    assert craft.wrapped_stage('import { Stage } from "../../flat/kit";\nexport default () => <Stage />;') is None


def test_long_video_names_its_chapters() -> None:
    from renderer.remotion import chapters
    beats = [{"id": f"b{i}", "scene": "directed", "from": i * 300, "params": {}} for i in range(9)]
    tl = {"id": "L-20261215-11", "format": "long", "fps": 30, "beats": beats}
    assert len(craft.chapter_problems(tl)) == 1
    for i, name in ((0, "Intro"), (3, "The first Poland"), (6, "The return")):
        beats[i]["params"]["chapter"] = name
    assert craft.chapter_problems(tl) == []
    assert [c["start"] for c in chapters(tl)] == [0.0, 30.0, 60.0]
    assert craft.chapter_problems({**tl, "id": "L-20261211-11", "beats": []}) == []   # older videos re-render unchanged


# ---------------- one place, acting early (owner, 2026-12-27) ----------------
RULE = {"since": "20261227", "sec": 10, "actBy": 5}


def _opening_tl(vid: str = "v-20261227-81", stage2: str = "artery", act_from: int = 90, harm: bool = True, **beat2) -> dict:
    def beat(i: str, start: int, stage: str | None, **flags) -> dict:
        return {"id": i, "scene": "directed", "from": start, "frames": 120, "transition": "match", "events": {"start": 0, "word": 10},
                "params": {"place": f"the {i} view", **({"stage": stage} if stage else {}), "moments": [{"at": "word", "what": "it moves", **flags}]}}
    beats = [beat("hook", 0, "artery"), beat("push", act_from, stage2, acts=True), beat("later", 330, None, **({"harm": True} if harm else {}))]
    beats[1].update(beat2)
    return {"id": vid, "format": "short", "fps": 30, "beats": beats}


def test_opening_in_one_place_that_acts_early_passes() -> None:
    assert craft.opening_problems(_opening_tl(), RULE) == []     # a beat from 11 s may be anywhere


def test_opening_names_each_fault() -> None:
    for tl, words in ((_opening_tl(stage2="wrist"), "move between 2 places"), (_opening_tl(stage2=""), "no `params.stage`"),
                      (_opening_tl(act_from=200), "it starts at 7.0 s"), (_opening_tl(harm=False), "no moment shows the consequence"),
                      (_opening_tl(transition="whip"), "no jump")):
        out = craft.opening_problems(tl, RULE)
        assert len(out) == 1 and words in out[0], out
        assert craft_advice_split(out)[0] == out                 # it fails the step, never a note


def test_opening_spares_older_long_and_other_channels(monkeypatch) -> None:
    bad = dict(stage2="wrist", harm=False)
    assert craft.opening_problems(_opening_tl(vid="v-20261226-81", **bad), RULE) == []
    assert craft.opening_problems({**_opening_tl(**bad), "format": "long"}, RULE) == []
    assert craft.opening_problems(_opening_tl(**bad), {}) == []


def test_opening_is_on_for_three_channels() -> None:
    from generator import pack
    on = {c: bool(pack.load(c).get("opening")) for c in ("how-your-house-works", "kaise-chalta-hai", "how-tech-and-ai-actually-work-chips-ai-p")}
    assert on == {"how-your-house-works": True, "kaise-chalta-hai": True, "how-tech-and-ai-actually-work-chips-ai-p": False}


def test_harm_comes_early_and_a_second_problem_follows() -> None:
    rule = {**RULE, "harmBy": 10, "turn": [11, 25]}
    out = craft.opening_problems(_opening_tl(), rule)          # its harm is at 11.3 s and nothing turns
    assert len(out) == 2 and "first shown at 11.3 s" in out[0] and "no second problem" in out[1]
    tl = _opening_tl()
    tl["beats"][1]["params"]["moments"][0]["harm"] = True
    tl["beats"][2]["params"]["moments"][0]["turn"] = True
    assert craft.opening_problems(tl, rule) == []
    tl["beats"][0]["params"]["place"] = ["flash: the arch falling", "the gorge"]
    assert craft.opening_problems(tl, rule) == []              # a flash-forward is not a second place
    tl["beats"][0]["params"]["place"] = ["the gorge", "a lab"]
    assert "lists several places" in craft.opening_problems(tl, rule)[0]


def test_no_floating_question_mark(tmp_path) -> None:
    rule = {**RULE, "floatingMarks": False}
    (tmp_path / "Hook.tsx").write_text("const a = ok ? 1 : 2; <Gap at={[0, 1, 2]} />", encoding="utf-8")
    assert craft.floating_mark_problems(_opening_tl(), rule, tmp_path) == []
    for code in ("<QuestionMark at={p} k={1} />", 'g.fillText("?", 1, 2)', "<Query at={p} />"):
        (tmp_path / "Hook.tsx").write_text(code, encoding="utf-8")
        assert "Hook.tsx" in craft.floating_mark_problems(_opening_tl(), rule, tmp_path)[0]
    assert craft.floating_mark_problems(_opening_tl(), RULE, tmp_path) == []
    assert craft.floating_mark_problems(_opening_tl(vid="v-20261226-81"), rule, tmp_path) == []


def test_stage_names_and_flags_pass_the_number_check() -> None:
    from renderer.timeline import build
    p = {"stage": "valve-2", "moments": [{"at": "word", "what": "it moves", "acts": True, "harm": True}]}
    assert build._resolve(p, {}, {}, "x") == p


# ---------------- the room first, then the wall opens (owner, 2026-12-29) ----------------
LIVED = {"since": "20261230", "revealBy": 5, "placesAfter10": 4,
         "noPieces": ["Query", "?", "Stamp", "FlowArrow", "LevelGauge", "SlantGauge"], "underOnly": ["Soil", "Underground"]}
OPEN = {"since": "20261227", "sec": 10, "actBy": 5}


def _lived_tl(vid: str = "v-20261230-91") -> dict:
    """A Short as the rule wants it: the kitchen, the wall opening at 3.3 s, four places after 10 s, the harm in the room."""
    def beat(i: str, start: int, view: str, place: str, stage: str | None = None, **flags) -> dict:
        return {"id": i, "scene": "directed", "from": start, "frames": 100, "transition": "match", "events": {"start": 0, "word": 10},
                "params": {"component": i.capitalize(), "view": view, "place": place, **({"stage": stage} if stage else {}),
                           "moments": [{"at": "word", "what": "it moves", **flags}]}}
    return {"id": vid, "format": "short", "fps": 30, "beats": [
        beat("hook", 0, "lived", "the kitchen at night", "kitchen"),
        beat("open", 90, "cut", "the kitchen wall, opened", "kitchen", reveal=True, acts=True),
        beat("more", 200, "cut", "the kitchen wall, opened", "kitchen"),
        beat("street", 300, "under", "the street and its main"),
        beat("house", 400, "cut", "the whole house on a snowy night"),
        beat("part", 500, "part", "the pipe's elbow, close"),
        beat("harm", 600, "lived", "the kitchen, flooded", harm=True),
        {"id": "outro", "scene": "end", "from": 700, "frames": 60, "params": {}}]}


def _with(tl: dict, beat: str, **params) -> dict:
    for b in tl["beats"]:
        if b["id"] == beat:
            b["params"].update(params)
    return tl


def test_lived_is_off_without_a_date_for_older_shorts_and_long_videos() -> None:
    bad = _lived_tl()
    for b in bad["beats"]:
        b["params"].pop("view", None)
    assert craft.lived_problems(bad, LIVED)                                   # on: it fails
    for rule in ({}, {**LIVED, "since": None}, {k: v for k, v in LIVED.items() if k != "since"}):
        assert craft.lived_problems(bad, rule) == [] and craft.lived_code_problems(bad, rule) == []
        assert not craft.lived_on(bad, rule)
    assert craft.lived_problems({**bad, "id": "v-20261229-91"}, LIVED) == []  # dated before the switch
    assert craft.lived_problems({**bad, "format": "long", "id": "L-20261230-11"}, LIVED) == []


def test_lived_is_on_only_where_the_owner_switched_it_on() -> None:
    import json
    from generator import pack
    from generator.settings import ROOT
    for slug in json.loads((ROOT / "config" / "channels.json").read_text(encoding="utf-8")).get("channels", {}):
        assert bool((pack.load(slug).get("lived") or {}).get("since")) == (slug == "how-your-house-works"), slug
    lived = pack.load("how-your-house-works")["lived"]
    assert lived["since"] == "20261230" and {"Stamp", "FlowArrow", "LevelGauge"} <= set(lived["noPieces"])


def test_lived_short_passes_and_each_rule_names_its_fault() -> None:
    assert craft.lived_problems(_lived_tl(), LIVED) == []
    assert craft.opening_problems(_lived_tl(), OPEN, LIVED) == []
    cases = (
        (_with(_lived_tl(), "more", view="inside"), "every beat names its `params.view`"),
        (_with(_lived_tl(), "hook", view="cut"), "beat 1"),
        (_with(_lived_tl(), "harm", view="part"), "show the harm in the lived room"),
        (_with(_lived_tl(), "house", place="the street and its main"), "show 3 places"),
    )
    for tl, words in cases:
        out = craft.lived_problems(tl, LIVED)
        assert any(words in p for p in out), (words, out)
        assert craft_advice_split(out)[0] == out                 # each fails the step, never a note
    late = _lived_tl()
    late["beats"][1]["params"]["moments"][0].pop("reveal")
    assert "no moment is marked" in craft.lived_problems(late, LIVED)[0]
    late["beats"][3]["params"]["moments"][0]["reveal"] = True    # at 10.3 s
    assert "it happens at 10.3 s" in craft.lived_problems(late, LIVED)[0]
    two = _lived_tl()
    for b in two["beats"]:
        if b["scene"] == "directed" and b["params"]["view"] in ("under", "part"):
            b["params"]["view"] = "cut"
    assert any("uses 2 views" in p for p in craft.lived_problems(two, LIVED))


def test_opening_lets_the_reveal_change_the_view_only_when_lived_is_on() -> None:
    tl = _lived_tl()
    tl["beats"][1]["transition"] = "whip"
    tl["beats"][1]["params"]["place"] = ["the kitchen", "the wall behind the sink"]
    assert craft.opening_problems(tl, OPEN, LIVED) == []          # the reveal: two names, any transition, one stage
    out = craft.opening_problems(tl, OPEN, {})                    # the rule off: as before
    assert len(out) == 2 and "lists several places" in out[0] and "no jump" in out[1]
    assert len(craft.opening_problems({**tl, "id": "v-20261229-91"}, OPEN, LIVED)) == 2   # dated before `lived.since`
    tl["beats"][1]["params"]["stage"] = "wall"                    # the stage still holds
    assert "move between 2 places" in craft.opening_problems(tl, OPEN, LIVED)[0]
    tl = _lived_tl()
    tl["beats"][2]["transition"] = "zoom-through"                 # a later beat of the same view may not jump
    assert "no jump" in craft.opening_problems(tl, OPEN, LIVED)[0]


def test_lived_code_bans_the_symbols_and_keeps_the_ground_under(tmp_path) -> None:
    tl = _lived_tl()
    ok = 'import { Stage } from "../../flat/kit";\nconst {name} = () => <Stage><Room /></Stage>;\nexport default {name};\n'
    for b in tl["beats"][:-1]:
        (tmp_path / f"{b['params']['component']}.tsx").write_text(ok.replace("{name}", b["params"]["component"]), encoding="utf-8")
    (tmp_path / "props.tsx").write_text(
        'import { Soil, Underground } from "../../flat/house";\n'
        "export const Ground = ({ t }) => <g><Soil t={t} /><Underground t={t} /></g>;\n"
        "export const Yard = ({ t }) => <g><Ground t={t} /></g>;\n"
        "export const Room = () => <g>{/* <Stamp text=\"X\" /> */}</g>;   // <FlowArrow /> in a comment is no arrow\n"
        "const props = { Ground, Yard, Room };\nexport default props;\n", encoding="utf-8")
    (tmp_path / "Street.tsx").write_text('const Street = () => <Stage><Yard t={1} /></Stage>;\nexport default Street;\n', encoding="utf-8")
    assert craft.lived_code_problems(tl, LIVED, tmp_path) == []   # the ground only in the "under" beat's component
    (tmp_path / "House.tsx").write_text('const House = () => <Stage><Yard t={1} /></Stage>;\nexport default House;\n', encoding="utf-8")
    out = craft.lived_code_problems(tl, LIVED, tmp_path)
    assert len(out) == 1 and "House.tsx (Yard) in house: cut" in out[0] and "Street" not in out[0]
    (tmp_path / "House.tsx").write_text(ok.replace("{name}", "House"), encoding="utf-8")
    for code, piece in (('<Stamp x={1} text="X" />', "Stamp"), ("<FlowArrow from={a} to={b} />", "FlowArrow"), ("<LevelGauge k={1} />", "LevelGauge"),
                        ("<SlantGauge k={1} />", "SlantGauge"), ("<Query k={1} />", "Query"), ("<Txt size={116}>?</Txt>", 'a drawn "?"')):
        (tmp_path / "Part.tsx").write_text(f"const Part = () => <g>{code}</g>;\nexport default Part;\n", encoding="utf-8")
        out = craft.lived_code_problems(tl, LIVED, tmp_path)
        assert len(out) == 1 and f"Part.tsx ({piece}" in out[0], (piece, out)
    assert craft.lived_code_problems(tl, {**LIVED, "noPieces": []}, tmp_path) == []       # the owner's list decides
    assert craft.lived_code_problems(tl, {**LIVED, "since": None}, tmp_path) == []
    assert craft.lived_code_problems({**tl, "id": "v-20261229-91"}, LIVED, tmp_path) == []
