"""The story editor step (2026-12-16): a fresh agent picks the strongest of three angles at plan time, then scores the
script and rewrites it until the overall score is at least 8 (at most 3 rounds). Its reports are checked, the fact
review waits for it on new Shorts, and ship records its scores."""
import json
from pathlib import Path

import pytest

from generator import run, story_review as sr

from .conftest import make_plan
from .test_run import fake_render, no_story_spine, script_for, settings  # noqa: F401  (autouse fixtures)

pytestmark = pytest.mark.usefixtures("packless")

NEW = "v-20261217-05"
OLD = "v-20261216-05"


def put(root: Path, vid: str, name: str, data: object) -> Path:
    d = root / "videos" / vid
    d.mkdir(parents=True, exist_ok=True)
    (d / name).write_text(json.dumps(data), encoding="utf-8")
    return d


def scores(n: int = 8) -> dict:
    return {k: n for k in sr.SCORES}


def report(n: int = 8, rounds: int = 1, **over) -> dict:
    return {"audience": "map nerds who want the why", "wow": "the border moved 40 km in one night",
            "scores": scores(n), "overall": float(n),
            "beats": [{"beat": "hook", "score": 8, "why": "a question", "fix": ""},
                      {"beat": "outro", "score": 7, "why": "flat ending", "fix": "end on the surprise"}],
            "rounds": [{"round": i + 1, "overall": float(n), "changed": ["outro"]} for i in range(rounds)], **over}


def angles(**over) -> dict:
    return {"options": [{"key": k, "angle": f"angle {k}", "why_viewers_care": "stakes", "key_facts": ["a fact"]}
                        for k in sr.KEYS], "picked": "B", "why": "the most surprising", **over}


def short(root: Path, vid: str) -> Path:
    plan = make_plan()
    put(root, vid, "plan.json", plan)
    return put(root, vid, "script.json", script_for(plan))


def with_reports(d: Path, rep: dict | None = None, ang: dict | None = None) -> None:
    (d / "story.json").write_text(json.dumps(rep or report()))
    (d / "angles.json").write_text(json.dumps(ang or angles()))


# ---------------- the reports ----------------

def test_valid_reports_pass_and_the_manifest_entry_sums_them(root: Path) -> None:
    d = short(root, NEW)
    with_reports(d)
    assert sr.problems(NEW, root) == []
    assert sr.manifest_entry(report(), angles()) == {"score": 8.0, "scores": scores(8), "rounds": 1, "verdict": "pass",
                                                     "wow": "the border moved 40 km in one night", "angle": "angle B"}


def test_every_beat_once_scores_in_range_and_overall_the_mean(root: Path) -> None:
    d = short(root, NEW)
    bad = report(audience="", overall=9.0)
    bad["scores"]["stakes"] = 11
    bad["beats"] = [{"beat": "hook", "score": 0, "why": "x", "fix": None},
                    {"beat": "hook", "score": 5, "why": "x", "fix": ""},
                    {"beat": "b9", "score": 5, "why": "x", "fix": ""}]
    with_reports(d, bad)
    out = " | ".join(sr.problems(NEW, root))
    for want in ("`audience`", "scores.stakes", "hook: `score`", "hook: `fix`", "hook: listed twice", "b9: not a beat",
                 "missing from story.json: outro"):
        assert want in out, want
    mismatch = report()
    mismatch["scores"]["angle"] = 1                       # mean 7.0, overall says 8
    with_reports(d, mismatch)
    assert any("not the mean" in p for p in sr.problems(NEW, root))
    mismatch["overall"] = 7.0
    assert any("last round's overall" in p for p in sr.validate(mismatch, ["hook", "outro"]))
    mismatch["rounds"][-1]["overall"] = 7.0
    assert sr.validate(mismatch, ["hook", "outro"]) == []
    assert any("`rounds`" in p for p in sr.validate(report(rounds=4), ["hook", "outro"]))
    assert any("`rounds`" in p for p in sr.validate(report(rounds=0), ["hook", "outro"]))
    (d / "story.json").write_text("{not json")
    assert "not valid JSON" in sr.problems(NEW, root)[0]
    (d / "story.json").unlink()
    assert "no story.json" in sr.problems(NEW, root)[0]


def test_bad_angles_fail() -> None:
    assert sr.validate_angles(angles()) == []
    two = angles()
    two["options"] = two["options"][:2]
    assert any("exactly 3" in p for p in sr.validate_angles(two))
    dup = angles()
    dup["options"][2] |= {"key": "A", "angle": "Angle  a"}
    out = " | ".join(sr.validate_angles(dup))
    assert "key listed twice" in out and "the same angle" in out
    assert any("`picked`" in p for p in sr.validate_angles(angles(picked="D")))
    assert any("`why`" in p for p in sr.validate_angles(angles(why=" ")))
    nofacts = angles()
    nofacts["options"][0]["key_facts"] = []
    assert any("`key_facts`" in p for p in sr.validate_angles(nofacts))


def test_missing_angles_fail(root: Path) -> None:
    d = short(root, NEW)
    with_reports(d)
    (d / "angles.json").unlink()
    assert any("no angles.json" in p for p in sr.problems(NEW, root))


def test_must_continue_and_verdict_boundaries() -> None:
    def at(mean_scores: list[int], rounds: int) -> dict:
        r = report(rounds=rounds)
        r["scores"] = dict(zip(sr.SCORES, mean_scores))
        r["overall"] = sr.overall(r)
        return r
    eight = at([8] * 7, 1)
    assert not sr.must_continue(eight) and sr.verdict(eight) == "pass"
    under = at([8, 8, 8, 8, 8, 8, 7], 2)                 # 7.86 with a round left
    assert sr.must_continue(under) and sr.verdict(under) == "continue"
    seven = at([7] * 7, 3)
    assert not sr.must_continue(seven) and sr.verdict(seven) == "ship"
    low = at([7, 7, 7, 7, 7, 7, 6], 3)                   # 6.86 after 3 rounds
    assert sr.verdict(low) == "fail"


# ---------------- the gates ----------------

def test_fact_review_waits_for_the_story_editor_on_a_new_short(root: Path) -> None:
    d = short(root, NEW)
    run.log_step(NEW, "planner", True, [], root)
    assert run.needs_story(NEW, root)
    with pytest.raises(ValueError, match="the story editor must pass before the fact review"):
        run.record(NEW, "fact_review", True, ["ok"], root)
    run.record(NEW, "fact_review", False, ["a claim is wrong"], root)     # a fact-review failure is never blocked
    with pytest.raises(ValueError, match="no story.json"):
        run.record(NEW, "story_editor", True, [], root)
    low = report(n=7, rounds=1)
    with_reports(d, low)
    with pytest.raises(ValueError, match="under 8.0: rewrite"):
        run.record(NEW, "story_editor", True, [], root)
    fail = report(n=6, rounds=3)
    with_reports(d, fail)
    with pytest.raises(ValueError, match="fail the video"):
        run.record(NEW, "story_editor", True, [], root)
    run.record(NEW, "story_editor", False, ["6.0 after 3 rounds"], root)   # recording the failure is allowed
    with pytest.raises(ValueError, match="the story editor must pass"):
        run.record(NEW, "fact_review", True, ["ok"], root)
    with_reports(d, report(n=7, rounds=3))                                 # 7 after 3 rounds: ships with its score
    run.record(NEW, "story_editor", True, ["7.0 after 3 rounds"], root)
    run.record(NEW, "fact_review", True, ["ok"], root)


def test_old_and_long_videos_are_exempt(root: Path) -> None:
    short(root, OLD)                                    # dated before the story editor by its id
    run.record(OLD, "fact_review", True, ["ok"], root)
    other = "v-remake-old"                              # no date in the id: its run log's first step says when
    short(root, other)
    (root / "videos" / other / "run.json").write_text(json.dumps([{"agent": "planner", "status": "ok", "notes": [],
                                                                    "startedAt": "2026-12-15T03:00:00+00:00"}]))
    assert not run.needs_story(other, root)
    long_id = "L-20261220-41"
    put(root, long_id, "plan.json", make_plan(template="long_story"))
    assert not run.needs_story(long_id, root)


def test_ship_records_the_story_scores(root: Path) -> None:
    settings(root, lengthMinSec=30, lengthMaxSec=45)
    vid = "v-20261217-06"
    d = short(root, vid)
    assert run.check_plan(vid, root) == []
    assert run.run_number_check(vid, root) == []
    with_reports(d, report(n=9))
    run.record(vid, "story_editor", True, ["9.0"], root)
    run.record(vid, "fact_review", True, ["ok"], root)
    assert run.render(vid, preview=True, root=root) == []
    (d / "animation.json").write_text(json.dumps({"beats": [{"id": b, "score": 8, "problems": [], "changed": ""}
                                                            for b in ("hook", "outro")], "rounds": 0, "summary": "fine"}))
    (d / "strips").mkdir()
    for b in ("hook", "outro"):
        (d / "strips" / f"{b}.png").write_bytes(b"png")
    (d / "strips" / "metrics.json").write_text("{}")
    run.record(vid, "animator", True, ["ok"], root)
    run.record(vid, "qa_review", True, ["ok"], root)
    (d / "video.mp4").write_bytes(b"x")
    entry = run.ship(vid, root=root)["story"]
    assert entry["score"] == 9.0 and entry["verdict"] == "pass" and entry["rounds"] == 1 and entry["angle"] == "angle B"


# ---------------- the first ten seconds (owner, 2026-12-21) ----------------

BEATS = ["hook", "b2", "b3", "b4", "b5", "b6", "b7", "payoff"]


def first_ten(**over) -> dict:
    return {"frame0": "the wall already a red border line, the far side dark with a big ?", "oddity": "the Great Wall a border",
            "question": "what's on the far side?", "answered_at": "payoff", "at_6s": "who is across the wall",
            "beat2": {"beat": "b2", "move": "act", "why": "the border draws itself along the wall"},
            "flash_from": "b6", "promise": {"beat": "b3", "words": "the strangest part is the last"},
            "on_screen": "the far side stays dark under a big ? until b4", **over}


def ten_report(b2_score: int = 8, rounds: int = 1, **ft) -> dict:
    r = report(rounds=rounds)
    r["beats"] = [{"beat": b, "score": b2_score if b == "b2" else 8, "why": "x", "fix": ""} for b in BEATS]
    r["rounds"] = [{"round": i + 1, "overall": 8.0, "changed": ["b2"]} for i in range(rounds)]
    r["first_ten"] = first_ten(**ft)
    return r


def test_first_ten_is_on_only_where_the_pack_sets_it(monkeypatch: pytest.MonkeyPatch, root: Path) -> None:
    from generator import pack
    assert not sr.first_ten_on("v-20261222-11", root)                     # no firstTenSince: off
    monkeypatch.setattr(pack, "load", lambda slug=None, root=root: {"firstTenSince": "20261222"})
    assert sr.first_ten_on("v-20261222-11", root)
    assert not sr.first_ten_on("v-20261221-11", root)                     # made before the day
    assert not sr.first_ten_on("L-20261222-11", root)                     # long videos exempt


def test_first_ten_needs_an_open_question_and_a_move() -> None:
    assert sr.validate_first_ten(ten_report(), BEATS) == []
    assert "`first_ten` is missing" in sr.validate_first_ten(report(), BEATS)[0]
    early = " | ".join(sr.validate_first_ten(ten_report(answered_at="b2"), BEATS))
    assert "answered at beat 2" in early and "beat 5 or later" in early
    assert any("answered at beat 4" in p for p in sr.validate_first_ten(ten_report(answered_at="b4"), BEATS))
    assert sr.validate_first_ten(ten_report(answered_at="b5"), BEATS) == []
    assert any("answered_at must be the id" in p for p in sr.validate_first_ten(ten_report(answered_at="zz"), BEATS))
    bad = ten_report(question=" ", at_6s="", beat2={"beat": "b3", "move": "measure", "why": ""})
    out = " | ".join(sr.validate_first_ten(bad, BEATS))
    for want in ("first_ten.question", "first_ten.at_6s", "second beat, 'b2'", "act, bigger, sharpen", "beat2.why"):
        assert want in out, want


def test_a_weak_beat_2_holds_the_report_but_never_fails_the_video() -> None:
    assert sr.verdict(ten_report(8)) == "pass" and not sr.must_continue(ten_report(8))
    weak = ten_report(7, rounds=1)
    assert sr.beat2_weak(weak) and sr.must_continue(weak) and sr.verdict(weak) == "continue"
    assert sr.verdict(ten_report(6, rounds=3)) == "ship"                 # after 3 rounds it ships on overall
    assert not sr.beat2_weak(report()) and sr.beat2_score(report()) is None   # channels without first_ten: unchanged


def test_record_names_beat_2_when_it_holds_the_report(monkeypatch: pytest.MonkeyPatch, root: Path) -> None:
    d = short(root, NEW)
    with_reports(d, ten_report(6))
    monkeypatch.setattr(sr, "problems", lambda vid, root=root: [])
    out = run.story_problems(NEW, root)
    assert len(out) == 1 and "beat 2 scores 6, under 8" in out[0]


def test_the_hook_names_its_odd_thing_first_and_frame_0_is_described() -> None:
    hook = "Make the Great Wall a border. What's on the far side?"
    assert sr.validate_first_ten(ten_report(), BEATS, hook) == []
    late = "Why is the east side of so many old English cities the poorer side?"
    assert any("at word 12" in p for p in sr.validate_first_ten(ten_report(oddity="the poorer side"), BEATS, late))
    assert any("is not in the hook's line" in p for p in sr.validate_first_ten(ten_report(oddity="the moon"), BEATS, hook))
    assert sr.oddity_at("Sideways, Chile nearly spans the United States.", "chile nearly spans") == 1
    out = " | ".join(sr.validate_first_ten(ten_report(frame0="", oddity=" "), BEATS, hook))
    assert "first_ten.frame0" in out and "first_ten.oddity must quote" in out


def test_a_channel_can_ask_for_the_odd_thing_sooner(monkeypatch: pytest.MonkeyPatch, root: Path) -> None:
    from generator import pack
    hook = "महाराष्ट्र के पास कानून का दूसरा सदन है"
    rep = ten_report(oddity="का दूसरा सदन")                                # word 5
    assert sr.validate_first_ten(rep, BEATS, hook) == []                   # the default allows word 5
    assert any("within the first 4 words" in p for p in sr.validate_first_ten(rep, BEATS, hook, 4))
    assert sr.oddity_by(root) == sr.ODDITY_BY
    monkeypatch.setattr(pack, "load", lambda slug=None, root=root: {"firstTenOddityBy": 4})
    assert sr.oddity_by(root) == 4
    monkeypatch.setattr(pack, "load", lambda slug=None, root=root: {"firstTenOddityBy": 9})
    assert sr.oddity_by(root) == sr.ODDITY_BY                              # never looser than the default


def test_a_mechanism_channel_answers_at_beat_2_and_refuses_question_hooks(monkeypatch: pytest.MonkeyPatch,
                                                                          root: Path) -> None:
    from generator import pack
    rep = ten_report(answered_at="b2", oddity="has no valve springs")
    stated, asked = "This Ducati engine has no valve springs.", "How does this Ducati engine have no valve springs?"
    assert any("answered at beat 2" in p for p in sr.validate_first_ten(rep, BEATS, stated))
    assert sr.validate_first_ten(rep, BEATS, stated, answer_from=1, no_question=True) == []
    out = sr.validate_first_ten(rep, BEATS, asked, answer_from=1, no_question=True)
    assert any("opens on 'how', a question" in p for p in out)
    assert not any("opens on" in p for p in sr.validate_first_ten(rep, BEATS, asked, answer_from=1))   # off by default
    base = {"by": sr.ODDITY_BY, "answer_from": None, "no_question": False, "hook_not": ()}
    assert sr.first_ten_opts(root) == base
    monkeypatch.setattr(pack, "load", lambda slug=None, root=root: {"firstTenAnswerFrom": 1, "firstTenNoQuestion": True})
    assert sr.first_ten_opts(root) == base | {"answer_from": 1, "no_question": True}
    monkeypatch.setattr(pack, "load", lambda slug=None, root=root: {"firstTenAnswerFrom": 0, "firstTenNoQuestion": "yes"})
    assert sr.first_ten_opts(root) == base


def test_flash_forward_promise_and_the_unfinished_thing() -> None:
    lines = {b: "x" for b in BEATS} | {"b3": "And the strangest part is the last one."}
    assert sr.validate_first_ten(ten_report(), BEATS, lines=lines) == []
    out = " | ".join(sr.validate_first_ten(ten_report(flash_from="b2", on_screen=""), BEATS, lines=lines))
    assert "flash forward to beat 3 or later" in out and "first_ten.on_screen" in out
    assert any("flash_from must be the id" in p for p in sr.validate_first_ten(ten_report(flash_from="zz"), BEATS))
    far = ten_report(promise={"beat": "b5", "words": "the strangest part is the last"})
    assert any("beat 2 or 3" in p for p in sr.validate_first_ten(far, BEATS))
    unsaid = ten_report(promise={"beat": "b3", "words": "wait for the end"})
    assert any("is not in beat 'b3'" in p for p in sr.validate_first_ten(unsaid, BEATS, lines=lines))
    again = sr.validate_first_ten(ten_report(), BEATS, lines=lines, recent=["The strangest part is the last!"])
    assert any("repeats a recent Short's promise" in p for p in again)


def test_recent_promises_are_read_from_the_channel_s_other_shorts(root: Path) -> None:
    for i, words in ((1, "wait for the end"), (2, "the last part is the oddest"), (3, "mine")):
        put(root, f"v-2026122{i}-71", "story.json", {"first_ten": {"promise": {"beat": "b2", "words": words}}})
    assert sr.recent_promises("v-20261223-71", root) == ["the last part is the oddest", "wait for the end"]
    assert sr.recent_promises("v-20261223-71", root, n=1) == ["the last part is the oddest"]


def test_a_channel_can_ban_hook_words(monkeypatch: pytest.MonkeyPatch, root: Path) -> None:
    from generator import pack
    hook = "ज़मीन पर खड़े तेजस से पायलट कैसे बचता है?"
    rep = ten_report(oddity="ज़मीन पर खड़े तेजस")
    assert not any("the hook uses" in p for p in sr.validate_first_ten(rep, BEATS, hook))
    assert any("the hook uses 'कैसे'" in p for p in sr.validate_first_ten(rep, BEATS, hook, hook_not=("कैसे",)))
    monkeypatch.setattr(pack, "load", lambda slug=None, root=root: {"firstTenHookNot": ["कैसे", 3]})
    assert sr.first_ten_opts(root)["hook_not"] == ("कैसे",)


# ---------------- told as one story (flow; owner, 2026-12-24) ----------------

FLOW = {"score": 8, "thread": "one chip of rock from the bit to the cloud", "shuffle": "the hammer needs the air first"}
CHAIN = ["The drill's cloud isn't dust.", "It is rock, carried up", "by the same air that broke it.",
         "So where does the air come from?", "A compressor forces it down the pipe, to a hammer at the very bottom of the hole.",
         "But the hammer only makes more rock."]
LIST = ["Delhi charges this much tax here.", "Gujarat charges a little less tax.", "Rajasthan charges much more tax now.",
        "Telangana charges the most tax today.", "Andaman charges the least tax of all."]


def _script(says: list[str], flow: int | None = 1) -> dict:
    return {"beats": [{"id": f"b{i}", "say": s} for i, s in enumerate(says)], **({"flow": flow} if flow else {})}


def test_flow_is_needed_from_its_day_on() -> None:
    assert sr.flow_on("v-20261225-11") and not sr.flow_on("v-20261224-72") and not sr.flow_on("L-20261225-01")
    assert sr.validate_flow(report(flow=FLOW), _script(CHAIN)) == []
    assert "needs `flow`" in sr.validate_flow(report(), _script(CHAIN))[0]
    assert any('"flow": 1' in p for p in sr.validate_flow(report(flow=FLOW), _script(CHAIN, None)))
    bad = sr.validate_flow(report(flow={"score": 11, "thread": "", "shuffle": " "}), _script(CHAIN))
    assert len(bad) == 3


def test_a_list_of_equal_lines_is_refused() -> None:
    out = sr.validate_flow(report(flow=FLOW), _script(LIST))
    assert any("follow from the line before" in p for p in out) and any("vary the rhythm" in p for p in out)
    assert sr.flow_links(CHAIN) >= sr.FLOW_LINKS and sr.flow_links(LIST) == 0


def test_a_weak_flow_holds_the_report_but_never_fails_the_video(monkeypatch: pytest.MonkeyPatch, root: Path) -> None:
    weak = report(flow={**FLOW, "score": 6})
    assert sr.flow_weak(weak) and sr.must_continue(weak) and sr.verdict(weak) == "continue"
    assert sr.verdict(report(rounds=3, flow={**FLOW, "score": 6})) == "ship"
    assert sr.verdict(report(flow=FLOW)) == "pass" and not sr.flow_weak(report())
    d = short(root, NEW)
    with_reports(d, weak)
    monkeypatch.setattr(sr, "problems", lambda vid, root=root: [])
    out = run.story_problems(NEW, root)
    assert len(out) == 1 and "flow scores 6, under 8" in out[0]


MIX_BEATS = ["a", "b", "c", "d"]
MIX_LINES = {k: "one two three four five" for k in MIX_BEATS}


def _mix(*carries, **ex):
    return {"beats": [{"beat": b, "carries": c} for b, c in zip(MIX_BEATS, carries)],
            "explain": {"what": "b", "why": "b", "without": "c", **ex}}


def test_structure_mix():
    """channel.json `structureMix` (Built Like That, owner 2027-01-02)."""
    o = {"since": "20270103", "min": 0.5, "max": 0.7}
    ok = lambda d: sr.validate_mix(d, MIX_BEATS, MIX_LINES, o)
    assert ok(_mix("both", "structure", "structure", "person")) == []
    assert "only about a person" in " ".join(ok(_mix("structure", "person", "structure", "both")))
    assert "two beats running" in " ".join(ok(_mix("structure", "structure", "person", "person")))
    assert "outside" in " ".join(ok(_mix("both", "both", "both", "person")))
    assert "outside" in " ".join(ok(_mix("structure", "structure", "structure", "structure")))
    assert "explain" in " ".join(ok(_mix("both", "structure", "structure", "person", why="zzz")))
    assert "carries" in " ".join(ok(_mix("both", "structure", "structure")))


def test_family_hook():
    good = ["If you crossed the Mackinac Bridge as a kid, somebody told you not to look down. They had a good reason.",
            "Your great-great-grandmother may have cried when she saw the Statue of Liberty. But the one she saw wasn't green.",
            "Somebody's grandfather swears there are men buried inside Hoover Dam."]
    assert [sr.validate_family_hook(h) for h in good] == [[], [], []]
    assert sr.validate_family_hook("Some people are so scared of this bridge, a stranger drives their car across.")
