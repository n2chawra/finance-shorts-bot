"""Category judging (owner, 2026-12-08): each format against the old single-promise Shorts."""
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

from improvement import categories as cat

NOW = datetime(2027, 1, 20, tzinfo=timezone.utc)
FORMATS = [{"id": "map_experiment", "format": "short", "mix": 3}, {"id": "shape_play", "format": "short", "mix": 2},
           {"id": "your_country", "format": "short", "mix": 2}, {"id": "war_contested", "format": "short", "group": "war", "mix": 1},
           {"id": "war_empires", "format": "short", "group": "war", "mix": 0.5, "adsLimited": True},
           {"id": "why_shaped", "format": "short", "mix": 1}]


def make(tmp: Path, rows: list[tuple[str, str, int, dict]]) -> Path:
    """rows: (story, publish day, views, analytics extras)."""
    videos, analytics, history = [], [], []
    for i, (story, day, views, extra) in enumerate(rows):
        vid = f"v-{i:03d}"
        videos.append({"id": vid, "format": "short", "publishAt": f"{day}T10:00:00Z", "views": views, "likes": 1})
        analytics.append({"id": vid, "views": views, "shares": extra.get("shares", 0), "engagedRatio": extra.get("stayed", 0.57),
                          "vsSimilarLength": extra.get("vs", 0.55)})
        history.append({"id": vid, "story": story, "format": "short", **({"promo_of": "L-1"} if extra.get("promo") else {})})
    for d, name, data in (("metrics", "videos.json", {"videos": videos}), ("metrics", "analytics.json", {"videos": analytics}),
                          ("history", "history.json", history), ("improvement/research", "formats.json", {"formats": FORMATS})):
        (tmp / d).mkdir(parents=True, exist_ok=True)
        (tmp / d / name).write_text(json.dumps(data))
    return tmp


def base(n: int = 10) -> list:
    return [("why_shaped", f"2026-11-{10 + i:02d}", 1000 + 20 * i, {"shares": 0}) for i in range(n)]


def new(story: str, views: list[int], **extra) -> list:
    return [(story, f"2026-12-{10 + i:02d}", v, dict(extra)) for i, v in enumerate(views)]


def test_baseline_is_the_shorts_before_the_new_mix(tmp_path):
    r = cat.report(make(tmp_path, base() + new("map_experiment", [500] * 3)), NOW)
    assert r["baseline"]["n"] == 10 and r["baseline"]["medianViews"] == 1090
    assert r["formats"]["map_experiment"]["n"] == 3 and r["formats"]["map_experiment"]["verdict"] == "pending"
    assert r["formats"]["why_shaped"]["n"] == 0   # its old Shorts are the baseline, not its test


def test_a_breakout_keeps_a_format(tmp_path):
    r = cat.report(make(tmp_path, base() + new("map_experiment", [600, 700, 800, 900, 500, 4200])), NOW)
    f = r["formats"]["map_experiment"]
    assert f["verdict"] == "keep" and "breakout" in f["why"] and f["breakoutIds"] == ["v-015"]


def test_kill_extend_and_share_keep(tmp_path):
    rows = (base() + new("shape_play", [700] * 6, vs=0.5) + new("your_country", [1300] * 6, vs=0.5)
            + new("war_contested", [900] * 6, shares=2))
    r = cat.report(make(tmp_path, rows), NOW)
    assert r["formats"]["shape_play"]["verdict"] == "kill"
    assert r["formats"]["your_country"]["verdict"] == "extend"
    assert r["formats"]["war_contested"]["verdict"] == "keep" and r["formats"]["war_contested"]["sharesPer1k"] >= 1.7


def test_vs_similar_and_median_views_keep(tmp_path):
    rows = base() + new("shape_play", [800] * 6, vs=0.7) + new("your_country", [1700] * 6)
    r = cat.report(make(tmp_path, rows), NOW)
    assert r["formats"]["shape_play"]["verdict"] == "keep" and "vs similar" in r["formats"]["shape_play"]["why"]
    assert r["formats"]["your_country"]["verdict"] == "keep" and "median views" in r["formats"]["your_country"]["why"]


def test_an_extension_ends_in_a_kill_and_ads_limited_kills(tmp_path):
    rows = base() + new("your_country", [1300] * 12, vs=0.5) + new("war_empires", [5000])
    r = cat.report(make(tmp_path, rows), NOW)
    assert r["formats"]["your_country"]["verdict"] == "kill" and "extended once" in r["formats"]["your_country"]["why"]
    assert r["formats"]["war_empires"]["verdict"] == "kill" and "adsLimited" in r["formats"]["war_empires"]["why"]


def test_young_shorts_and_promos_wait(tmp_path):
    young = (NOW - timedelta(days=3)).date().isoformat()
    rows = base() + [("map_experiment", young, 9000, {})] * 6 + new("shape_play", [9000] * 6, promo=True)
    r = cat.report(make(tmp_path, rows), NOW)
    assert r["formats"]["map_experiment"]["n"] == 0 and r["formats"]["shape_play"]["n"] == 0


def test_war_shorts_listed_for_the_ads_check_and_the_file_is_written(tmp_path, monkeypatch):
    root = make(tmp_path, base() + new("war_contested", [100] * 5))
    monkeypatch.setattr(cat, "ROOT", root)
    r = cat.write(root, NOW)
    assert r["warAdsCheck"] == ["v-010", "v-011", "v-012"]
    saved = json.loads((root / "improvement" / "analysis" / "categories.json").read_text())
    assert saved["formats"]["war_contested"]["n"] == 5


def test_report_lists_every_category_and_what_is_due(tmp_path):
    root = make(tmp_path, base() + new("map_experiment", [500] * 2))
    r = cat.report(root, NOW)
    assert [c["id"] for c in r["catalog"]] == [f["id"] for f in FORMATS]
    assert next(c for c in r["catalog"] if c["id"] == "war_empires")["adsLimited"] is True
    assert {d["id"] for d in r["due"]} <= {f["id"] for f in FORMATS} and r["earlyStops"] == {}
