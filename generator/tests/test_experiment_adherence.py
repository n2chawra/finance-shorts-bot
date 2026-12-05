"""A video follows its arm of each running test that carries a `check` (2026-11-19: cycle 1's on side had
Shorts with no real photo in the hook, the off side one with a photo)."""
import json
from pathlib import Path

from generator.experiments import adherence_problems, variant


def _root(tmp: Path, check: dict) -> Path:
    (tmp / "config").mkdir()
    exp = {"id": "t-photo", "status": "running", "templates": ["short_story"], "share": 0.5, "check": check}
    (tmp / "config" / "experiments.json").write_text(json.dumps({"experiments": [exp]}))
    return tmp


def _video(root: Path, vid: str, hook_code: str) -> dict:
    d = root / "remotion" / "src" / "videos" / vid
    d.mkdir(parents=True)
    (d / "Hook.tsx").write_text(hook_code)
    return {"template": "short_story", "beats": [{"id": "hook", "scene": "directed", "params": {"component": "Hook"}}]}


def _ids(arm: str) -> str:
    return next(f"v-20261120-{n:02d}" for n in range(1, 20) if variant("t-photo", f"v-20261120-{n:02d}") == arm)


def test_hook_photo_on_side_needs_a_photo(tmp_path):
    root = _root(tmp_path, {"kind": "hook-photo"})
    vid = _ids("on")
    script = _video(root, vid, "export const Hook = () => <Char who='rohan' />;")
    assert any("(on)" in p for p in adherence_problems(vid, script, root))
    (root / "remotion/src/videos" / vid / "Hook.tsx").write_text("export const Hook = () => <Char photo=\"netflix\" />;")
    assert adherence_problems(vid, script, root) == []


def test_hook_photo_off_side_must_not_show_one(tmp_path):
    root = _root(tmp_path, {"kind": "hook-photo"})
    vid = _ids("off")
    script = _video(root, vid, "export const Hook = () => <Char photo=\"netflix\" />;")
    assert any("(off)" in p for p in adherence_problems(vid, script, root))


def test_waiver_and_code_check(tmp_path):
    root = _root(tmp_path, {"kind": "code", "pattern": r"flag:\s*\"", "what": "a flag fill"})
    vid = _ids("on")
    script = _video(root, vid, "const c = { Denmark: { fill: RED } };")
    assert any("a flag fill" in p for p in adherence_problems(vid, script, root))
    assert adherence_problems(vid, {**script, "experimentWaivers": {"t-photo": "no flag in the table"}}, root) == []
    (root / "remotion/src/videos" / vid / "Hook.tsx").write_text("const c = { Denmark: { fill: RED, flag: \"Denmark\" } };")
    assert adherence_problems(vid, script, root) == []


def test_promise_place_check(tmp_path):
    """Cycle 2 promise-stays-in-hook-place: on, the promise stays in the hook's place on a match; off, it moves."""
    root = _root(tmp_path, {"kind": "promise-place"})
    def script(place: str, transition: str) -> dict:
        return {"template": "short_story", "beats": [
            {"id": "hook", "role": "hook", "params": {"place": ["a city street at night", "the back seat of the car"]}},
            {"id": "promise", "role": "promise", "transition": transition, "params": {"place": place}}]}
    on, off = _ids("on"), _ids("off")
    assert adherence_problems(on, script("the back seat of the car", "match"), root) == []
    assert any("(on)" in p for p in adherence_problems(on, script("the back seat of the car", "whip"), root))
    assert any("(on)" in p for p in adherence_problems(on, script("the city from above", "match"), root))
    assert adherence_problems(off, script("the city from above", "whip"), root) == []
    assert any("(off)" in p for p in adherence_problems(off, script("The back seat of the car", "cut"), root))


def test_topic_facet_check_at_plan(tmp_path):
    """A topic test's side picks its kind of topic at check-plan (owner, 2026-12-05: tech-topic-everyone-used)."""
    from generator.experiments import plan_problems
    root = _root(tmp_path, {"kind": "topic-facet", "facet": "users", "on": ["everyone"], "off": ["many", "few"]})
    on, off = _ids("on"), _ids("off")
    plan = lambda u: {"template": "short_story", "topic": {"facets": {"users": u}}}  # noqa: E731
    assert plan_problems(on, plan("everyone"), root) == []
    assert any("(on)" in p for p in plan_problems(on, plan("few"), root))
    assert plan_problems(off, plan("many"), root) == []
    assert any("(off)" in p for p in plan_problems(off, plan("everyone"), root))
    waived = {**plan("few"), "experimentWaivers": {"t-photo": "no such topic tonight"}}
    assert plan_problems(on, waived, root) == []


def test_topic_facet_check_reads_values_like_facets_do(tmp_path):
    """The facet is compared the way generator/facets.py reads it (auditor, 2026-12-06): case and spaces don't
    matter, and a true/false facet ("odd") matches "true"/"false" in the test as well as a JSON boolean."""
    from generator.experiments import plan_problems
    root = _root(tmp_path, {"kind": "topic-facet", "facet": "users", "on": ["everyone"], "off": ["many", "few"]})
    on = _ids("on")
    assert plan_problems(on, {"template": "short_story", "topic": {"facets": {"users": " Everyone"}}}, root) == []
    (root / "config" / "experiments.json").write_text(json.dumps({"experiments": [
        {"id": "t-photo", "status": "running", "share": 0.5,
         "check": {"kind": "topic-facet", "facet": "odd", "on": ["true"], "off": [False]}}]}))
    off = _ids("off")
    assert plan_problems(on, {"topic": {"facets": {"odd": True}}}, root) == []
    assert any("(on)" in p for p in plan_problems(on, {"topic": {"facets": {"odd": False}}}, root))
    assert plan_problems(off, {"topic": {"facets": {"odd": False}}}, root) == []
