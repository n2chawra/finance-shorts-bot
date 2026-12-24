"""Facebook image posts and Stories: the making half (docs/plans/facebook-posts.md is the contract).

    python -m generator.social state [--day YYYY-MM-DD]             what to make for social day D (default tomorrow, IST);
                                                                    an item whose slot can't be posted any more is `late`
    python -m generator.social check --day D [--images DIR] [--channel S]      the code checks, per item
    python -m generator.social publish --day D --images DIR [--channel S]      upload the images, commit and push the day
    python -m generator.social weights                              each Page's format weights, from its own results
    python -m generator.social prune                                delete item art older than 30 days

Every command prints compact JSON. `check` exits 1 when an item fails; `publish` exits 1 when an item failed, after
publishing every item that passed. The run that uses this is generator/prompts/social_run.md; workers/social.ts posts
what `publish` put on main.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.request
from datetime import date, datetime, timedelta
from pathlib import Path

from . import channels, history, topics
from .settings import ROOT
from .variety import DUPLICATE_DAYS, DUPLICATE_SIMILARITY, similarity

CODES = {   # in the order their slots open
    "kaise-chalta-hai": "kch", "india-maps": "nb",
    "how-tech-and-ai-actually-work-chips-ai-p": "abs", "geography-maps-geopolitical-mysteries": "wa",
}
FORMATS = {   # a Page's post formats, in slot order when their weights are equal
    "kaise-chalta-hai": ("cutaway", "why_built"), "india-maps": ("rank_map", "guess_place"),
    "how-tech-and-ai-actually-work-chips-ai-p": ("cutaway", "part_for"), "geography-maps-geopolitical-mysteries": ("size_map", "map_puzzle"),
}
HINDI = ("kaise-chalta-hai", "india-maps")
QUIZ_POSTS = ("guess_place", "map_puzzle", "part_for")
LANES = {"kaise-chalta-hai": ("infra", "famous")}   # only real Indian infrastructure and landmarks (owner, 2026-12-18)
STORIES = {3: "quiz", 4: "fact", 5: "answer"}
STORY = 4                     # owner, 2026-12-24: one post (one image) and one Story a day; the Story is the fact
SIZE = {"post": (1080, 1350), "story": (1080, 1920)}
MAX_BYTES = 4_000_000
CAPTION = (40, 900)           # characters, hashtags included
MAX_HASHTAGS = 5
MIN_MEAN, MIN_PART = 7.0, 6.0   # owner, 2026-12-21: was 8 and 7; nothing made should go to waste
CHECKED_DAYS = 2              # a fact's page was opened at most this long before day D
PRUNE_DAYS = 30
WEIGHT_AFTER, WEIGHT_RANGE = 4, (0.5, 2.0)
WEIGHT_WINDOW = 14            # posts the format shares are balanced over
CATCH_UP_MIN = 180            # workers/lib/facebook.ts CATCH_UP_MS: a slot is posted up to 3 hours late
MAKE_MIN = 60                 # an item is `late` when it can't be made, published and picked up by the hourly run in time
UPLOAD_WAIT = 480             # seconds to wait for release-social.yml in a cloud session
ITEMS = "remotion/src/social/items"
ITEM_ID = re.compile(r"^S-(\d{8})-([a-z]+)-([1-5])$")
DEVANAGARI = re.compile("[\u0900-\u097f]")

# engagement bait (Facebook demotes it): an order to react, comment, share, tag or follow. A real question is fine,
# and so are "what would it look like if" and "a bridge like this".
BAIT = re.compile("|".join((
    r"\b(?:comment|type|write|reply)\s+(?:with\s+)?(?:yes|no|amen|ok|done)\b",
    r"\b(?:drop|leave)\s+(?:a|an|your)\s+(?:comment|like|heart|emoji|answer)\b",
    r"\bcomment\s+(?:below|now|your\s+answer|if)\b", r"\b(?:share|like)\s+(?:this\s+)?(?:post\s+)?and\s+(?:share|like|follow|comment)\b",
    r"\bshare\s+(?:this\s+)?(?:post\s+)?if\b", r"(?:^|[.!?\n>\"])\s*like\s+(?:this\s+)?(?:post\s+)?if\b",
    r"\b(?:please|pls|don'?t\s+forget\s+to)\s+(?:like|share|follow|comment)\b", r"\bshare\s+(?:this\s+)?(?:with|to)\s+(?:your|someone|every|\d)",
    r"\btag\s+(?:a|an|your|someone|\d+)\s", r"\bdouble[\s-]tap\b", r"\b(?:follow|like)\s+(?:us\b|(?:our|this|the)\s+page)",
    r"\b(?:share|like|follow|comment|tag)\s+(?:zaroor\s+|jarur\s+)?(?:karo|karen|karein|kare|kijiye)\b",
    r"(?:शेयर|लाइक|फ़ॉलो|फ़ॉलो|फॉलो|टैग|कमेंट|कॉमेंट)\s+(?:(?:ज़रूर|ज़रूर|जरूर)\s+)?(?:कर(?:ें|ो|िए|िये|ना|के)|कीजिए|कीजिये)",
    r"(?:कमेंट|कॉमेंट|टिप्पणी)\s*(?:में|बॉक्स|ज़रूर|जरूर|लिख)", r"(?:हाँ|हां|जय\s+हिंद|जय\s+हिन्द)\s+लिख",
    r"दोस्तों\s+(?:को|के\s+साथ)\s+(?:भेज|शेयर|टैग)",
)), re.I)


class SocialError(ValueError):
    """Something outside one item is wrong (the config, the arguments, git, the day file itself)."""


def _peek(f: Path) -> object:
    try:
        return json.loads(f.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def _json(f: Path) -> dict:
    if not f.is_file():
        return {}
    try:
        data = json.loads(f.read_text(encoding="utf-8"))
    except ValueError as e:
        raise SocialError(f"{f.name} is not valid JSON: {e}") from e
    return data if isinstance(data, dict) else {}


def today_ist() -> date:
    return history.now().astimezone(history.IST).date()


def parse_day(day: str | None) -> str:
    if day is None:
        return (today_ist() + timedelta(days=1)).isoformat()
    if not re.fullmatch(r"\d{4}-\d\d-\d\d", day) or _date(day) is None:
        raise SocialError(f"--day must be YYYY-MM-DD, not {day!r}")
    return day


def _date(v: object) -> date | None:
    try:
        return date.fromisoformat(v) if isinstance(v, str) else None
    except ValueError:
        return None


# ---------------------------------------------------------------- pages, ids and slots

def page(slug: str, root: Path = ROOT) -> dict:
    """One Page: whether its posts and Stories are on, and its times. `off` says why it makes nothing."""
    conf = (_json(root / "config" / "facebook.json").get("pages") or {}).get(slug)
    if conf is None:
        raise SocialError(f"config/facebook.json has no page {slug!r}")
    social = conf.get("social")
    if not isinstance(social, dict):
        raise SocialError(f"config/facebook.json pages.{slug}.social is missing (docs/plans/facebook-posts.md, 'The social day')")
    posts, stories = social.get("posts") or {}, social.get("stories") or {}
    if len(posts.get("times") or []) != 2 or not all(stories.get(s) for s in STORIES.values()):
        raise SocialError(f"config/facebook.json pages.{slug}.social needs 2 posts.times and a quiz, fact and answer time")
    entry = (_json(root / "config" / "channels.json").get("channels") or {}).get(slug) or {}
    settings, active = entry.get("settings") or {}, entry.get("status") == "active"
    on = {"post": active and posts.get("enabled", True) is True and settings.get("socialPosts", True) is not False,
          "story": active and stories.get("enabled", True) is True and settings.get("socialStories", True) is not False}
    off = None if any(on.values()) else (f"the channel is {entry.get('status') or 'not listed'}" if not active else "posts and Stories are off")
    return {"name": conf.get("name", slug), "on": on, "off": off,
            "times": {1: posts["times"][0], 2: posts["times"][1], **{n: stories[s] for n, s in STORIES.items()}}}


def item_id(day: str, slug: str, n: int) -> str:
    return f"S-{day.replace('-', '')}-{CODES[slug]}-{n}"


def slot(day: str, hhmm: str) -> str:
    """Social day D runs from 09:00 to 08:59 the next morning (IST)."""
    d = date.fromisoformat(day) + timedelta(days=1 if hhmm < "09:00" else 0)
    return f"{d.isoformat()} {hhmm}"


def day_file(slug: str, day: str, root: Path = ROOT) -> Path:
    return root / "channels" / slug / "social" / f"{day}.json"


def past_items(slug: str, day: str, root: Path = ROOT, days: int = DUPLICATE_DAYS) -> list[dict]:
    """The passed items of the `days` before `day`, oldest first, each with its `day`."""
    first = (date.fromisoformat(day) - timedelta(days=days)).isoformat()
    out = []
    for f in sorted((root / "channels" / slug / "social").glob("????-??-??.json")):
        if first <= f.stem < day:
            out += [{**i, "day": f.stem} for i in _json(f).get("items") or [] if i.get("passed") is True]
    return out


# ---------------------------------------------------------------- results and weights

def _posts(slug: str, root: Path) -> list[dict]:
    return [p for p in _json(root / "channels" / slug / "metrics" / "social.json").get("posts") or [] if p.get("id") and p.get("postedAt")]


def _when(iso: str) -> datetime:
    return datetime.fromisoformat(iso.replace("Z", "+00:00"))


def _mean(rows: list[dict], key: str) -> float | None:
    vals = [r["at48h"][key] for r in rows if isinstance(r["at48h"].get(key), (int, float))]
    return sum(vals) / len(vals) if vals else None


def weights(slug: str, root: Path = ROOT, now: datetime | None = None) -> dict[str, float]:
    """Each post format's weight (0.5 to 2): its average shares at 48 h against the Page's other judged format, then
    reach. 1 until both have 4 measured posts. Counted up to the last Monday, so it changes once a week."""
    now = (now or history.now()).astimezone(history.IST)
    monday = (now - timedelta(days=now.weekday())).replace(hour=0, minute=0, second=0, microsecond=0)
    rows = [p for p in _posts(slug, root) if p.get("kind") == "post" and isinstance(p.get("at48h"), dict)
            and _when(p["postedAt"]) <= monday - timedelta(hours=48)]
    judged = {f: r for f in FORMATS[slug] if len(r := [p for p in rows if p.get("format") == f]) >= WEIGHT_AFTER}
    out = {f: 1.0 for f in FORMATS[slug]}
    if len(judged) < 2:
        return out
    parts: dict[str, list[tuple[float, float]]] = {f: [] for f in judged}
    for key, w in (("shares", 0.75), ("reach", 0.25)):
        means = {f: m for f, r in judged.items() if (m := _mean(r, key)) is not None}
        if len(means) < 2 or not sum(means.values()):
            continue   # refused by Facebook, or nobody shared: the other number decides
        avg = sum(means.values()) / len(means)
        for f, m in means.items():
            parts[f].append((w, m / avg))
    for f, p in parts.items():
        if p:
            mean = sum(w * r for w, r in p) / sum(w for w, _ in p)
            out[f] = round(min(WEIGHT_RANGE[1], max(WEIGHT_RANGE[0], mean)), 2)
    return out


def due_formats(slug: str, day: str, root: Path = ROOT) -> list[str]:
    """The format of the day's post: the one furthest behind its weight over the last posts."""
    w = weights(slug, root)
    recent = [i.get("format") for i in past_items(slug, day, root) if i.get("kind") == "post"][-WEIGHT_WINDOW:]
    return [min(FORMATS[slug], key=lambda f: (recent.count(f) + 1) / w[f])]


def _results(slug: str, root: Path) -> dict:
    rows = []
    for p in _posts(slug, root):
        early = isinstance(p.get("at48h"), dict)
        n = p["at48h"] if early else p
        rows.append({"id": p["id"], "format": p.get("format"), "title": p.get("title"), "at": "48h" if early else "so far",
                     **{k: n.get(k) for k in ("shares", "reach", "reactions", "comments")}})
    rows = sorted((r for r in rows if r["reach"] is not None or r["shares"] is not None),
                  key=lambda r: (r["shares"] or 0, r["reach"] or 0), reverse=True)
    return {"best": rows[:4], "worst": rows[4:][-3:]}


def _ideas(slug: str, root: Path) -> dict:
    """Idea sources: a few open feed topics and the Page's best recent Shorts."""
    base, today = root / "channels" / slug, today_ist()
    h = _peek(base / "history" / "history.json")
    entries = h if isinstance(h, list) else next((v for v in h.values() if isinstance(v, list)), []) if isinstance(h, dict) else []
    feed = [t for t in _json(base / "research" / "topics.json").get("topics") or []
            if t.get("id") and topics.why_unavailable(t, entries, today.isoformat()) is None
            and (slug not in LANES or (t.get("facets") or {}).get("lane") in LANES[slug])]
    feed.sort(key=lambda t: t.get("found") or "", reverse=True)
    since = (today - timedelta(days=30)).isoformat()
    shorts = [v for v in _json(base / "metrics" / "videos.json").get("videos") or []
              if v.get("format") == "short" and (v.get("publishAt") or "") >= since and v.get("views")]
    shorts.sort(key=lambda v: v["views"], reverse=True)
    return {"feed": [{"title": t.get("title"), "category": t.get("category"), "angle": str(t.get("angle") or "")[:160],
                      "facts": [{k: f.get(k) for k in ("label", "value", "unit", "url")} for f in (t.get("facts") or [])[:2]]} for t in feed[:6]],
            "top_shorts": [{"title": v.get("title"), "views": v["views"]} for v in shorts[:5]]}


def too_late(slot_ist: str, now: datetime) -> bool:
    """Whether a slot (IST) can't go out any more: the hourly run posts it up to 3 hours late, and making takes time."""
    at = datetime.strptime(slot_ist, "%Y-%m-%d %H:%M").replace(tzinfo=history.IST)
    return now > at + timedelta(minutes=CATCH_UP_MIN - MAKE_MIN)


def state(day: str, root: Path = ROOT, now: datetime | None = None) -> dict:
    """What the daily run makes for social day `day`, per Page: one post and the fact Story. A `late` item's slot has
    passed (a run made by hand for today) and is not made; the post moves to the Page's second time when only the
    first has passed."""
    now = now or history.now()
    pages, skipped = [], {}
    for slug in CODES:
        if channels.deleted(slug, root):
            skipped[slug] = "the channel was deleted"
            continue
        p = page(slug, root)
        if p["off"]:
            skipped[slug] = p["off"]
            continue
        done = {i.get("id") for i in _json(day_file(slug, day, root)).get("items") or [] if i.get("passed") is True}
        due, items = due_formats(slug, day, root), []
        late = {n: too_late(slot(day, t), now) for n, t in p["times"].items()}
        post = next((n for n in (1, 2) if item_id(day, slug, n) in done), 2 if late[1] and not late[2] else 1)
        for n in (post, STORY):
            kind, iid = "post" if n <= 2 else "story", item_id(day, slug, n)
            if p["on"][kind]:
                items.append({"id": iid, "kind": kind, "format": due[0] if n <= 2 else STORIES[n], "slot": slot(day, p["times"][n]),
                              "done": iid in done, "late": iid not in done and late[n]})
        pages.append({"channel": slug, "name": p["name"], "language": "Hindi (Devanagari)" if slug in HINDI else "English",
                      "file": day_file(slug, day, root).relative_to(root).as_posix(), "to_make": sum(not i["done"] and not i["late"] for i in items), "items": items,
                      "formats": weights(slug, root), "results": _results(slug, root), "ideas": _ideas(slug, root),
                      "used_topics": [f"{i['day']} {i.get('format')}: {i.get('topic')}" for i in past_items(slug, day, root) if i.get("format") != "answer"]})
    out = {"day": day, "release": f"social-{day}", "to_make": sum(p["to_make"] for p in pages), "pages": pages, "skipped": skipped}
    if not out["to_make"]:
        out["stop"] = "nothing to make: every item is done or late, or every page is off"
    return out


# ---------------------------------------------------------------- checks

def _filled(v: object) -> bool:
    return isinstance(v, str) and bool(v.strip())


def hindi_share(text: str) -> float:
    """The share of a caption's letters that are Devanagari; hashtags and links don't count."""
    text = re.sub(r"https?://\S+|#\S+", " ", text)
    hi = len(DEVANAGARI.findall(text))
    return hi / max(1, hi + len(re.findall(r"[A-Za-z]", text)))


def bait(text: str) -> str | None:
    m = BAIT.search(text)
    return m.group(0).strip() if m else None


def caption_problems(item: dict, slug: str) -> list[str]:
    cap = item.get("caption")
    if item["kind"] == "story":
        return ["a Story has no caption: leave it empty"] if cap else []
    if not _filled(cap):
        return ["the caption is missing"]
    out = []
    if not CAPTION[0] <= len(cap) <= CAPTION[1]:
        out.append(f"the caption is {len(cap)} characters; keep it between {CAPTION[0]} and {CAPTION[1]}")
    if "?" not in cap:
        out.append("the caption asks no question")
    tags = len(re.findall(r"#\S+", cap))
    if not 1 <= tags <= MAX_HASHTAGS:
        out.append(f"{tags} hashtags; use 1 to {MAX_HASHTAGS}")
    if slug in HINDI and hindi_share(cap) < 0.6:
        out.append("the caption must be in simple Hindi, in Devanagari")
    if slug not in HINDI and DEVANAGARI.search(cap):
        out.append("the caption must be in English")
    return out


def fact_problems(item: dict, day: str) -> list[str]:
    facts = item.get("facts")
    if not isinstance(facts, list) or not facts:
        return ["no facts: every item names its sources"]
    out, d = [], date.fromisoformat(day)
    for i, f in enumerate(facts, 1):
        if not isinstance(f, dict):
            out.append(f"fact {i} is not an object")
            continue
        out += [f"fact {i}: {k} is missing" for k in ("claim", "value", "source") if f.get(k) in (None, "")]
        if not re.match(r"^https://[^\s/]+\.[^\s/]+", str(f.get("url") or "")):
            out.append(f"fact {i}: needs an https source page")
        checked = _date(f.get("checked"))
        if checked is None or not d - timedelta(days=CHECKED_DAYS) <= checked <= d:
            out.append(f"fact {i}: `checked` must be the day its page was opened, within {CHECKED_DAYS} days of {day}")
    return out


def score_problems(item: dict) -> list[str]:
    s = item.get("score")
    parts = [s.get(k) for k in ("surprise", "clarity", "share")] if isinstance(s, dict) else []
    if len(parts) != 3 or not all(isinstance(x, (int, float)) and not isinstance(x, bool) and 0 <= x <= 10 for x in parts):
        return ["score needs surprise, clarity and share, 0 to 10"]
    mean, out = sum(parts) / 3, []
    if not isinstance(s.get("mean"), (int, float)) or abs(s["mean"] - mean) > 0.06:
        out.append(f"score.mean must be {mean:.1f}")
    if mean < MIN_MEAN - 1e-9:
        out.append(f"scored {mean:.1f}; needs {MIN_MEAN:g}")
    if min(parts) < MIN_PART:
        out.append(f"one part scored {min(parts):g}; none may be under {MIN_PART:g}")
    return out


def find_image(name: str, images: Path) -> Path | None:
    """The newest file of that name in the folder or its subfolders (a re-render may go to its own folder)."""
    found = [f for f in images.rglob(name) if f.is_file()]
    return max(found, key=lambda f: f.stat().st_mtime) if found else None


def image_problems(item: dict, images: Path, root: Path = ROOT) -> list[str]:
    """The finished files: there, the exact size, under 4 MB, newer than their art, and clean in the render's report."""
    from PIL import Image
    out, want, art = [], SIZE[item["kind"]], root / ITEMS / f"{item['id']}.tsx"
    for name in item["images"]:
        f = find_image(str(name), images)
        if f is None:
            out.append(f"{name} is not in the images folder")
            continue
        try:
            with Image.open(f) as im:
                im.load()
                if im.format != "JPEG":
                    out.append(f"{name} is {im.format}, not JPEG")
                if im.size != want:
                    out.append(f"{name} is {im.size[0]}x{im.size[1]}, not {want[0]}x{want[1]}")
        except OSError as e:
            out.append(f"{name} can't be opened: {e}")
        if f.stat().st_size >= MAX_BYTES:
            out.append(f"{name} is {f.stat().st_size / 1e6:.1f} MB; it must be under 4 MB")
        if art.is_file() and art.stat().st_mtime > f.stat().st_mtime:
            out.append(f"{name} is older than its art file: render it again")
        report = _peek(f.parent / "report.json")
        rows = [r for r in report if isinstance(r, dict) and r.get("slide") == f.stem] if isinstance(report, list) else []
        if not rows:
            out.append(f"{name} is not in the report.json next to it: render it again")
        out += [f"{name}: {p}" for r in rows for p in r.get("problems") or []]
    return out


def _structure(item: dict, slug: str, day: str, p: dict) -> list[str]:
    n = int(item["id"][-1])
    kind = "post" if n <= 2 else "story"
    allowed = FORMATS[slug] if n <= 2 else (STORIES[n],)
    out = []
    if item.get("kind") != kind:
        out.append(f"kind must be {kind!r}")
    if not p["on"][kind]:
        out.append(f"{'posts' if kind == 'post' else 'Stories'} are off for this page")
    if item.get("format") not in allowed:
        out.append(f"format {item.get('format')!r} is not allowed here ({', '.join(allowed)})")
    if item.get("slot") != slot(day, p["times"][n]):
        out.append(f"slot must be {slot(day, p['times'][n])!r}")
    out += [f"{k} is missing" for k in ("title", "alt") if not _filled(item.get(k))]
    if len(re.findall(r"[A-Za-z]{2,}", str(item.get("topic") or ""))) < 2:
        out.append("topic needs a few English words (the repeat check can't read Devanagari)")
    names = item.get("images")
    if not isinstance(names, list) or not names or names != [f"{item['id']}-{i}.jpg" for i in range(1, len(names) + 1)]:
        out.append(f"images must be {item['id']}-1.jpg, -2.jpg, ... in order")
    elif len(names) > 1:
        out.append("a post is one image, not an album (owner, 2026-12-24)" if kind == "post" else "a Story has one image")
    elif item.get("format") in QUIZ_POSTS and not re.search(r"\n(?:[ \t]*\n){3}\s*[^\s#]", str(item.get("caption") or "")):
        out.append("a quiz post puts its answer in the caption after three blank lines")
    return out


def _art(slug: str, iid: str, root: Path) -> tuple[list[str], str]:
    """What is wrong with the item's art file, and its code without comments."""
    f = root / ITEMS / f"{iid}.tsx"
    if not f.is_file():
        return [f"{ITEMS}/{iid}.tsx is missing"], ""
    code = "\n".join(re.sub(r"/\*.*?\*/|(?<!:)//[^\n]*", "", x.read_text(encoding="utf-8"), flags=re.S) for x in sorted(local_imports(f)))
    if slug in HINDI and not DEVANAGARI.search(code):
        return ["the words on the picture must be in Devanagari"], code
    if slug not in HINDI and DEVANAGARI.search(code):
        return ["the words on the picture must be in English"], code
    return [], code


def check_day(slug: str, day: str, images: Path | None = None, root: Path = ROOT, done: frozenset[str] = frozenset()) -> dict[str, list[str]]:
    """{item id: what is wrong with it}, empty lists for items that pass. `done` are already published and not looked
    at again. Raises SocialError when the file itself is unusable."""
    data = _json(day_file(slug, day, root))
    if not data:
        raise SocialError(f"{slug}: no day file for {day}")
    for k, v in {"version": 1, "channel": slug, "day": day, "release": f"social-{day}"}.items():
        if data.get(k) != v:
            raise SocialError(f"{slug} {day}: {k} must be {v!r}, not {data.get(k)!r}")
    if not isinstance(data.get("items"), list):
        raise SocialError(f"{slug} {day}: items must be a list")
    p, past = page(slug, root), past_items(slug, day, root)
    out: dict[str, list[str]] = {}
    seen: dict[str, dict] = {}
    for i, item in enumerate(data["items"], 1):
        m = ITEM_ID.match(str(item.get("id"))) if isinstance(item, dict) else None
        if not m or item["id"] != item_id(day, slug, int(m[3])):
            out[f"{slug} item {i}"] = [f"id must look like {item_id(day, slug, 1)}"]
            continue
        iid, kind = item["id"], "post" if int(m[3]) <= 2 else "story"
        if iid in out:
            out[iid].append("the id is used twice")
            continue
        item = {**item}
        seen[iid] = item
        if iid in done:
            out[iid] = []
            continue
        bad = _structure(item, slug, day, p)
        item["kind"] = kind
        art_bad, code = _art(slug, iid, root)
        bad += caption_problems(item, slug) + fact_problems(item, day) + score_problems(item) + art_bad
        hit = bait(str(item.get("caption") or "")) or bait(code)
        if hit:
            bad.append(f"engagement bait: {hit!r}")
        topic = str(item.get("topic") or "")
        near = [o for o in past if similarity(topic, str(o.get("topic") or "")) > DUPLICATE_SIMILARITY]
        if near:
            bad.append(f"too close to {near[-1]['id']} ({near[-1].get('topic')})")
        if kind == "post":   # the Stories may share the day's art and subject
            bad += [f"too close to {k}, the day's other post" for k, o in seen.items()
                    if k != iid and o.get("kind") == "post" and similarity(topic, str(o.get("topic") or "")) > DUPLICATE_SIMILARITY]
        if item.get("passed") is not True:
            bad.append("the reviewer has not passed it")
        if images is not None and isinstance(item.get("images"), list):
            bad += image_problems(item, images, root)
        out[iid] = bad
    quiz, answer = item_id(day, slug, 3), item_id(day, slug, 5)
    for iid, item in seen.items():
        if iid != answer and item.get("quizOf"):
            out[iid].append("only the answer Story has quizOf")
    if answer in seen and answer not in done:
        if seen[answer].get("quizOf") != quiz:
            out[answer].append(f"quizOf must be {quiz}")
        if out.get(quiz, ["missing"]):
            out[answer].append("its quiz Story is missing or failed")
    return out


# ---------------------------------------------------------------- publish

def _git(*args: str, root: Path = ROOT, env: dict | None = None) -> str:
    r = subprocess.run(["git", *args], cwd=root, capture_output=True, env=env)
    if r.returncode:
        raise SocialError(f"git {args[0]} failed: {r.stderr.decode(errors='replace').strip()[-400:]}")
    return r.stdout.decode("utf-8", errors="replace").strip()


def committed(slug: str, day: str, root: Path = ROOT) -> dict[str, dict]:
    """The passed items of the day file already committed, by id."""
    try:
        data = json.loads(_git("show", f"HEAD:{day_file(slug, day, root).relative_to(root).as_posix()}", root=root))
    except (SocialError, ValueError):
        return {}
    return {i["id"]: i for i in data.get("items") or [] if i.get("passed") is True}


def _gh_upload(tag: str, files: list[Path], root: Path) -> dict[str, int]:
    from .run import gh_exe
    gh = gh_exe()

    def run(*args: str) -> str:
        return subprocess.run([gh, "release", *args], cwd=root, check=True, capture_output=True).stdout.decode("utf-8")

    try:
        run("view", tag)
    except subprocess.CalledProcessError:
        run("create", tag, "--title", f"Facebook images {tag[7:]}", "--notes", "Images of that day's Facebook posts and Stories", "--latest=false")
    run("upload", tag, *map(str, files), "--clobber")
    return {a["name"]: a["size"] for a in json.loads(run("view", tag, "--json", "assets"))["assets"]}


def _api_assets(tag: str, root: Path) -> dict[str, int] | None:
    """The release's assets from GitHub's public API; None when this session can't reach it."""
    repo = "/".join(re.sub(r"\.git$", "", _git("remote", "get-url", "origin", root=root)).replace(":", "/").split("/")[-2:])
    try:
        req = urllib.request.Request(f"https://api.github.com/repos/{repo}/releases/tags/{tag}", headers={"User-Agent": "release-check"})
        with urllib.request.urlopen(req, timeout=20) as r:
            return {a["name"]: a["size"] for a in json.load(r)["assets"]}
    except (OSError, ValueError, KeyError):
        return None


def _branch_upload(tag: str, files: list[Path], root: Path, wait: float = UPLOAD_WAIT, poll: float = 15) -> dict[str, int]:
    """Cloud sessions may push branches but not create releases (as generator.run push_media_branch): push
    social/<day>/<time> = HEAD plus social-images/*, which release-social.yml puts on the release. It deletes the
    branch only after every image is there, so the branch going away is the proof when the API can't be reached."""
    branch = f"social/{tag[7:]}/{int(time.time())}"
    with tempfile.TemporaryDirectory() as tmp:
        env = {**os.environ, "GIT_INDEX_FILE": str(Path(tmp) / "index")}
        _git("read-tree", "HEAD", root=root, env=env)
        for f in files:
            blob = _git("hash-object", "-w", "--no-filters", str(f), root=root, env=env)
            _git("update-index", "--add", "--cacheinfo", f"100644,{blob},social-images/{f.name}", root=root, env=env)
        commit = _git("commit-tree", _git("write-tree", root=root, env=env), "-p", "HEAD", "-m", f"Facebook images {tag[7:]}", root=root, env=env)
        _git("push", "-q", "origin", f"{commit}:refs/heads/{branch}", root=root)
    until = time.monotonic() + wait
    while _git("ls-remote", "origin", f"refs/heads/{branch}", root=root):
        if time.monotonic() > until:
            raise SocialError(f"the images are on branch {branch}, but release-social.yml has not put them on release {tag} after {wait:g} s")
        time.sleep(poll)
    found = _api_assets(tag, root)
    return found if found is not None else {f.name: f.stat().st_size for f in files}


def upload(tag: str, files: list[Path], root: Path = ROOT) -> dict[str, int]:
    """Put the images on the day's release; returns the assets that are really there, with their sizes."""
    try:
        return _gh_upload(tag, files, root)
    except (ValueError, OSError, subprocess.CalledProcessError):
        return _branch_upload(tag, files, root)


def local_imports(f: Path, seen: set[Path] | None = None) -> set[Path]:
    """The item's file and every file next to it that it imports (art shared by the day's items)."""
    seen = set() if seen is None else seen
    if f in seen or not f.is_file():
        return seen
    seen.add(f)
    for rel in re.findall(r"from\s+[\"']\./([^\"']+)[\"']", f.read_text(encoding="utf-8")):
        for ext in ("", ".tsx", ".ts", ".json"):
            local_imports(f.parent / f"{rel}{ext}", seen)
    return seen


def commit_and_push(paths: list[str], message: str, root: Path = ROOT) -> None:
    """Commit only these paths and push to main; rebases when another run pushed first."""
    _git("add", "-A", "--", *paths, root=root)
    if _git("diff", "--cached", "--name-only", "--", *paths, root=root):
        _git("commit", "-q", "-m", message, "--", *paths, root=root)
    for left in (3, 2, 1, 0):
        try:
            _git("push", "-q", "origin", "HEAD:main", root=root)
            return
        except SocialError:
            if not left:
                raise
            _git("fetch", "-q", "origin", "main", root=root)
            _git("rebase", "-q", "--autostash", "FETCH_HEAD", root=root)


def publish(day: str, images: Path, root: Path = ROOT, only: str | None = None) -> dict:
    """Publish every item that passes `check`. The others are committed as not passed, so they can never go out.
    Items already committed and unchanged are left alone."""
    published: list[str] = []
    already: list[str] = []
    failed: dict[str, list[str]] = {}
    out = {"day": day, "release": f"social-{day}", "published": published, "already": already, "failed": failed}
    ready: dict[str, tuple[str, dict]] = {}
    datas: dict[str, dict] = {}
    for slug in [only] if only else CODES:
        if not only and not day_file(slug, day, root).is_file():
            continue
        try:
            before, data = committed(slug, day, root), _json(day_file(slug, day, root))
            same = {i["id"] for i in data.get("items") or [] if isinstance(i, dict) and i.get("id") in before and before[i["id"]] == i}
            problems = check_day(slug, day, images, root, frozenset(same))
        except SocialError as e:
            failed[slug] = [str(e)]
            continue
        datas[slug] = data
        already += sorted(same)
        by_id = {i["id"]: i for i in data["items"] if isinstance(i, dict) and i.get("id")}
        for iid, bad in problems.items():
            if bad:
                failed[iid] = bad
            elif iid not in same:
                ready[iid] = (slug, by_id[iid])
    if not ready:
        return out
    files = {n: find_image(n, images) for _, it in ready.values() for n in it["images"]}
    there = upload(out["release"], [f for f in files.values() if f], root)
    for iid, (_, it) in sorted(ready.items()):   # the quiz (3) comes before its answer (5)
        missing = [n for n in it["images"] if files[n] is None or there.get(n) != files[n].stat().st_size]
        if missing:
            failed[iid] = [f"not on the release: {', '.join(missing)}"]
        elif iid.endswith("-5") and it["quizOf"] not in [*published, *already]:
            failed[iid] = ["its quiz Story did not go out"]
        else:
            published.append(iid)
    if not published:
        return out
    keep, paths = {*published, *already}, set()
    for slug in {ready[i][0] for i in published}:
        data, f = datas[slug], day_file(slug, day, root)
        data["items"] = [it if it.get("id") in keep else {**it, "passed": False} for it in data["items"]
                         if isinstance(it, dict) and ITEM_ID.match(str(it.get("id")))]
        f.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
        paths.add(f.relative_to(root).as_posix())
    for iid in published:
        paths |= {f.relative_to(root).as_posix() for f in local_imports(root / ITEMS / f"{iid}.tsx")}
    paths |= {g for g in _git("ls-files", "--deleted", "--", ITEMS, root=root).splitlines() if _old(g, today_ist())}   # what `prune` deleted
    commit_and_push(sorted(paths), f"Facebook posts {day}: {', '.join(published)}", root)
    return out


def _old(name: str, today: date) -> bool:
    m = re.search(r"/?S-(\d{4})(\d\d)(\d\d)-[^/]*\.tsx$", name)
    made = _date(f"{m[1]}-{m[2]}-{m[3]}") if m else None
    return made is not None and made < today - timedelta(days=PRUNE_DAYS)


def prune(root: Path = ROOT) -> list[str]:
    """Delete item art older than 30 days; the next `publish` commits it."""
    old = [f for f in sorted((root / ITEMS).glob("S-*.tsx")) if _old(f.name, today_ist())]
    for f in old:
        f.unlink()
    return [f.name for f in old]


def _check(day: str, images: Path | None, only: str | None) -> tuple[dict, int]:
    results: dict[str, list[str]] = {}
    for s in [only] if only else [s for s in CODES if day_file(s, day).is_file()]:
        try:
            results |= check_day(s, day, images)
        except SocialError as e:
            results[s] = [str(e)]
    failed = {i: b for i, b in results.items() if b}
    out = {"day": day, "passed": [i for i, b in results.items() if not b], "failed": failed}
    if not results:
        out["note"] = f"no day files for {day}"
    elif images is None:
        out["note"] = "the images were not checked (no --images)"
    return out, 1 if failed or not results else 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m generator.social")
    sub = ap.add_subparsers(dest="cmd", required=True)
    for name in ("state", "check", "publish", "weights", "prune"):
        p = sub.add_parser(name)
        if name in ("state", "check", "publish"):
            p.add_argument("--day", required=name != "state")
        if name in ("check", "publish"):
            p.add_argument("--images", type=Path, required=name == "publish")
            p.add_argument("--channel", choices=list(CODES))
    a = ap.parse_args(argv)
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    code = 0
    try:
        images = getattr(a, "images", None)
        if images is not None and not images.is_dir():
            raise SocialError(f"no folder {images}")
        images = images.resolve() if images else None
        if a.cmd == "state":
            out: dict = state(parse_day(a.day))
        elif a.cmd == "weights":
            out = {s: weights(s) for s in CODES}
        elif a.cmd == "prune":
            out = {"deleted": prune()}
        elif a.cmd == "check":
            out, code = _check(parse_day(a.day), images, a.channel)
        else:
            out = publish(parse_day(a.day), images, only=a.channel)
            code = 1 if out["failed"] or not (out["published"] or out["already"]) else 0
    except SocialError as e:
        out, code = {"error": str(e)}, 2
    print(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    return code


if __name__ == "__main__":
    sys.exit(main())
