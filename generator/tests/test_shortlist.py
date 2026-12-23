"""The research shortlist: twelve candidates, a five-question card, three kept, and predictions scored on verdicts."""
import json
from pathlib import Path

from generator import shortlist

DAY = "2026-12-24"
URLS = ["https://youtube.com/shorts/aaa", "https://youtube.com/shorts/bbb"]


def card(**no: bool) -> dict:
    """A complete card, every answer yes except the questions named."""
    c = {q: {"yes": q not in no, "why": f"evidence for {q}"} for q in shortlist.CARD}
    if c["proof"]["yes"]:
        c["proof"]["urls"] = list(URLS)
    return c


def cand(i: int, kept: bool = False, **over) -> dict:
    c = {"subject": f"Subject {i}", "title": f"What subject {i} looks like", "format": "what_if_swap",
         "source": shortlist.SOURCES[i % 3], "source_ref": f"where subject {i} came from", "card": card(),
         "predicted": "normal", "kept": kept}
    c.update({"feed_id": f"{DAY}-subject-{i}"} if kept else {"lost_because": "weaker first second than the kept ones"})
    return {**c, **over}


def write(root: Path, cands: list[dict], topics: list[dict] | None = None, **top) -> None:
    folder = root / "improvement" / "research"
    (folder / "shortlist").mkdir(parents=True, exist_ok=True)
    (folder / "shortlist" / f"{DAY}.json").write_text(json.dumps({"day": DAY, "gap": None, "candidates": cands, **top}), encoding="utf-8")
    if topics is None:
        topics = [{"id": c["feed_id"], "title": c["title"], "stories": [c["format"]], "found": DAY, "status": "new",
                   "card": c["card"], "predicted": c["predicted"]} for c in cands if c.get("kept")]
    (folder / "topics.json").write_text(json.dumps({"topics": topics}), encoding="utf-8")


def night(kept: int = 3, n: int = 12) -> list[dict]:
    return [cand(i, kept=i < kept) for i in range(n)]


def test_a_full_night_passes(root: Path) -> None:
    write(root, night())
    assert shortlist.problems(DAY, root) == []


def test_no_shortlist_is_a_problem(root: Path) -> None:
    assert "no shortlist" in shortlist.problems(DAY, root)[0]


def test_twelve_candidates_or_a_stated_reason(root: Path) -> None:
    write(root, night(n=7))
    assert any("7 candidates" in p for p in shortlist.problems(DAY, root))
    write(root, night(n=7), fewer_because="a new channel: only seven subjects have any proof yet")
    assert shortlist.problems(DAY, root) == []


def test_every_question_needs_an_answer_and_evidence(root: Path) -> None:
    cands = night()
    del cands[5]["card"]["wondered"]
    cands[6]["card"]["known"]["why"] = " "
    cands[7]["card"]["proof"]["urls"] = URLS[:1]
    write(root, cands)
    found = "\n".join(shortlist.problems(DAY, root))
    assert "candidate 6 (Subject 5): card.wondered needs `yes`" in found
    assert "candidate 7 (Subject 6): card.known needs one line of evidence" in found
    assert "candidate 8 (Subject 7): card.proof is yes, so `urls`" in found


def test_a_lost_candidate_says_why_and_names_its_source(root: Path) -> None:
    cands = night()
    cands[4]["lost_because"] = ""
    cands[5]["source"] = "a hunch"
    write(root, cands)
    found = "\n".join(shortlist.problems(DAY, root))
    assert "candidate 5 (Subject 4): a candidate that lost says why" in found
    assert "candidate 6 (Subject 5): `source` is one of" in found


def test_one_source_for_everything_is_refused(root: Path) -> None:
    write(root, [cand(i, kept=i < 3, source="breakout") for i in range(12)])
    assert any("draw on at least 2" in p for p in shortlist.problems(DAY, root))


def test_kept_needs_four_yes_proof_and_a_good_prediction(root: Path) -> None:
    cands = night()
    cands[0]["card"] = card(known=False, wondered=False)
    cands[1]["card"] = card(proof=False)
    cands[2]["predicted"] = "flop"
    write(root, cands)
    found = "\n".join(shortlist.problems(DAY, root))
    assert "Subject 0): kept, but only 3 of 5 yes" in found
    assert "Subject 1): kept, but no exact-subject proof" in found
    assert "Subject 2): kept, but predicted 'flop'" in found


def test_missing_proof_may_be_waived_with_a_reason(root: Path) -> None:
    cands = night()
    cands[1]["card"] = card(proof=False)
    cands[1]["proof_waived"] = "nobody has told it yet; the sibling of our best Short on both platforms"
    write(root, cands)
    assert shortlist.problems(DAY, root) == []


def test_at_most_three_kept_unless_the_next_days_have_a_gap(root: Path) -> None:
    write(root, night(kept=5))
    assert any("5 kept: keep the best 3" in p for p in shortlist.problems(DAY, root))
    write(root, night(kept=5), gap={"formats": ["what_if_swap"], "not_categories": ["what-if"]})
    assert shortlist.problems(DAY, root) == []


def test_a_kept_topic_is_in_the_feed_with_its_card_and_prediction(root: Path) -> None:
    cands = night()
    feed = [{"id": cands[0]["feed_id"], "stories": ["what_if_swap"], "found": DAY, "predicted": "normal"},
            {"id": cands[1]["feed_id"], "stories": ["what_if_swap"], "found": DAY, "card": card(), "predicted": "hit"},
            {"id": f"{DAY}-walked-in", "stories": ["what_if_swap"], "found": DAY, "card": card(), "predicted": "hit"}]
    write(root, cands, feed)
    found = "\n".join(shortlist.problems(DAY, root))
    assert "carries no complete `card`" in found
    assert f"feed topic {cands[1]['feed_id']} must carry \"predicted\": 'normal'" in found
    assert f"its `feed_id` '{cands[2]['feed_id']}' is not in the topic feed" in found
    assert f"feed topic {DAY}-walked-in was added on {DAY} without being a kept candidate" in found


def test_a_video_runs_own_topic_and_a_trend_need_no_shortlist(root: Path) -> None:
    cands = night()
    own = [{"id": c["feed_id"], "stories": [c["format"]], "found": DAY, "card": c["card"], "predicted": c["predicted"]} for c in cands[:3]]
    write(root, cands, own + [{"id": "filled", "found": DAY, "added_by": "video run v-20261224-01"},
                              {"id": "trend", "found": DAY, "priority": "trending"},
                              {"id": "long", "found": DAY, "format": "long"}])
    assert shortlist.problems(DAY, root) == []


def lessons(root: Path, *lines: str) -> None:
    f = root / "improvement" / "research" / "topic-lessons.md"
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text("# Topic lessons\n\n" + "\n".join(lines) + "\n", encoding="utf-8")


def test_lessons_stay_short_dated_and_newest_first(root: Path) -> None:
    lessons(root, "- 2026-12-24 · hit · v-20261220-61 · t-a · had: a known name, payoff in frame 0",
            "- 2026-12-23 · flop · v-20261219-62 · t-b · lacked: nobody wondered about it")
    assert shortlist.lesson_problems(root) == []
    lessons(root, "- 2026-12-22 · flop · v-1 · t-b · lacked: a known name", "- 2026-12-24 · hit · v-2 · t-a · had: proof",
            "- it did badly")
    found = "\n".join(shortlist.lesson_problems(root))
    assert "newest first" in found and "a lesson reads" in found
    lessons(root, *[f"- 2026-12-24 · hit · v-{i} · t-{i} · had: proof" for i in range(shortlist.MAX_LESSONS + 1)])
    assert any("keep the newest 40" in p for p in shortlist.lesson_problems(root))


def test_scorecard_counts_predictions_against_verdicts(root: Path) -> None:
    cands = night()
    cands[0]["predicted"] = "hit"
    write(root, cands)
    lessons(root, f"- 2026-12-24 · flop · v-3 · {cands[2]['feed_id']} · lacked: the payoff in frame 0")
    rows = [{"id": "v-1", "feed_id": cands[0]["feed_id"], "verdict": "hit"},
            {"id": "v-2", "feed_id": cands[1]["feed_id"], "verdict": "normal"},
            {"id": "v-3", "feed_id": cands[2]["feed_id"], "verdict": "flop"},
            {"id": "v-4", "feed_id": "an-older-topic", "verdict": "flop"},
            {"id": "v-5", "feed_id": cands[1]["feed_id"], "verdict": "not shown"}]
    c = shortlist.scorecard(rows, root)
    assert (c["measured"], c["right"], c["hit_rate"], c["kept_not_flop"]) == (3, 2, 0.67, 0.67)
    assert (c["no_prediction"], c["not_judged"]) == (1, 1)
    # the hit and the older flop have no lesson yet; v-3's flop does
    assert [u["video"] for u in c["unwritten"]] == ["v-1", "v-4"]
    assert "2 of 3 predictions right (67%)" in shortlist.line(c)


def test_scorecard_without_results_says_so(root: Path) -> None:
    write(root, night())
    c = shortlist.scorecard(None, root, note="generator.results is not in this checkout: no verdicts yet")
    assert c["measured"] == 0 and c["hit_rate"] is None
    assert shortlist.line(c).startswith("Hit rate: not measured")


def test_results_rows_in_either_shape() -> None:
    rows = [{"id": "v-1", "verdict": "hit"}]
    assert shortlist.rows_of(rows) == rows
    assert shortlist.rows_of({"channel": "x", "median": {"yt": 900}, "shorts": rows}) == rows
    assert shortlist.rows_of({"error": "none"}) == []
    assert shortlist._topic_id({"topic": {"feed_id": "t-1"}}) == "t-1" and shortlist._topic_id({"topic_id": "t-2"}) == "t-2"


def test_a_pruned_topics_prediction_comes_from_the_shortlist(root: Path) -> None:
    write(root, night(), topics=[])
    assert shortlist.predictions(root) == {f"{DAY}-subject-{i}": "normal" for i in range(3)}
