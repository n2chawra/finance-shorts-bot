"""The editor: rate every ready video against the others and name the best (owner, 2026-10-30: "the best
video should go out, not anything that day gives; rate those videos and point out the best and why").

`python -m generator.run rank` gives each ready Short a predicted score out of 10 with its parts, from
what our own data says works. The editor step of the video routine (generator/prompts/editor.md)
starts from it, looks at the top candidates' pictures and hooks, and writes
`improvement/editor/ranking.json`, which the ingest workflow turns into the dashboard's queue order
(the owner's pick and his own order still come first).

The parts (each shown, so the editor can disagree with a reason):
  tier      big-money formats first (generator/formats.py): every 1K+ Short so far was one
  ours      how its story, shape and hook style did for us (improvement/evaluate.py, 48 h views; YouTube and
            Facebook together once Facebook counts for the channel, generator/results.py)
  taste     the owner's picks and stales of the same story or shape (generator/feedback.py)
  quality   motion score, craft problems and how many retries the checks needed
  length    inside the settings' range
  fresh     trending topics before they expire; older videos lose a little
  topic_fit what the topic is about (place, scale, fame, map change) against our viewers (generator/topicfit.py)
"""
from __future__ import annotations

import json
import math
from datetime import datetime, timezone
from pathlib import Path

from . import feedback, formats, history, topicfit
from .settings import ROOT, load as load_settings
from .channels import cpath, rel

BASE = 5.0


def _read(path: Path) -> dict | list | None:
    try:
        return json.loads(path.read_text(encoding="utf-8")) if path.is_file() else None
    except (OSError, ValueError):
        return None


def ready_ids(root: Path = ROOT, fmt: str = "short") -> list[str]:
    """The ready videos of a format: the dashboard's queue (config/settings.json `queue`) plus any
    shipped since the last ingest."""
    settings = load_settings(root)
    queue = [q["id"] for q in settings.get("queue") or [] if q.get("format", "short") == fmt]
    since = settings.get("ingestedAt")
    cutoff = datetime.fromisoformat(since) if since else None
    fresh = [e["id"] for e in history.of_format(history.load(root), fmt)
             if cutoff and datetime.fromisoformat(e["created_at"]) > cutoff and e["id"] not in queue]
    return [*queue, *fresh]


def _attribute_scores(root: Path, fmt: str) -> dict[str, float]:
    """{"story:<id>": log2 relative 48 h views, ...} from improvement/evaluate.py's attribute ranking."""
    try:
        from improvement import evaluate
        rows = _combined_attributes(root, fmt)
        if rows is None:
            rows = evaluate.report(root)["attributes"].get(fmt, [])
    except Exception:   # the editor still ranks without our numbers
        return {}
    by = {"story": "story", "shape": "shape", "hook style": "hookStyle"}
    out = {}
    for r in rows:
        if r.get("by") in by and r.get("n", 0) >= 2 and r.get("relative"):
            out[f"{by[r['by']]}:{r['value']}"] = max(-1.0, min(1.0, math.log2(r["relative"])))
    return out


def _combined_attributes(root: Path, fmt: str) -> list[dict] | None:
    """The same attribute ranking on each Short's result on YouTube and Facebook together (generator/results.py), as
    YouTube-equivalent 48 h views; None while Facebook doesn't count for the channel (the evaluator's own ranking is
    used, as before) and for long videos, which have no Reel."""
    from improvement import evaluate
    from . import results, variety
    if fmt != "short":
        return None
    vids = [v for v in results.load(root) if v.get("format", "short") == "short"]
    b = results.channel_base(root, vids)
    if not (b["two"] or b["strict"]):
        return None
    vids = [{**v, "views48h": results.equivalent_views(v, b)} for v in vids]
    hist = history.load(root)
    return evaluate.attributes(vids, {e["id"]: variety.story_of(e) for e in hist}, {e["id"]: e.get("shape") for e in hist})


def score(vid: str, root: Path = ROOT, attrs: dict | None = None, taste: dict | None = None, now: datetime | None = None,
          fit: dict | None = None) -> dict:
    """A ready video's predicted score out of 10 and the parts it is made of."""
    d = cpath(root, "videos") / vid
    plan = _read(d / "plan.json") or {}
    script = _read(d / "script.json") or {}
    render = _read(d / "render.json") or {}
    steps = _read(d / "run.json") or []
    manifest = _read(d / "manifest.json") or {}
    fmt = script.get("format", "short")
    story = plan.get("story") or script.get("story")
    shape = script.get("shape") if isinstance(script.get("shape"), str) else (plan.get("shape") or {}).get("id") if isinstance(plan.get("shape"), dict) else plan.get("shape")
    hook_style = plan.get("hook_style")
    attrs = _attribute_scores(root, fmt) if attrs is None else attrs
    taste = feedback.taste_of(root) if taste is None else taste
    parts: dict[str, float] = {}
    tier = formats.tiers(root, fmt).get(story or "")
    parts["tier"] = {"core": 1.5, "low": -1.5}.get(tier or "", 0.0)
    parts["ours"] = round(sum(attrs.get(k, 0.0) for k in (f"story:{story}", f"shape:{shape}", f"hookStyle:{hook_style}")) * 0.6, 2)
    # what the topic is about against our own viewers (generator/topicfit.py, owner 2026-12-04)
    if fmt == "short":
        try:
            fit = fit if fit is not None else topicfit.model(history.of_format(history.load(root), "short"), root)
            parts["topic_fit"] = topicfit.part((plan.get("topic") or {}).get("facets"), fit)[0]
        except Exception:   # the editor still ranks without it
            parts["topic_fit"] = 0.0
    parts["taste"] = round(max(-1.5, min(1.5, 0.5 * sum(taste.get(k, 0.0) for k in (f"story:{story}", f"shape:{shape}")))), 2)
    lively = (render.get("liveliness") or {}).get("median")
    craft = len(render.get("craft_problems") or []) + len(render.get("layout_problems") or [])
    retries = sum(1 for s in steps if isinstance(s, dict) and s.get("status") == "failed")
    parts["quality"] = round((0.5 if lively and lively >= 5 else 0.0) - min(1.5, 0.5 * craft) - min(1.0, 0.1 * retries), 2)
    settings = load_settings(root)
    lo, hi = (settings["lengthMinSec"], settings["lengthMaxSec"]) if fmt == "short" else (settings["longLengthMinSec"], settings["longLengthMaxSec"])
    if fmt == "short" and (own := formats.length_of(story, root)):   # the format's own length (formats.json)
        lo, hi = own
    sec = render.get("duration_sec")
    parts["length"] = 0.0 if sec is None or lo <= sec <= hi else -1.0
    now = now or datetime.now(timezone.utc)
    created = manifest.get("createdAt")
    age = (now - datetime.fromisoformat(created)).days if created else 0
    urgent = (manifest.get("priority") or {}).get("until")
    today = now.astimezone(history.IST).date().isoformat()     # until is an IST day, as ingest reads it
    parts["fresh"] = round((1.0 if urgent and urgent >= today else 0.0) - min(1.0, 0.1 * max(0, age - 3)), 2)
    total = round(max(0.0, min(10.0, BASE + sum(parts.values()))), 1)
    hook = ((script.get("beats") or [{}])[0] or {}).get("say", "")
    return {"id": vid, "score": total, "parts": parts, "title": plan.get("title") or manifest.get("title"), "story": story,
            "shape": shape, "hook": hook, "seconds": sec, "preview": rel(root, f"videos/{vid}/preview.png"), "thumbnail": rel(root, f"videos/{vid}/thumbnail.png")}


def rank(root: Path = ROOT, fmt: str = "short", ids: list[str] | None = None, now: datetime | None = None) -> list[dict]:
    """Every ready video of a format, best first, with its score and parts. `now` fixes the IST day the
    top pair's alternation reads (tests; the run uses the clock)."""
    ids = ready_ids(root, fmt) if ids is None else ids
    fmt_ = "long" if fmt == "long" else "short"
    attrs, taste = _attribute_scores(root, fmt_), feedback.taste_of(root)
    fit = None
    if fmt_ == "short":
        try:
            fit = topicfit.model(history.of_format(history.load(root), "short"), root)
        except Exception:
            fit = None
    rows = [score(i, root, attrs, taste, fit=fit) for i in ids if (cpath(root, "videos") / i).is_dir()]
    rows = sorted(rows, key=lambda r: -r["score"])
    return alternate_first(rows, now) if fmt_ == "short" else rows


def alternate_first(rows: list[dict], now: datetime | None = None) -> list[dict]:
    """Which format opens the day (research adopt geo-format-hour-confound, 2026-12-04): a day's first
    Short always went out in the same slot as one format, so a format's numbers were its hour's. When
    the top two ready Shorts tell different formats, the one due first today goes first: by the IST
    day's number, even days the format first in alphabetical order, odd days the other. Marked
    `"alternated": true`; the editor keeps the pair in this order. Ordering only, never times or counts."""
    if len(rows) < 2 or not rows[0].get("story") or not rows[1].get("story") or rows[0]["story"] == rows[1]["story"]:
        return rows
    day = (now or datetime.now(timezone.utc)).astimezone(history.IST).date().toordinal()
    pair = sorted(rows[:2], key=lambda r: str(r["story"]), reverse=bool(day % 2))
    return [{**r, "alternated": True} for r in pair] + rows[2:]
