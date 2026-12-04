"""Topic fit learns what a topic is about, not just its format (owner, 2026-12-04), and is only ever advice."""
import json

from generator import facets, topicfit, topics

DAY = "2026-12-04"


def _facets(scale, fame, change="transform", place="X"):
    return {"places": [place], "region": "europe", "scale": scale, "fame": fame, "change": change,
            "stakes": "world", "era": "now", "anglo": False}


def _setup(tmp_path, shorts, market=None):
    """shorts: [(id, facets, stayed, pct, day)]"""
    (tmp_path / "metrics").mkdir(parents=True, exist_ok=True)
    (tmp_path / "metrics" / "videos.json").write_text(json.dumps({"videos": [
        {"id": i, "format": "short", "stayed": s, "avgViewPct": p, "views": 1000, "publishAt": f"{d}T10:00:00Z", "experiments": {}}
        for i, _, s, p, d in shorts]}))
    if market:
        (tmp_path / "improvement" / "research").mkdir(parents=True, exist_ok=True)
        (tmp_path / "improvement" / "research" / "facets-market.json").write_text(json.dumps({"values": market}))
    return [{"id": i, "format": "short", "title": f"Short {i}", "created_at": f"{d}T00:00:00+00:00",
             "topic": {"title": f"t {i}", "facets": f}} for i, f, _, _, d in shorts]


def test_normalize_keeps_known_values_and_fame_from_pageviews():
    f = facets.normalize({"region": "Polar", "scale": "huge", "fame": "obscure", "fame_views": 412000, "anglo": True})
    assert f == {"region": "polar", "fame": "famous", "anglo": True}
    assert facets.problems({"region": "polar"})   # notes for what is missing
    assert facets.problems(None)


def test_small_obscure_places_lose_and_big_famous_ones_win(tmp_path):
    shorts = [(f"a{i}", _facets("continent", "famous", place=f"Big{i}"), 0.63, 70, "2026-12-01") for i in range(4)]
    shorts += [(f"b{i}", _facets("local", "obscure", place=f"Tiny{i}"), 0.49, 60, "2026-12-01") for i in range(4)]
    entries = _setup(tmp_path, shorts)
    m = topicfit.model(entries, tmp_path, DAY)
    assert m["values"]["scale=local"]["verdict"] == "losing"
    assert m["values"]["fame=famous"]["verdict"] == "winning"
    good, _ = topicfit.part(_facets("continent", "famous"), m)
    bad, _ = topicfit.part(_facets("local", "obscure"), m)
    assert good > 0 > bad
    assert -topicfit.CAP <= bad and good <= topicfit.CAP


def test_one_short_is_a_hint_and_old_shorts_count_less(tmp_path):
    entries = _setup(tmp_path, [("a", _facets("local", "obscure"), 0.40, 60, "2026-12-03"),
                                ("b", _facets("world", "famous"), 0.60, 60, "2026-12-03")])
    m = topicfit.model(entries, tmp_path, DAY)
    assert m["values"]["scale=local"]["verdict"] is None          # one Short: no verdict
    v = m["values"]["scale=local"]
    assert abs(v["stayed"]) < abs(v["stayed_raw"])                  # shrunk toward 0
    assert topicfit._weight(None, topicfit.date(2026, 12, 4)) == 0.5
    assert topicfit._weight(topicfit.date(2026, 11, 20), topicfit.date(2026, 12, 4)) == 0.5   # half-life 14 days


def test_market_prior_moves_an_untried_value_and_fades_with_our_own(tmp_path):
    entries = _setup(tmp_path, [("a", _facets("country", "known"), 0.55, 60, "2026-12-03")],
                     market={"change=overlay": {"n": 30, "lift": 1.0}})
    m = topicfit.model(entries, tmp_path, DAY)
    assert m["values"]["change=overlay"]["n"] == 0 and m["values"]["change=overlay"]["stayed"] > 0
    score, why = topicfit.part(_facets("country", "known", change="overlay"), m)
    assert why["change=overlay"] > 0


def test_the_score_gets_a_fit_part_and_state_shows_look_alikes(tmp_path):
    shorts = [(f"a{i}", _facets("continent", "famous", place="Greenland"), 0.63, 70, "2026-12-01") for i in range(3)]
    shorts += [(f"b{i}", _facets("local", "obscure", place=f"Tiny{i}"), 0.48, 60, "2026-12-01") for i in range(3)]
    entries = _setup(tmp_path, shorts)
    ctx = topics.context(entries, tmp_path)
    t = {"id": "t1", "title": "Greenland again", "found": DAY, "facets": _facets("continent", "famous", place="Greenland")}
    assert topics.score_parts(t, DAY, ctx)["fit"] > 0
    assert "fit" not in topics.score_parts({"id": "t2", "found": DAY}, DAY, ctx)   # no facets: scored as before
    like = topicfit.look_alikes(t, ctx["fit"])
    assert like and like[0]["id"].startswith("a")


def test_plan_notes_never_fail(tmp_path):
    shorts = [(f"b{i}", _facets("local", "obscure", place=f"Tiny{i}"), 0.45, 60, "2026-12-02") for i in range(3)]
    shorts += [(f"a{i}", _facets("world", "famous", place=f"Big{i}"), 0.62, 60, "2026-12-02") for i in range(3)]
    entries = _setup(tmp_path, shorts)
    notes = topicfit.plan_notes({"topic": {"facets": _facets("local", "obscure")}}, entries, tmp_path)
    assert notes and all(n.startswith("note:") for n in notes)
    assert any("scale=local" in n for n in notes)
    assert topicfit.plan_notes({"topic": {}}, entries, tmp_path)[0].startswith("note:")
