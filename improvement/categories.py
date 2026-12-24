"""Judge each Shorts category (a format in research/formats.json) by fixed rules (owner, 2026-12-08). The
improver applies the verdicts; it does not make them up.

    CHANNEL=<slug> python -m improvement.categories          # writes analysis/categories.json, prints a summary
    CHANNEL=<slug> python -m improvement.categories --json   # the same, printed as JSON

Why: 40 geography Shorts, all one promise, each stopped at YouTube's first test batch (~1,000-1,400 views). The
new mix tries other categories; each is judged on what a breakout needs, never on one number alone.

Inputs (written by ingest and stats; agents have no database access):
  metrics/videos.json     views, likes, publishAt per video
  metrics/analytics.json  videos[]: shares, engagedRatio (stayed to watch), vsSimilarLength
  history/history.json    each video's story (its format)
  research/formats.json   the formats, their group, mix and the owner's `adsLimited`

A Short counts once it is MIN_AGE_DAYS old. The baseline is the channel's Shorts published before SINCE (the old
single-promise Shorts); a format is judged on its Shorts published from SINCE on. After MIN_N Shorts:
  keep    any breakout (views >= BREAKOUT), or median views >= 1.5x the baseline's, or median vsSimilarLength
          >= the baseline's + 0.10, or shares per 1,000 views >= SHARES_KEEP
  kill    no breakout and median views <= the baseline's and median vsSimilarLength <= the baseline's; also a
          format the owner marked `adsLimited` (YouTube's yellow icon on war Shorts), and one still not a keeper
          after its extension (2 x MIN_N Shorts)
  extend  anything else: MIN_N more Shorts
"""
from __future__ import annotations

import argparse
import json
import statistics
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from generator import variety  # noqa: E402
from generator.channels import cpath  # noqa: E402

SINCE = "2026-12-09"        # the new categories start; Shorts before it are the baseline
MIN_AGE_DAYS = 3            # owner 2026-12-14: 97% of a Short's views are in by 48 h; analytics needs ~3 days
MIN_N = 4                   # owner 2026-12-14: judge after 4 Shorts, again at 8 (was 7 days, 6 Shorts)
BREAKOUT = 3000             # views: past YouTube's first test batches
VIEWS_KEEP = 1.5            # x the baseline's median views
VS_KEEP = 0.10              # points over the baseline's median vsSimilarLength
SHARES_KEEP = 1.7           # shares per 1,000 views (baseline ~0.17)
OUT = "improvement/analysis/categories.json"
WAR_CHECK = 3               # the first war Shorts the owner checks for limited ads in YouTube Studio


def _read(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8")) if path.is_file() else default
    except (OSError, ValueError):
        return default


def _videos(data) -> list[dict]:
    rows = data.get("videos", []) if isinstance(data, dict) else data if isinstance(data, list) else []
    return [v for v in rows if isinstance(v, dict) and v.get("id")]


def _num(x) -> float | None:
    return float(x) if isinstance(x, (int, float)) and not isinstance(x, bool) else None


def _med(xs: list) -> float | None:
    xs = [x for x in xs if x is not None]
    return round(statistics.median(xs), 3) if xs else None


def _when(v: dict) -> datetime | None:
    try:
        t = datetime.fromisoformat(str(v.get("publishAt")).replace("Z", "+00:00"))
    except ValueError:
        return None
    return t if t.tzinfo else t.replace(tzinfo=timezone.utc)


def shorts(root: Path = ROOT, now: datetime | None = None) -> list[dict]:
    """Each published Short at least MIN_AGE_DAYS old: id, story, publishAt, views, likes, shares, stayed, vsSimilar."""
    now = now or datetime.now(timezone.utc)
    hist = {e["id"]: e for e in _read(cpath(root, "history/history.json"), []) if isinstance(e, dict) and e.get("id")}
    extra = {v["id"]: v for v in _videos(_read(cpath(root, "metrics/analytics.json"), {}))}
    out = []
    for v in _videos(_read(cpath(root, "metrics/videos.json"), {})):
        h, a = hist.get(v["id"], {}), extra.get(v["id"], {})
        if v.get("format", h.get("format", "short")) != "short" or h.get("promo_of") or (when := _when(v)) is None:
            continue
        if now - when < timedelta(days=MIN_AGE_DAYS):
            continue
        views = _num(v.get("views"))
        if views is None:
            views = _num(a.get("views"))
        if views is None:
            views = _num(v.get("fbPlays"))   # a Facebook-only channel's Reel
        if views is None:
            continue
        out.append({"id": v["id"], "story": variety.story_of(h) if h else None, "publishAt": when.isoformat(),
                    "views": views, "likes": _num(v.get("likes") if v.get("likes") is not None else v.get("fbLikes")), "shares": _num(a.get("shares")) if a else _num(v.get("fbShares")),
                    "stayed": _num(a.get("engagedRatio")) if a.get("engagedRatio") is not None else _num(v.get("stayed")),
                    "vsSimilar": _num(a.get("vsSimilarLength"))})
    return sorted(out, key=lambda r: r["publishAt"])


def stats(rows: list[dict]) -> dict:
    views = sum(r["views"] for r in rows)
    shared = [r for r in rows if r["shares"] is not None]
    seen = sum(r["views"] for r in shared)
    return {"n": len(rows), "medianViews": _med([r["views"] for r in rows]),
            "medianStayed": _med([r["stayed"] for r in rows]), "medianVsSimilar": _med([r["vsSimilar"] for r in rows]),
            "sharesPer1k": round(1000 * sum(r["shares"] for r in shared) / seen, 2) if seen else None,
            "breakouts": sum(1 for r in rows if r["views"] >= BREAKOUT), "views": views,
            "breakoutIds": [r["id"] for r in rows if r["views"] >= BREAKOUT]}


def verdict(s: dict, base: dict, ads_limited: bool = False) -> tuple[str, str]:
    """keep / kill / extend / pending for one format's stats against the baseline, with the reason."""
    if ads_limited:
        return "kill", "the owner marked it adsLimited (limited ads in YouTube Studio)"
    if s["n"] < MIN_N:
        return "pending", f"{s['n']} of {MIN_N} Shorts at {MIN_AGE_DAYS}+ days"
    bv, bvs = base.get("medianViews") or 0, base.get("medianVsSimilar")
    mv, vs, sh = s["medianViews"] or 0, s["medianVsSimilar"], s["sharesPer1k"]
    keep = []
    if s["breakouts"]:
        keep.append(f"{s['breakouts']} breakout(s) at {BREAKOUT:,}+ views")
    if bv and mv >= VIEWS_KEEP * bv:
        keep.append(f"median views {mv:,.0f} >= {VIEWS_KEEP}x the baseline's {bv:,.0f}")
    if vs is not None and bvs is not None and vs >= bvs + VS_KEEP:
        keep.append(f"median vs similar length {vs:.2f} >= baseline {bvs:.2f} + {VS_KEEP}")
    if sh is not None and sh >= SHARES_KEEP:
        keep.append(f"{sh:.2f} shares per 1,000 views >= {SHARES_KEEP}")
    if keep:
        return "keep", "; ".join(keep)
    if mv <= bv and (vs is None or bvs is None or vs <= bvs):
        return "kill", (f"no breakout, median views {mv:,.0f} <= baseline {bv:,.0f}"
                        + (f", vs similar length {vs:.2f} <= {bvs:.2f}" if vs is not None and bvs is not None else ""))
    if s["n"] >= 2 * MIN_N:
        return "kill", f"extended once ({s['n']} Shorts) and still no keep signal"
    return "extend", f"between the bars: {MIN_N} more Shorts (judged again at {2 * MIN_N})"


def report(root: Path = ROOT, now: datetime | None = None) -> dict:
    now = now or datetime.now(timezone.utc)
    rows = shorts(root, now)
    since = datetime.fromisoformat(SINCE).replace(tzinfo=timezone.utc)
    base_rows = [r for r in rows if datetime.fromisoformat(r["publishAt"]) < since]
    new = [r for r in rows if datetime.fromisoformat(r["publishAt"]) >= since]
    base = {k: v for k, v in stats(base_rows).items() if k != "breakoutIds"}
    fdoc = _read(cpath(root, "improvement/research/formats.json"), {})
    fdoc = fdoc if isinstance(fdoc, dict) else {}
    fmts = [f for f in (fdoc.get("formats") or [])
            if isinstance(f, dict) and f.get("id") and f.get("format", "short") == "short"]
    info = {f["id"]: f for f in fmts}
    ids = [f["id"] for f in fmts if not f.get("retired")] + sorted({r["story"] for r in new if r["story"]} - {f["id"] for f in fmts if not f.get("retired")})
    out = {}
    for i in ids:
        s = stats([r for r in new if r["story"] == i])
        f = info.get(i, {})
        v, why = verdict(s, base, bool(f.get("adsLimited")))
        out[i] = {"name": f.get("name"), "tier": f.get("tier"), "group": f.get("group"), "mix": f.get("mix"),
                  **({"retired": True} if f.get("retired") else {}), **s, "verdict": v, "why": why}
    war = {i for i, f in info.items() if f.get("group") == "war"}
    # every war Short, published or not yet 7 days old, counts toward the owner's ad-suitability check
    hist = {e["id"]: e for e in _read(cpath(root, "history/history.json"), []) if isinstance(e, dict) and e.get("id")}
    published = sorted((v for v in _videos(_read(cpath(root, "metrics/videos.json"), {})) if _when(v)
                        and variety.story_of(hist.get(v["id"], {})) in war), key=lambda v: _when(v))
    return {
        "generatedAt": now.isoformat(), "since": SINCE, "minAgeDays": MIN_AGE_DAYS, "minN": MIN_N, "breakout": BREAKOUT,
        "rules": {"keep": f"any breakout, or median views >= {VIEWS_KEEP}x baseline, or median vsSimilarLength >= baseline + "
                          f"{VS_KEEP}, or shares/1k >= {SHARES_KEEP}",
                  "kill": "no breakout and median views <= baseline and median vsSimilarLength <= baseline; adsLimited; "
                          f"still no keep signal after {2 * MIN_N}",
                  "extend": f"otherwise: {MIN_N} more Shorts"},
        "baseline": base,
        "formats": out,
        # the owner checks the first war Shorts' ad-suitability icon in YouTube Studio (one notification)
        "warAdsCheck": [v["id"] for v in published[:WAR_CHECK]],
        # for the dashboard's Categories page (owner, 2026-12-12): every Shorts category, retired ones too, and what
        # the planner makes next (generator/formats.py: the mix, its quotas, group caps and early stops)
        "mixSince": fdoc.get("mixSince"),
        "catalog": [{"id": f["id"], "name": f.get("name"), "mix": f.get("mix"), "group": f.get("group"), "tier": f.get("tier"),
                     "retired": bool(f.get("retired")), "retiredWhy": f.get("retiredWhy"), "adsLimited": bool(f.get("adsLimited")),
                     "earlyStopOverride": bool(f.get("earlyStopOverride"))} for f in fmts],
        **_plan(root, list(hist.values())),
    }


def _plan(root: Path, history: list[dict]) -> dict:
    """What the planner makes next: formats.due (most behind first, blocked last) and the early stops, or nothing on
    a channel without a mix."""
    from generator import formats as fm
    from generator.history import of_format
    try:
        if not fm.has_mix(root):
            return {"due": [], "earlyStops": {}}
        entries = of_format(history)   # history order, as the planner reads it (generator/run.py state)
        return {"due": fm.due(entries, root), "earlyStops": fm.early_stops(entries, root)}
    except Exception as e:  # noqa: BLE001  the verdicts still get written
        return {"due": [], "earlyStops": {}, "dueError": str(e)}


def write(root: Path = ROOT, now: datetime | None = None) -> dict:
    r = report(root, now)
    f = cpath(root, OUT)
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(json.dumps(r, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    return r


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--channel", help="the channel (sets CHANNEL)")
    a = ap.parse_args(argv)
    if a.channel:
        from generator import channels
        channels.use(a.channel)
    r = write()
    if a.json:
        print(json.dumps(r, indent=2, ensure_ascii=False))
        return 0
    b = r["baseline"]
    print(f"Baseline (Shorts before {r['since']}, n={b['n']}): median views {b['medianViews']}, stayed {b['medianStayed']}, "
          f"vs similar {b['medianVsSimilar']}, shares/1k {b['sharesPer1k']}")
    for i, s in r["formats"].items():
        print(f"  {i:<20} n={s['n']:<3} views {s['medianViews']} stayed {s['medianStayed']} vs {s['medianVsSimilar']} "
              f"shares/1k {s['sharesPer1k']} breakouts {s['breakouts']}  {s['verdict'].upper()}: {s['why']}")
    if r["warAdsCheck"]:
        print(f"War Shorts for the owner's ad-suitability check: {', '.join(r['warAdsCheck'])}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
