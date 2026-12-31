"""Never a slot lost to the mix, a category or the feed (owner, 2026-12-23): the mix rule only waits for a format that
every other rule lets through, and `next_up` plans the next videos by the rules check-plan uses."""
import json
from pathlib import Path

import pytest

from generator import formats, run, topics, variety

from .conftest import NOW, entry, make_plan

EX = [{"title": "t", "views": 5_000_000, "url": "u"}]
# Naksha Bharat on 23 Dec 2026: two formats under quota, three at it
MIX = {"every_state": 4, "india_and_world": 3, "what_if_swap": 3, "size_battle": 2, "borders_strategy": 2, "old_format": 0}
TOLD = ["size_battle", "borders_strategy", "what_if_swap", "every_state", "size_battle", "what_if_swap", "borders_strategy",
        "every_state", "india_and_world", "every_state", "india_and_world", "what_if_swap"]
WORDS = "amber birch cedar delta ember fjord grove heron iris jade koala lemur maple nectar".split()


@pytest.fixture(autouse=True)
def _clock(monkeypatch: pytest.MonkeyPatch, packless) -> None:
    monkeypatch.setattr(run.history, "now", lambda: NOW)


def topic(i: int, story: str, category: str | None = None, **more) -> dict:
    return {"id": f"t{i}", "title": f"{WORDS[i]} {WORDS[-1 - i]} {story}", "category": category or story, "stories": [story],
            "status": "new", "found": "2026-10-12", "kind": "evergreen", "reach": "global", **more}


def setup(root: Path, feed: list[dict], told: list[str] = TOLD, mix: dict = MIX) -> list[dict]:
    for path, data in ((formats.FILE, {"formats": [{"id": k, "format": "short", "name": k, "mix": m, "examples": EX} for k, m in mix.items()]}),
                       (topics.FILE, {"topics": feed})):
        (root / path).parent.mkdir(parents=True, exist_ok=True)
        (root / path).write_text(json.dumps(data), encoding="utf-8")
    return [{**entry(i, category=s), "story": s, "format": "short"} for i, s in enumerate(told)]


def test_a_blocked_category_never_holds_the_slot(root: Path) -> None:
    es = setup(root, [topic(0, "every_state"), topic(1, "india_and_world"), topic(2, "size_battle"), topic(3, "old_format")])
    can = run.open_short_stories(es, root)
    assert can == {"size_battle"}      # the two under quota sit in a category of the last 3; mix 0 is never open
    assert formats.mix_problems(make_plan(story="size_battle"), es, root, "short", can) == []
    assert formats.mix_problems(make_plan(story="old_format"), es, root, "short", can)
    assert run.next_up(es, root)["picks"][0]["story"] == "size_battle"


def test_the_quota_still_holds_while_a_due_format_can_be_told(root: Path) -> None:
    es = setup(root, [topic(0, "every_state", "films"), topic(2, "size_battle")])
    can = run.open_short_stories(es, root)
    assert formats.mix_problems(make_plan(story="size_battle"), es, root, "short", can)
    assert run.next_up(es, root)["picks"][0]["story"] == "every_state"


def test_a_format_told_last_may_be_told_again(root: Path) -> None:
    """Owner, 2026-12-31: a format that works keeps going; the mix still sends the slot to the one most behind."""
    es = setup(root, [topic(0, "machine_works", "trains"), topic(1, "tech_icons", "chips")],
               ["tech_icons"] * 4 + ["machine_works"], {"machine_works": 8, "tech_icons": 4})
    es = [{**e, "topic": {**e["topic"], "category": f"c{i}"}} for i, e in enumerate(es)]
    can = run.open_short_stories(es, root)
    assert can == {"machine_works", "tech_icons"}
    assert formats.mix_problems(make_plan(story="machine_works"), es, root, "short", can) == []
    assert run.next_up(es, root)["picks"][0]["story"] == "machine_works"


def test_a_group_cap_is_never_loosened(root: Path) -> None:
    es = setup(root, [topic(0, "war", "wars")], ["war", "calm", "war", "calm", "war", "calm"], {"war": 5, "calm": 1})
    data = json.loads((root / formats.FILE).read_text(encoding="utf-8"))
    data["formats"][0]["group"] = "war"
    (root / formats.FILE).write_text(json.dumps(data), encoding="utf-8")
    row = {r["id"]: r for r in formats.due(es, root, "short", run.open_short_stories(es, root))}["war"]
    assert row["blocked"] and "cap 3" in row["why"]


def test_next_up_keeps_every_variety_rule_and_names_the_gap(root: Path) -> None:
    feed = [topic(i, s) for i, s in enumerate(["every_state", "india_and_world", "size_battle", "borders_strategy", "what_if_swap"])]
    es = setup(root, feed)
    up = run.next_up(es, root)
    seen = [e["topic"]["category"] for e in es]
    for p in up["picks"]:
        assert p["category"] not in seen[-variety.CATEGORY_WINDOW:]
        seen.append(p["category"])
    assert len({p["feed_id"] for p in up["picks"]}) == len(up["picks"]) == 5
    assert up["gap"]["after"] == 5 and up["gap"]["formats"] and "old_format" not in up["gap"]["formats"]
    assert up["gap"]["not_categories"] == sorted(seen[-3:])


def test_an_empty_feed_names_what_to_fill(root: Path) -> None:
    es = setup(root, [])
    up = run.next_up(es, root)
    assert up["picks"] == [] and up["gap"]["after"] == 0
    assert set(up["gap"]["formats"]) == {"every_state", "india_and_world"}


def test_a_local_topic_over_its_quota_is_not_open(root: Path) -> None:
    es = setup(root, [topic(2, "size_battle", reach="local")])
    es = [{**e, "topic": {**e["topic"], "reach": "local"}} for e in es]
    assert run.open_short_stories(es, root) == set()
