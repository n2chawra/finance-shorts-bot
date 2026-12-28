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


# the tech channel's own vocabulary (owner, 2026-12-05): a visibly moving payoff vs an invisible one
TECH_SLUG = "how-tech-and-ai-actually-work-chips-ai-p"


def _tech(visible, users="many", odd=False):
    return {"visible": visible, "users": users, "scale": "vehicle", "odd": odd, "era": "now", "anglo": False}


def _tech_setup(tmp_path, monkeypatch, shorts):
    from generator.channels import cpath
    monkeypatch.setenv("CHANNEL", TECH_SLUG)
    d = tmp_path / "channels" / TECH_SLUG
    d.mkdir(parents=True)
    (d / "channel.json").write_text(json.dumps({"topics": {"facets": "tech"}}))
    vids = cpath(tmp_path, "metrics/videos.json")
    vids.parent.mkdir(parents=True, exist_ok=True)
    vids.write_text(json.dumps({"videos": [
        {"id": i, "format": "short", "stayed": 0.55, "avgViewPct": 60, "views": v, "publishAt": "2026-12-02T10:00:00Z"}
        for i, _, v in shorts]}))
    return [{"id": i, "format": "short", "title": f"Short {i}", "created_at": "2026-12-02T00:00:00+00:00",
             "topic": {"title": f"t {i}", "facets": f}} for i, f, _ in shorts]


def test_channel_picks_its_vocabulary(tmp_path, monkeypatch):
    assert facets.kind_of(tmp_path) == "geo"                     # no channel.json: the geo vocabulary
    _tech_setup(tmp_path, monkeypatch, [])
    assert facets.kind_of(tmp_path) == "tech"
    f = facets.normalize({"visible": "Motion", "users": "everyone", "odd": True, "region": "europe", "scale": "huge"}, "tech")
    assert f == {"visible": "motion", "users": "everyone", "odd": True}
    assert facets.pairs(f, "tech") == ["visible=motion", "users=everyone", "odd=yes"]
    notes = facets.problems({"visible": "sparkly", "odd": "maybe"}, "tech")
    assert any("visible 'sparkly'" in n for n in notes) and any("odd" in n for n in notes)
    assert facets.normalize({"region": "europe"}) == {"region": "europe"}   # geo unchanged by default


def test_tech_signal_topic_scores_below_motion_topic(tmp_path, monkeypatch):
    shorts = [(f"m{i}", _tech("motion"), 1400) for i in range(4)]
    shorts += [(f"s{i}", _tech("signal"), 120) for i in range(4)]
    entries = _tech_setup(tmp_path, monkeypatch, shorts)
    m = topicfit.model(entries, tmp_path, DAY)
    assert m["vocab"] == "tech"
    assert m["values"]["visible=signal"]["verdict"] == "losing"
    assert m["values"]["visible=motion"]["verdict"] == "winning"
    good, why = topicfit.part(_tech("motion"), m)
    bad, _ = topicfit.part(_tech("signal"), m)
    assert bad < 0 < good and "visible=motion" in why
    assert "visible=signal" in topicfit.summary(m)["losing"]
    notes = topicfit.plan_notes({"topic": {"facets": _tech("signal")}}, entries, tmp_path)
    assert any("visible=signal" in n for n in notes) and all(n.startswith("note:") for n in notes)
    assert topicfit.look_alikes({"title": "x", "facets": _tech("signal")}, m)[0]["id"].startswith("s")


def test_a_legend_is_learned_both_ways_and_has_no_bonus(tmp_path, monkeypatch):
    """Owner, 2026-12-28: American legends work now, but nothing is hard coded: the results decide, up or down."""
    def tag(v):
        return {**_tech("motion"), "legend": v}

    def gap(us, none):
        shorts = [(f"u{i}", tag("american"), us) for i in range(4)] + [(f"n{i}", tag("none"), none) for i in range(4)]
        root = tmp_path / f"{us}-{none}"
        m = topicfit.model(_tech_setup(root, monkeypatch, shorts), root, DAY)
        return topicfit.part(tag("american"), m)[0] - topicfit.part(tag("none"), m)[0]
    assert gap(5000, 300) > 0.5
    assert gap(300, 5000) < -0.5
    assert abs(gap(1000, 1000)) < 0.01
    # no results at all: every value scores the same
    m = topicfit.model(_tech_setup(tmp_path, monkeypatch, []), tmp_path, DAY)
    assert len({topicfit.part(tag(v), m)[0] for v in facets.TECH["legend"]}) == 1
