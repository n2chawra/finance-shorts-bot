"""A Short's result is YouTube and Facebook together (owner, 2026-12-23); a channel without Facebook numbers is read
exactly as before."""
import json
from datetime import datetime, timezone

import pytest

from generator import results, saturation, topicfit, topics

NOW = datetime(2026, 12, 23, 12, 0, tzinfo=timezone.utc)


def yt(i, views48, day=15, **extra):
    return {"id": f"v{i}", "format": "short", "views48h": views48, "views": views48, "publishAt": f"2026-12-{day:02d}T10:00:00Z", **extra}


def both(i, views48, plays48, day=15, **extra):
    return yt(i, views48, day, fbPlays48h=plays48, fbPlays=plays48, fbPostedAt=f"2026-12-{day:02d}T13:00:00Z", **extra)


def test_the_number_is_the_48_hour_figure_else_the_total_once_48_hours_old():
    assert results.number({"views48h": 900, "views48hLive": 950, "views": 2000}, "youtube", NOW) == 900
    assert results.number({"views48hLive": 950, "views": 2000}, "youtube", NOW) == 950
    assert results.number({"views": 2000, "publishAt": "2026-12-20T10:00:00Z"}, "youtube", NOW) == 2000
    assert results.number({"views": 2000, "publishAt": "2026-12-22T10:00:00Z"}, "youtube", NOW) is None     # too new
    assert results.number({"fbPlays48h": 700, "fbPlays": 5000}, "facebook", NOW) == 700
    assert results.number({"fbPlays": 5000, "fbPostedAt": "2026-12-20T10:00:00Z"}, "facebook", NOW) == 5000
    assert results.number({"fbPlays": 5000, "fbPostedAt": "2026-12-22T13:00:00Z"}, "facebook", NOW) is None
    assert results.number({"fbPlays": None, "views": None}, "facebook", NOW) is None


def test_shown_needs_the_platforms_floor():
    assert not results.shown({"views48h": 3}, "youtube", NOW)
    assert results.shown({"views48h": results.YT_MIN_SHOWN}, "youtube", NOW)
    assert not results.shown({"fbPlays48h": results.FB_MIN_SHOWN - 1}, "facebook", NOW)
    assert not results.shown({}, "facebook", NOW)
    assert results.unseen_on_youtube({"views48h": 2, "views": 3}) and not results.unseen_on_youtube({"views": 900})
    assert not results.unseen_on_youtube({"stayed": 0.5})          # no count at all is not "never shown"


def test_medians_and_a_youtube_only_channel_is_all_youtube():
    vids = [yt(i, x) for i, x in enumerate([400, 800, 1000, 1200, 30])]
    b = results.base(vids, NOW)
    assert b["median"] == {"youtube": 800, "facebook": None}
    assert b["weights"] == {"youtube": 1.0, "facebook": 0.0} and b["two"] is False
    assert b["measured"] == {"youtube": 4, "facebook": 0}


def test_a_youtube_only_channel_reads_exactly_its_youtube_numbers():
    vids = [yt(i, x) for i, x in enumerate([400, 800, 1000, 1200, 30])]
    vids.append({"id": "live", "format": "short", "views48hLive": 640, "publishAt": "2026-12-22T10:00:00Z"})
    b = results.base(vids, NOW)
    assert [results.equivalent_views(v, b) for v in vids] == [400, 800, 1000, 1200, 30, 640]   # the 30-view flop still counts
    # a few Reels (under MIN_MEASURED shown) change nothing
    few = [both(i, x, 9000) for i, x in enumerate([400, 800, 1000])] + [yt(3, 1200), yt(4, 30)]
    b = results.base(few, NOW)
    assert b["two"] is False and [results.equivalent_views(v, b) for v in few] == [400, 800, 1000, 1200, 30]
    assert results.per_platform(few[0], b).keys() == {"youtube"}
    # the channel's own rule (topics.shownOnly) drops the Short YouTube never showed even then
    strict = results.base(few, NOW, strict=True)
    assert results.equivalent_views(few[4], strict) is None and results.equivalent_views(few[0], strict) == 400


def test_weights_are_each_platforms_share_of_recent_views_with_a_floor():
    vids = [both(i, 1000, 3000) for i in range(6)]
    b = results.base(vids, NOW)
    assert b["two"] and b["weights"] == {"youtube": 0.25, "facebook": 0.75}
    huge = [both(i, 1000, 99000) for i in range(6)]
    assert results.base(huge, NOW)["weights"] == {"youtube": results.WEIGHT_FLOOR, "facebook": 1 - results.WEIGHT_FLOOR}
    tiny = [both(i, 10000, 200) for i in range(6)]
    assert results.base(tiny, NOW)["weights"]["facebook"] == results.WEIGHT_FLOOR
    # only the last WEIGHT_DAYS days count: old Facebook plays don't
    old = [both(i, 1000, 99000, day=1) for i in range(6)] + [both(10 + i, 1000, 1000, day=20) for i in range(6)]
    assert results.base(old, NOW)["weights"] == {"youtube": 0.5, "facebook": 0.5}


def test_combined_is_the_weighted_mean_of_the_platforms_that_showed_it():
    vids = [both(i, 1000, 3000) for i in range(6)]
    hit_fb = both(7, 1000, 12000)            # typical on YouTube, 4x on Facebook
    unseen_yt = both(8, 3, 12000)            # YouTube never showed it: Facebook alone
    unseen_fb = both(9, 2000, 20)            # Facebook never showed it: YouTube alone
    nowhere = both(10, 3, 20)
    b = results.base(vids, NOW)
    assert results.combined(vids[0], b) == pytest.approx(0.0, abs=1e-6)
    assert results.combined(hit_fb, b) == pytest.approx(0.75 * 2.0, abs=0.01)
    assert results.combined(unseen_yt, b) == pytest.approx(2.0, abs=0.01)
    assert results.combined(unseen_fb, b) == pytest.approx(1.0, abs=0.01)
    assert results.combined(nowhere, b) is None and results.equivalent_views(nowhere, b) is None
    assert results.equivalent_views(unseen_yt, b) == pytest.approx(4000, rel=0.01)     # as YouTube views: 4x our median
    assert results.equivalent_views(vids[0], b) == pytest.approx(1000, abs=0.5)
    far = both(11, 1000, 3000 * 1000)
    assert results.result(far, "facebook", b) == results.RESULT_CLAMP


def test_flop_only_when_weak_everywhere_it_was_shown_and_hit_when_strong_on_either():
    vids = [both(i, 1000, 3000) for i in range(6)]
    b = results.base(vids, NOW)
    assert results.verdict(both(1, 200, 12000), b) == "hit"          # a Facebook hit is never a YouTube flop
    assert results.verdict(both(1, 3, 12000), b) == "hit"            # Facebook alone
    assert results.verdict(both(1, 200, 3000), b) == "normal"        # weak on YouTube only
    assert results.verdict(both(1, 200, 600), b) == "flop" and results.flop(both(1, 200, 600), b)
    assert results.verdict(both(1, 200, 20), b) == "flop"            # Facebook never showed it: YouTube alone decides
    assert results.verdict(both(1, 4000, 600), b) == "hit" and results.hit(both(1, 4000, 600), b)
    assert results.verdict(both(1, 3, 20), b) == "not shown"
    solo = results.base([yt(i, 1000) for i in range(6)], NOW)
    assert results.verdict(yt(1, 3), solo) == "not shown"            # Longwa
    assert results.verdict(yt(1, 300), solo) == "flop" and results.verdict(yt(1, 2500), solo) == "hit"
    assert results.verdict(both(1, 300, 99000), solo) == "flop"      # Facebook doesn't count on this channel yet


def test_shares_and_followers_add_a_small_capped_bonus():
    vids = [both(i, 1000, 3000, fbShares=30, fbFollowers=6) for i in range(6)]
    b = results.base(vids, NOW)
    plain = results.result(vids[0], "facebook", b)
    assert plain == pytest.approx(0.0, abs=0.05)
    shared = results.result(both(7, 1000, 3000, fbShares=300, fbFollowers=60), "facebook", b)
    cold = results.result(both(8, 1000, 3000, fbShares=0, fbFollowers=0), "facebook", b)
    assert shared == pytest.approx(results.FB_SHARE_W + results.FB_FOLLOW_W, abs=0.02) and shared <= results.FB_BONUS_CAP
    assert cold == pytest.approx(-(results.FB_SHARE_W + results.FB_FOLLOW_W), abs=0.02)
    assert results.result(both(9, 1000, 3000), "facebook", b) == pytest.approx(0.0, abs=1e-6)   # no counts: no bonus


def _channel(tmp_path, vids, entries=None):
    (tmp_path / "metrics").mkdir(parents=True, exist_ok=True)
    (tmp_path / "metrics" / "videos.json").write_text(json.dumps({"videos": vids}))
    if entries is not None:
        (tmp_path / "history").mkdir(exist_ok=True)
        (tmp_path / "history" / "history.json").write_text(json.dumps(entries))


def test_table_names_every_recent_short_with_its_verdict(tmp_path, monkeypatch, capsys):
    vids = [both(i, 1000, 3000, day=12) for i in range(6)]
    vids += [both(7, 3, 12000, day=20, fbShares=40, fbFollowers=9, title="Longwa"), both(8, 3, 20, day=20),
             {"id": "v9", "format": "short", "views": 400, "publishAt": "2026-12-23T06:00:00Z"},
             both(10, 1000, 3000, day=1)]
    _channel(tmp_path, vids, [{"id": "v7", "format": "short", "title": "t", "topic": {"feed_id": "2026-12-08-longwa"}}])
    t = results.table(tmp_path, days=14, now=NOW)
    by = {r["id"]: r for r in t["shorts"]}
    assert "v10" not in by and t["shorts"][0]["id"] == "v9"          # the window, newest first
    assert by["v7"]["verdict"] == "hit" and by["v7"]["feed_id"] == "2026-12-08-longwa" and by["v7"]["title"] == "Longwa"
    assert by["v7"]["youtube48h"] == 3 and by["v7"]["facebookPlays"] == 12000 and by["v7"]["shares"] == 40
    assert by["v7"]["youtube"] is None and by["v7"]["facebook"] > 1
    assert by["v8"]["verdict"] == "not shown" and by["v8"]["combined"] is None
    assert by["v9"]["verdict"] == "too new" and by["v0"]["verdict"] == "normal"
    assert t["weights"]["facebook"] > 0.5 and t["medians"]["youtube"] == 1000 and t["facebookCounts"] is True
    monkeypatch.setattr(results, "ROOT", tmp_path)
    assert results.main(["--days", "30", "--json"]) == 0
    assert {r["id"]: r["verdict"] for r in json.loads(capsys.readouterr().out)["shorts"]}["v7"] == "hit"
    assert results.main(["--days", "30"]) == 0 and "not shown" in capsys.readouterr().out


def test_our_median_is_unchanged_without_facebook_and_combined_with_it(tmp_path):
    _channel(tmp_path, [yt(i, x) for i, x in enumerate([30, 400, 800, 1000, 1200])])
    assert saturation.our_median(tmp_path) == 800                    # the 30-view Short counts, as before
    _channel(tmp_path, [both(i, 1000, 3000) for i in range(6)] + [both(7, 3, 12000), both(8, 3, 20)])
    assert saturation.our_median(tmp_path) == pytest.approx(1000, abs=1)   # v7 reads 4,000; v8 has no result


FACETS = {"places": ["X"], "region": "south_asia", "scale": "local", "fame": "obscure", "change": "oddity",
          "stakes": "local", "era": "now", "anglo": False}
BIG = {**FACETS, "scale": "country", "fame": "famous", "change": "overlay"}


def _fit_channel(tmp_path, monkeypatch, vids, rules=None):
    entries = [{"id": v["id"], "format": "short", "title": v["id"], "created_at": "2026-12-15T00:00:00+00:00",
                "topic": {"title": v["id"], "category": "borders" if v["id"] == "lost" else "size",
                          "facets": FACETS if v["id"] == "lost" else BIG}} for v in vids]
    _channel(tmp_path, vids, entries)
    monkeypatch.setattr(topics, "rules", lambda root=None: rules or {})
    return entries


def test_a_short_youtube_never_showed_teaches_nothing_about_stayed_to_watch(tmp_path, monkeypatch):
    vids = [yt(i, 1000, stayed=0.53, avgViewPct=55) for i in range(6)]
    vids.append({**yt(0, 2, stayed=0.98, avgViewPct=140), "id": "lost"})           # Longwa: 3 views, "98% stayed"
    entries = _fit_channel(tmp_path, monkeypatch, vids)
    m = topicfit.model(entries, tmp_path, "2026-12-23")
    assert m["base"]["stayed"] == 0.53 and m["reach"] is False
    assert m["values"]["scale=local"]["n"] == 0 and m["values"]["scale=local"]["stayed"] == 0.0
    assert topicfit.part(FACETS, m)[0] <= topicfit.part(BIG, m)[0] + topicfit.EXPLORE_MAX
    ctx = topics.context(entries, tmp_path)
    assert ctx["categories"]["borders"]["stayed_n"] == 0 and ctx["categories"]["borders"]["n"] == 1   # views as before


def test_reach_is_the_channels_choice_and_reads_the_combined_result(tmp_path, monkeypatch):
    vids = [both(i, 1000, 3000, stayed=0.53, avgViewPct=55) for i in range(6)]
    vids.append({**both(0, 2, 24000, stayed=0.98, avgViewPct=140), "id": "lost"})  # unseen on YouTube, 8x on Facebook
    entries = _fit_channel(tmp_path, monkeypatch, vids)
    assert topicfit.learns_reach(tmp_path) is False and "reach" not in topicfit.model(entries, tmp_path, "2026-12-23")["values"]["scale=local"]
    monkeypatch.setattr(topics, "rules", lambda root=None: {"reach": True})
    m = topicfit.model(entries, tmp_path, "2026-12-23")
    v = m["values"]["scale=local"]
    assert m["reach"] is True and v["n"] == 0 and v["stayed"] == 0.0 and v["reach"] > 0.5        # the Facebook hit counts
    assert topicfit.part(FACETS, m)[0] > 0
    monkeypatch.setattr(topics, "rules", lambda root=None: {"facets": "tech", "reach": False})
    assert topicfit.learns_reach(tmp_path, "tech") is False          # and a REACH_VOCABS channel can turn it off
    monkeypatch.setattr(topics, "rules", lambda root=None: {})
    assert topicfit.learns_reach(tmp_path, "tech") is True and topicfit.learns_reach(tmp_path, "geo") is False


def test_shown_only_keeps_an_unseen_short_out_of_reach_on_youtube_alone(tmp_path, monkeypatch):
    vids = [yt(i, 1000, stayed=0.53, avgViewPct=55) for i in range(6)]
    vids.append({**yt(0, 2, stayed=0.98, avgViewPct=140), "id": "lost"})
    entries = _fit_channel(tmp_path, monkeypatch, vids, {"reach": True})
    assert topicfit.model(entries, tmp_path, "2026-12-23")["values"]["scale=local"]["reach"] < -0.5   # as tech and kch read it
    monkeypatch.setattr(topics, "rules", lambda root=None: {"reach": True, "shownOnly": True})
    m = topicfit.model(entries, tmp_path, "2026-12-23")
    assert "scale=local" not in m["values"] and all(r["id"] != "lost" for r in m["rows"])
    assert "borders" not in topics.context(entries, tmp_path)["categories"]


def reel(i, plays, day=15, **extra):
    at = f"2026-12-{day:02d}T01:53:00Z"
    return {"id": f"v{i}", "format": "short", "views": None, "views48h": None, "publishAt": at, "fbPostedAt": at,
            "fbPlays": plays, "fbPlays48h": plays, **extra}


def test_a_facebook_only_channel_is_read_on_facebook_alone_from_its_first_reel():
    vids = [reel(0, 1000), reel(1, 4000), reel(2, 400), reel(3, 20)]
    b = results.base(vids, NOW, fb_only=True)
    assert b["two"] and b["weights"] == {"youtube": 0.0, "facebook": 1.0}
    assert [results.verdict(v, b) for v in vids] == ["normal", "hit", "normal", "not shown"]
    assert results.equivalent_views(vids[1], b) > 3500 and results.equivalent_views(vids[3], b) is None
    fresh = results.base([reel(0, None)], NOW, fb_only=True)
    assert results.verdict(reel(0, None), fresh) == "not shown" and not results._in(reel(0, None), fresh)


def test_facebook_only_settings_have_no_youtube_slots_and_their_own_day(tmp_path, monkeypatch):
    from generator import channels, history, settings
    monkeypatch.setattr(channels, "current", lambda *a, **k: "body")
    (tmp_path / "config").mkdir()
    own = {"facebookOnly": True, "videoRunTime": "20:30", "dailyVideoTarget": 1}
    (tmp_path / "config" / "channels.json").write_text(json.dumps({"channels": {"body": {"status": "active", "settings": own}}}))
    s = settings.load(tmp_path)
    assert settings.facebook_only(tmp_path) and s["uploadTimes"] == [] and s["slotDays"] == ["20:00"]
    day = lambda t: history.slot_day(t, s["slotDays"])   # noqa: E731
    made, spare, tonight = "2026-12-25T22:10:00+05:30", "2026-12-26T09:07:00+05:30", "2026-12-26T20:30:00+05:30"
    assert day(made) == day(spare) == "2026-12-26" and day(tonight) == "2026-12-27"
