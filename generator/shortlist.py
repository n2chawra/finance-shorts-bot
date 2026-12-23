"""The research agent's nightly shortlist: twelve candidate subjects, the best three kept, and why the rest lost.

Owner, 2026-12-23: research wrote two or three topics a night for two Shorts a day, so nothing competed and almost
everything it wrote got made; 21-37% of Shorts flopped. Now every night it lists candidates, answers the same five
questions on each, keeps the best, predicts how each kept one will do and is scored on those predictions.

`channels/<slug>/research/shortlist/<day>.json` (written only by the research agent):

    {"day": "2026-12-24", "gap": null,                     # state.next_up.gap as it was before tonight's topics
     "open_before": 16,                                    # state.topic_feed.open_total before tonight's topics
     "fewer_because": "...",                               # only when there are honestly fewer than 12 candidates
     "candidates": [
       {"subject": "Suez Canal", "title": "one line: what the video would show",
        "format": "maps_through_time",                     # a format id of the channel (the topic's `stories[0]`)
        "source": "sibling | breakout | asked",            # where the subject came from
        "source_ref": "our hit v-20261217-61 (Delhi on Moscow): same trait, another capital",
        "card": {"known":        {"yes": true,  "why": "enwiki 410K pageviews a month"},
                 "wondered":     {"yes": true,  "why": "'how do ships pass suez' is a top search term of ours"},
                 "first_second": {"yes": true,  "why": "the ship is stuck across the canal in frame 0"},
                 "proof":        {"yes": true,  "why": "2 Shorts in 2026, both views over subscribers",
                                  "urls": ["https://youtube.com/shorts/…", "https://youtube.com/shorts/…"]},
                 "like_hits":    {"yes": false, "why": "nearest hit is a swap; our two canal Shorts were normal"}},
        "predicted": "hit | normal | flop",
        "kept": true, "feed_id": "2026-12-24-suez-…"}      # a kept one is in the feed with the same card and prediction
       {…, "kept": false, "lost_because": "one line"}]}

The five questions (`CARD`): is the name known; has the viewer already wondered about it; can the payoff be seen in the
first second; do 2+ videos on this exact subject from channels whose views beat their subscribers prove it in the last 12
months (their URLs in `urls`); is it close to one of our hits and unlike our flops (either platform).

A kept topic has at least `MIN_YES` yes, a prediction of normal or hit, and exact-subject proof; one kept without that
proof says why it is still worth a slot (`proof_waived`). At most `KEEP` are kept a night; more only while `gap` is set or the feed was under the owner's floor of `FLOOR`
open topics (`open_before`), and every one of them still passes the same bar.

`channels/<slug>/research/topic-lessons.md`: one line per measured hit and flop, newest first, at most `MAX_LESSONS`:

    - 2026-12-24 · hit · v-20261220-61 · <feed id> · had: a known name and the payoff in frame 0 (yt 1,114 · fb 3,200)

    python -m generator.shortlist check --channel <slug> [--day D]     the night's shortlist, feed topics and lessons
    python -m generator.shortlist scorecard --channel <slug> [--days 14] [--json]   predictions against verdicts
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path

from .channels import cpath, rel, use
from .settings import ROOT

DIR = Path("improvement") / "research" / "shortlist"
LESSONS = Path("improvement") / "research" / "topic-lessons.md"
CANDIDATES = 12          # listed a night
KEEP = 3                 # kept a night, unless next_up has a gap or the feed is under FLOOR
FLOOR = 14               # open topics a feed keeps (owner, 2026-12-18): under it, every candidate that passes may be kept
MIN_YES = 4              # of the five questions, for a kept topic
MIN_SOURCES = 2          # a full shortlist draws on at least this many of SOURCES
PROOF_VIDEOS = 2         # videos on the exact subject, from channels whose views beat their subscribers
MAX_LESSONS = 40         # lines in topic-lessons.md
SCORE_DAYS = 14
LESSON_DAYS = 7          # a hit or flop measured in this window needs its line
SOURCES = ("sibling", "breakout", "asked")   # a sibling of our own hit; a small channel's breakout; viewers asked
CARD = ("known", "wondered", "first_second", "proof", "like_hits")
PREDICTIONS = ("flop", "normal", "hit")
KEPT_PREDICTIONS = ("normal", "hit")
JUDGED = PREDICTIONS     # verdicts a prediction is scored against (`not shown` says nothing about the topic)
LESSON_LINE = re.compile(r"^- (\d{4}-\d{2}-\d{2}) · (hit|flop) · \S+ · \S+ · \S.*$")


def _text(x: object) -> bool:
    return isinstance(x, str) and bool(x.strip())


def path_of(day: str, root: Path = ROOT) -> Path:
    return cpath(root, DIR / f"{day}.json")


def days(root: Path = ROOT) -> list[str]:
    """The days that have a shortlist, oldest first."""
    folder = cpath(root, DIR)
    return sorted(p.stem for p in folder.glob("*.json") if re.fullmatch(r"\d{4}-\d{2}-\d{2}", p.stem)) if folder.is_dir() else []


def load(day: str, root: Path = ROOT) -> dict | None:
    p = path_of(day, root)
    return json.loads(p.read_text(encoding="utf-8")) if p.is_file() else None


def card_problems(card: object) -> list[str]:
    """What is missing from a five-question card; empty when every question has a yes or no and its evidence."""
    if not isinstance(card, dict):
        return ["no `card` (the five questions: " + ", ".join(CARD) + ")"]
    out = []
    for q in CARD:
        a = card.get(q)
        if not isinstance(a, dict) or not isinstance(a.get("yes"), bool):
            out.append(f"card.{q} needs `yes` true or false")
        elif not _text(a.get("why")):
            out.append(f"card.{q} needs one line of evidence in `why`")
    proof = card.get("proof")
    if isinstance(proof, dict) and proof.get("yes") is True:
        urls = [u for u in proof.get("urls") or [] if isinstance(u, str) and u.startswith("http")]
        if len(set(urls)) < PROOF_VIDEOS:
            out.append(f"card.proof is yes, so `urls` lists the {PROOF_VIDEOS}+ videos on this exact subject")
    return out


def yes_count(card: object) -> int:
    return sum(1 for q in CARD if isinstance(card, dict) and isinstance(card.get(q), dict) and card[q].get("yes") is True)


def proven(card: object) -> bool:
    return isinstance(card, dict) and isinstance(card.get("proof"), dict) and card["proof"].get("yes") is True


def keep_problems(c: dict) -> list[str]:
    """Why a candidate may not be kept (its card aside)."""
    out = []
    if (n := yes_count(c.get("card"))) < MIN_YES:
        out.append(f"only {n} of {len(CARD)} yes (a kept topic needs {MIN_YES})")
    if not proven(c.get("card")) and not _text(c.get("proof_waived")):
        out.append("no exact-subject proof: `proof_waived` says why it is still worth a slot, or it is not kept")
    if c.get("predicted") not in KEPT_PREDICTIONS:
        out.append(f"predicted {c.get('predicted')!r}: only a topic predicted normal or hit is kept")
    return out


def _feed(root: Path) -> list[dict]:
    from . import topics
    return topics.load(root, "short")


def problems(day: str, root: Path = ROOT) -> list[str]:
    """Everything wrong with a night's shortlist and the feed topics it kept; empty when it may be pushed."""
    try:
        data = load(day, root)
    except ValueError as e:
        return [f"{rel(root, DIR / f'{day}.json')} is not valid JSON: {e}"]
    if data is None:
        return [f"no shortlist for {day} ({rel(root, DIR / f'{day}.json')}): list {CANDIDATES} candidates before adding topics"]
    if not isinstance(data, dict):
        return ["the shortlist is an object: {day, gap, candidates}"]
    out = []
    if data.get("day") != day:
        out.append(f"`day` is {data.get('day')!r}, the file is {day}")
    cands = [c for c in data.get("candidates") or [] if isinstance(c, dict)]
    if len(cands) < CANDIDATES and not _text(data.get("fewer_because")):
        out.append(f"{len(cands)} candidates: list {CANDIDATES}, or say in `fewer_because` why fewer are honestly possible")
    used = {c.get("source") for c in cands if c.get("source") in SOURCES}
    if len(cands) >= CANDIDATES and len(used) < MIN_SOURCES:
        out.append(f"every candidate comes from {', '.join(sorted(used)) or 'no named source'}: draw on at least "
                   f"{MIN_SOURCES} of {', '.join(SOURCES)}")
    feed = {t["id"]: t for t in _feed(root)}
    seen: set[str] = set()
    kept = []
    for i, c in enumerate(cands):
        name = f"candidate {i + 1} ({c.get('subject') or '?'})"
        if not _text(c.get("subject")):
            out.append(f"{name}: no `subject`")
        elif (key := " ".join(c["subject"].lower().split()) + "|" + str(c.get("format"))) in seen:
            out.append(f"{name}: the same subject and format twice")
        else:
            seen.add(key)
        for k in ("title", "format", "source_ref"):
            if not _text(c.get(k)):
                out.append(f"{name}: no `{k}`")
        if c.get("source") not in SOURCES:
            out.append(f"{name}: `source` is one of {', '.join(SOURCES)}")
        if c.get("predicted") not in PREDICTIONS:
            out.append(f"{name}: `predicted` is one of {', '.join(PREDICTIONS)}")
        out += [f"{name}: {p}" for p in card_problems(c.get("card"))]
        if not isinstance(c.get("kept"), bool):
            out.append(f"{name}: `kept` is true or false")
        elif not c["kept"]:
            if not _text(c.get("lost_because")):
                out.append(f"{name}: a candidate that lost says why in one line (`lost_because`)")
        else:
            kept.append(c)
            out += [f"{name}: kept, but {p}" for p in keep_problems(c)]
            t = feed.get(c.get("feed_id") or "")
            if t is None:
                out.append(f"{name}: kept, but its `feed_id` {c.get('feed_id')!r} is not in the topic feed")
                continue
            if card_problems(t.get("card")):
                out.append(f"{name}: feed topic {t['id']} carries no complete `card` (copy the candidate's)")
            elif {q: t["card"][q]["yes"] for q in CARD} != {q: (c.get("card") or {}).get(q, {}).get("yes") for q in CARD}:
                out.append(f"{name}: feed topic {t['id']}'s card answers differ from the shortlist's")
            if t.get("predicted") != c.get("predicted"):
                out.append(f"{name}: feed topic {t['id']} must carry \"predicted\": {c.get('predicted')!r}")
            if _text(c.get("format")) and c["format"] not in (t.get("stories") or []):
                out.append(f"{name}: feed topic {t['id']} is not told in {c['format']} (`stories`)")
    before = data.get("open_before")
    under_floor = isinstance(before, int) and not isinstance(before, bool) and before < FLOOR
    if len(kept) > KEEP and not data.get("gap") and not under_floor:
        out.append(f"{len(kept)} kept: keep the best {KEEP}; more only while state.next_up has a gap (copy it into `gap`) "
                   f"or the feed had under {FLOOR} open topics (`open_before`)")
    ids = {c.get("feed_id") for c in kept}
    for t in feed.values():      # nothing joins the feed without competing
        if t.get("found") == day and t.get("format", "short") == "short" and t["id"] not in ids and not t.get("added_by") \
                and t.get("priority") not in ("breaking", "trending"):
            out.append(f"feed topic {t['id']} was added on {day} without being a kept candidate of the shortlist")
    return out + lesson_problems(root)


def lesson_lines(root: Path = ROOT) -> list[str]:
    p = cpath(root, LESSONS)
    return [ln.rstrip() for ln in p.read_text(encoding="utf-8").splitlines() if ln.startswith("- ")] if p.is_file() else []


def lesson_problems(root: Path = ROOT) -> list[str]:
    """topic-lessons.md stays short, dated and newest first (a missing file is fine: nothing was measured yet)."""
    lines = lesson_lines(root)
    name = rel(root, LESSONS)
    out = []
    if len(lines) > MAX_LESSONS:
        out.append(f"{name} has {len(lines)} lessons: keep the newest {MAX_LESSONS}")
    dates = []
    for ln in lines:
        m = LESSON_LINE.match(ln)
        if not m:
            out.append(f"{name}: a lesson reads '- <day> · hit|flop · <video id> · <feed id> · had|lacked: …', not {ln[:70]!r}")
        else:
            dates.append(m.group(1))
    if dates != sorted(dates, reverse=True):
        out.append(f"{name}: newest first")
    return out


# --- predictions against verdicts -------------------------------------------------------------------------------------

def results_rows(slug: str, days_back: int = SCORE_DAYS) -> tuple[list[dict] | None, str | None]:
    """The recent Shorts with their verdicts, from `python -m generator.results --json`; (None, why) when it can't be read."""
    try:
        found = importlib.util.find_spec("generator.results")
    except (ImportError, ValueError):
        found = None
    if found is None:
        return None, "generator.results is not in this checkout: no verdicts yet"
    try:
        r = subprocess.run([sys.executable, "-m", "generator.results", "--channel", slug, "--days", str(days_back), "--json"],
                           cwd=ROOT, capture_output=True, text=True, encoding="utf-8", timeout=120)
    except (OSError, subprocess.TimeoutExpired) as e:
        return None, f"generator.results did not run: {e}"
    if r.returncode != 0:
        return None, f"generator.results failed: {(r.stderr or r.stdout).strip()[-200:]}"
    try:
        return rows_of(json.loads(r.stdout)), None
    except ValueError:
        return None, "generator.results --json did not print JSON"


def rows_of(data: object) -> list[dict]:
    """The rows of a results answer: a list, or the first list of objects with a `verdict` inside an object."""
    if isinstance(data, list):
        return [r for r in data if isinstance(r, dict)]
    if isinstance(data, dict):
        for v in data.values():
            if isinstance(v, list) and any(isinstance(r, dict) and "verdict" in r for r in v):
                return [r for r in v if isinstance(r, dict)]
    return []


def _topic_id(row: dict) -> str | None:
    for k in ("feed_id", "topic_id", "feedId", "topicId", "topic"):
        v = row.get(k)
        if isinstance(v, dict):
            v = v.get("feed_id") or v.get("id")
        if _text(v):
            return v
    return None


def _video_id(row: dict) -> str:
    return str(next((row[k] for k in ("id", "video", "video_id", "videoId") if _text(row.get(k))), "?"))


def predictions(root: Path = ROOT) -> dict[str, str]:
    """{feed id: predicted}, from the feed and, for a topic the prune removed, from the shortlists."""
    out = {}
    for day in days(root):
        try:
            data = load(day, root) or {}
        except ValueError:
            continue
        for c in data.get("candidates") or []:
            if isinstance(c, dict) and c.get("kept") is True and _text(c.get("feed_id")) and c.get("predicted") in PREDICTIONS:
                out[c["feed_id"]] = c["predicted"]
    for t in _feed(root):
        if t.get("predicted") in PREDICTIONS:
            out[t["id"]] = t["predicted"]
    return out


def scorecard(rows: list[dict] | None, root: Path = ROOT, note: str | None = None, days_back: int = SCORE_DAYS) -> dict:
    """Predictions against verdicts. `hit_rate` is the share predicted exactly; `kept_not_flop` the share of kept
    topics that did not flop (what the shortlist is for). `unwritten`: measured hits and flops with no lesson yet."""
    made = predictions(root)
    lessons = "\n".join(lesson_lines(root))
    scored, unwritten, no_prediction, not_judged = [], [], 0, 0
    for r in rows or []:
        verdict, feed_id, video = str(r.get("verdict") or "").strip().lower(), _topic_id(r), _video_id(r)
        if verdict not in JUDGED:
            not_judged += 1
            continue
        if verdict in ("hit", "flop") and video not in lessons and not (feed_id and feed_id in lessons):
            unwritten.append({"video": video, "feed_id": feed_id, "verdict": verdict})
        if feed_id not in made:
            no_prediction += 1
            continue
        scored.append({"video": video, "feed_id": feed_id, "predicted": made[feed_id], "verdict": verdict,
                       "right": made[feed_id] == verdict})
    n = len(scored)
    return {"days": days_back, "measured": n, "right": sum(1 for s in scored if s["right"]),
            "hit_rate": round(sum(1 for s in scored if s["right"]) / n, 2) if n else None,
            "kept_not_flop": round(sum(1 for s in scored if s["verdict"] != "flop") / n, 2) if n else None,
            "rows": scored, "no_prediction": no_prediction, "not_judged": not_judged, "unwritten": unwritten,
            **({"note": note} if note else {})}


def line(card: dict) -> str:
    """The scorecard as the one line the report states."""
    if card.get("note"):
        return f"Hit rate: not measured ({card['note']})."
    if not card["measured"]:
        return (f"Hit rate: no predicted topic has a verdict yet in the last {card['days']} days "
                f"({card['no_prediction']} measured Shorts had no prediction).")
    return (f"Hit rate, last {card['days']} days: {card['right']} of {card['measured']} predictions right "
            f"({card['hit_rate']:.0%}); {card['kept_not_flop']:.0%} of kept topics did not flop; "
            f"{card['no_prediction']} measured Shorts had no prediction.")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m generator.shortlist", description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("check", help="validate a night's shortlist, its kept feed topics and topic-lessons.md")
    c.add_argument("--channel", required=True)
    c.add_argument("--day", help="YYYY-MM-DD (default: the newest shortlist)")
    s = sub.add_parser("scorecard", help="predictions against verdicts")
    s.add_argument("--channel", required=True)
    s.add_argument("--days", type=int, default=SCORE_DAYS)
    s.add_argument("--json", action="store_true")
    s.add_argument("--results", help="a file with `python -m generator.results --json` output (default: run it)")
    a = ap.parse_args(argv)
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    slug = use(a.channel)
    if a.cmd == "check":
        day = a.day or (days() or [None])[-1]
        if day is None:
            print(f"no shortlist yet in {rel(ROOT, DIR)}/")
            return 1
        found = problems(day)
        # a hit or flop measured this week has its lesson before tonight's shortlist is written
        rows, _ = results_rows(slug, LESSON_DAYS)
        found += [f"{u['verdict']} {u['video']} ({u['feed_id'] or 'no feed topic'}) has no line in {rel(ROOT, LESSONS)}"
                  for u in scorecard(rows).get("unwritten", [])]
        for p in found:
            print(f"- {p}")
        print(f"shortlist {day}: {'ok' if not found else f'{len(found)} problems'}")
        return 1 if found else 0
    if a.results:
        rows, note = rows_of(json.loads(Path(a.results).read_text(encoding="utf-8"))), None
    else:
        rows, note = results_rows(slug, a.days)
    card = scorecard(rows, note=note, days_back=a.days)
    if a.json:
        print(json.dumps(card, indent=2, ensure_ascii=False))
    else:
        for r in card["rows"]:
            print(f"{'right' if r['right'] else 'wrong':5}  predicted {r['predicted']:6}  was {r['verdict']:6}  {r['video']}  {r['feed_id']}")
        for u in card["unwritten"]:
            print(f"no lesson yet: {u['verdict']} {u['video']} ({u['feed_id'] or 'no feed topic'})")
        print(line(card))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
