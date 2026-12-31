"""The Reel judge (owner, 2026-12-25): fixed bars, kinds that rest, lanes, and never a lost slot."""
from datetime import datetime, timedelta, timezone

from generator import reeljudge as rj

POSTED = datetime(2026, 12, 1, 8, 0, tzinfo=timezone.utc)


def video(plays, hours, **more) -> dict:
    return {"id": "v", "fbPlays": plays, "fbPostedAt": POSTED.isoformat(), "fbAt": (POSTED + timedelta(hours=hours)).isoformat(), **more}


def reel(v: str, day: int = 1, stage: str = "48h", kind: str = "k", cause=None) -> dict:
    return {"kind": kind, "verdict": v, "stage": stage, "cause": cause, "postedAt": f"2026-12-{day:02d}T08:00:00Z",
            "plays": {"stuck": 200, "moving": 3500, "breakout": 25_000}.get(v, 0)}


def status(rows, before=None, today="2026-12-20") -> dict:
    return rj.judge_kinds(rows, {}, before or {}, today)[0][0]


def test_verdicts_use_fixed_bars_not_the_median() -> None:
    assert rj.verdict(video(208, 60)) == ("stuck", "48h")
    assert rj.verdict(video(208, 30)) == ("stuck", "24h")
    assert rj.verdict(video(208, 10)) == ("waiting", None)
    assert rj.verdict(video(4841, 10)) == ("moving", "24h")          # it can only go up
    assert rj.verdict(video(2999, 60)) == ("stuck", "48h")           # owner, 2026-12-30: the bar is 3,000, was 1,000
    assert rj.verdict(video(3000, 60)) == ("moving", "48h")
    assert rj.verdict(video(19_999, 60))[0] == "moving"              # owner, 2026-12-31: only a take-off is a winner
    assert rj.verdict(video(20_000, 60))[0] == "breakout"
    assert rj.verdict(video(22, 60))[0] == "not shown"
    assert rj.verdict(video(22, 30))[0] == "waiting"
    assert rj.verdict(video(3500, 200, fbPlays48h=300))[0] == "moving"   # a late riser
    assert rj.verdict(video(None, 60))[0] == "waiting"


def test_three_stuck_in_a_row_rest_a_kind_and_a_pass_breaks_the_row() -> None:
    assert status([reel("stuck")] * 2)["status"] == "testing"
    k = status([reel("stuck")] * 3)
    assert (k["status"], k["restUntil"]) == ("resting", "2027-01-19")
    assert status([reel("stuck"), reel("moving"), reel("stuck"), reel("stuck")])["status"] == "testing"
    assert status([reel("stuck")] * 2 + [reel("stuck", stage="24h")])["status"] == "testing"     # a first read never rests one
    assert status([reel("stuck", cause="opening")] * 3)["status"] == "resting"                   # a cause is no excuse
    assert status([reel("not shown")] * 4)["status"] == "new"


def test_a_rested_kind_gets_one_try() -> None:
    before = {"kinds": [{"id": "k", "status": "resting", "restUntil": "2026-12-15", "why": "x"}]}
    old = [reel("stuck")] * 3
    assert status(old, before)["status"] == "testing"
    assert status(old + [reel("stuck", 16)], before)["restUntil"] == "2027-01-19"
    assert status(old + [reel("breakout", 16)], before)["status"] != "resting"
    assert status(old, before, "2026-12-14")["status"] == "resting"


def test_proven_needs_two_passes_or_a_breakout() -> None:
    assert status([reel("moving")])["status"] == "testing"
    assert status([reel("moving")] * 2)["status"] == "proven"
    assert status([reel("breakout"), reel("stuck"), reel("stuck")])["status"] == "proven"


def test_only_a_take_off_proves_a_kind_once_the_page_has_one() -> None:
    """Owner, 2026-12-31: the Osprey (4K) proved the same kind as Big Boy (825K)."""
    rows = [reel("breakout", kind="train"), reel("stuck", kind="train")] + [reel("moving", kind="jet")] * 4
    kinds = {k["id"]: k for k in rj.judge_kinds(rows, {}, {}, "2026-12-20")[0]}
    assert (kinds["train"]["status"], kinds["train"]["tookOff"], kinds["jet"]["status"]) == ("proven", 1, "testing")
    ctx = {"kf": {"assign": {"t": "train", "j": "jet"}}, "kinds": kinds, "judged": 6, "passed": 5, "tookOff": 1}
    assert rj.part({"id": "t"}, ctx) > 0 > rj.part({"id": "j"}, ctx)


def test_under_a_take_off_the_kind_with_more_views_comes_first() -> None:
    """Owner, 2026-12-31: with kinds at 5K, 8K and five Reels at 15K, all past 3,000, the 15K one gets priority."""
    at = lambda kind, plays, n: [{**reel("moving", kind=kind), "plays": plays} for _ in range(n)]
    rows = at("low", 5000, 3) + at("mid", 8000, 3) + at("high", 15_000, 5)
    kinds = {k["id"]: k for k in rj.judge_kinds(rows, {}, {}, "2026-12-20")[0]}
    ctx = {"kf": {"assign": {i: i for i in kinds}}, "kinds": kinds, "judged": 11, "passed": 11, "tookOff": 0, "typical": round(rj.typical(rows))}
    parts = {i: rj.part({"id": i}, ctx) for i in kinds}
    assert parts["high"] > parts["mid"] > parts["low"] and parts["high"] - parts["mid"] > 0.4
    assert [t["id"] for t in rj.order([{"id": i} for i in kinds], [], ctx, lambda t: rj.part(t, ctx))] == ["high", "mid", "low"]
    # on a Page that had a take-off long ago, a kind well over its usual plays is proven without one
    old = [reel("breakout", kind="old")] + at("low", 4000, 12) + at("high", 15_000, 2)
    status_of = {k["id"]: k["status"] for k in rj.judge_kinds(old, {}, {}, "2026-12-20")[0]}
    assert (status_of["high"], status_of["low"]) == ("proven", "testing")


def test_only_a_relative_of_a_take_off_gets_the_relative_lane() -> None:
    assert rj.lane({"id": "d"}, CTX) == "relative"                              # nothing took off yet: any passed Reel
    assert rj.lane({"id": "d"}, {**CTX, "winners": {"v-1"}}) == "relative"
    assert rj.lane({"id": "d"}, {**CTX, "winners": {"v-2"}}) == "new"


def test_a_weak_topic_waits_whatever_its_lane(monkeypatch) -> None:
    ctx = {**CTX, "kf": {**CTX["kf"], "reviews": {"a": {"score": 5}, "c": {"score": 9}, "d": {"score": 4, "relative_of": "v-1"}}}}
    assert ranked(told("a", 8), ctx) == ["c", "a", "d", "b"]          # d's lane is the most behind, and it still waits
    monkeypatch.setattr(rj, "scorer", lambda entries, root: lambda t: rj.part(t, ctx))
    pick = lambda ids: [t["id"] for t in rj.choices([{"id": i} for i in ids], [], None, ctx)]
    assert pick("dcba") == ["a", "c"] and pick("db") == ["d", "b"]    # only weak ones left: the slot is still filled


def test_kinds_change_once_a_day() -> None:
    before = {"kinds": [{"id": "k", "status": "testing", "why": "x"}], "changes": [{"at": "2026-12-20"}]}
    kinds, changes = rj.judge_kinds([reel("moving")] * 2, {}, before, "2026-12-20")
    assert kinds[0]["status"] == "testing" and not changes
    kinds, changes = rj.judge_kinds([reel("moving")] * 2, {}, before, "2026-12-21")
    assert kinds[0]["status"] == "proven" and changes[0]["to"] == "proven"


CTX = {"kf": {"assign": {"a": "win", "b": "rest", "c": "try", "d": "try"}, "reviews": {"c": {"score": 9}, "d": {"score": 2, "relative_of": "v-1"}}},
       "kinds": {"win": {"status": "proven", "judged": 3, "passed": 2}, "rest": {"status": "resting", "judged": 3, "passed": 0},
                 "try": {"status": "testing", "judged": 2, "passed": 0}}, "judged": 14, "passed": 4}
TOPICS = [{"id": i} for i in "dcba"]


def ranked(entries: list, ctx: dict = CTX) -> list[str]:
    return [t["id"] for t in rj.order(TOPICS, entries, ctx, lambda t: rj.part(t, ctx))]


def told(feed_id: str, n: int) -> list[dict]:
    return [{"id": f"{feed_id}{i}", "topic": {"feed_id": feed_id}, "story": "s"} for i in range(n)]


def test_the_lane_most_behind_comes_first_and_resting_kinds_last() -> None:
    ctx = {**CTX, "kf": {**CTX["kf"], "reviews": {"c": {"score": 9}, "d": {"score": 5, "relative_of": "v-1"}}}}
    assert ranked([], ctx) == ["a", "d", "c", "b"]                  # 8 proven, 4 relative, 2 new
    assert ranked(told("a", 8), ctx) == ["d", "c", "a", "b"]
    assert ranked(told("a", 8) + told("d", 4), ctx) == ["c", "a", "d", "b"]


def test_a_page_with_few_reels_tries_every_kind_in_turn() -> None:
    ctx = {**CTX, "judged": 3, "kf": {**CTX["kf"], "reviews": {"c": {"score": 9}, "d": {"score": 5}}}}
    assert ranked(told("a", 2) + told("c", 1), ctx)[:2] == ["c", "d"]
    assert ranked(told("c", 2), ctx)[0] == "a"


def test_a_winning_kind_scores_above_a_losing_one() -> None:
    parts = {i: rj.part({"id": i}, {**CTX, "kf": {"assign": CTX["kf"]["assign"]}}) for i in "abc"}
    assert parts["a"] > 0 > parts["c"] > parts["b"]


def test_the_reviewers_scores_are_kept_and_frozen_once_told() -> None:
    def log(reviews, before=(), entries=(), rows=(), today="2026-12-27"):
        return {x["feedId"]: x for x in rj.review_log({"reviews": reviews}, list(before), list(entries), list(rows), {"a": "A"}, today)}
    first = log({"a": {"score": 5, "why": "w", "day": "2026-12-25"}})
    again = log({"a": {"score": 8, "why": "w", "day": "2026-12-26"}}, first.values())
    assert (again["a"]["score"], again["a"]["was"], again["a"]["title"]) == (8, {"score": 5, "day": "2026-12-25"}, "A")
    made = [{"id": "v-1", "title": "T", "created_at": "2026-12-26T15:00:00+00:00", "topic": {"feed_id": "a"}}]
    out = log({}, again.values(), made, [{"id": "v-1", "kind": "k", "verdict": "stuck", "plays": 200, "postedAt": "x"}])["a"]
    assert (out["score"], out["videoId"], out["verdict"], out["plays"]) == (8, "v-1", "stuck", 200)     # the agent cleared it
    late = {"a": {"score": 1, "why": "it stuck", "day": "2026-12-27"}}
    assert log(late, [out], made)["a"]["score"] == 8 and log(late, (), made) == {}                      # never scored in hindsight
    assert log({}, first.values(), today="2027-02-01") == {}                                          # left the feed, never made
