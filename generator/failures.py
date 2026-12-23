"""What failed lately, grouped (2026-10-29, owner: "things that are coming should be taken into
consideration so that next time that issue does not come"). Every failed step of every video is in
videos/<id>/run.json; this groups the last days' notes by checker and kind, so a writer starts from
the mistakes the last runs made instead of finding them again one re-render at a time.

    python -m generator.run failures [--days 14] [--format short|long]
"""
from __future__ import annotations

import json
import re
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path
from .channels import cpath

# the kinds of failure, matched in order on a note; the advice is what prevents it at the writing stage
KINDS: list[tuple[str, str, str]] = [
    ("render", r"runs [\d.]+ s with [\d.]+ s and no event", "a long stretch with no event: an action every 3 s, or split the beat"),
    ("number_check", r"runs [\d.]+ s with [\d.]+ s and no event", "a long stretch with no event: an action every 3 s, or split the beat"),
    ("number_check", r"board beat .* speaks for", "a board beat over 6.5 s: one sentence, one picture per beat; split it"),
    ("render", r"runs outside the frame|inside the bottom", "text off the frame: keep words short, labels ≤ 3 words; custom code uses design/fit.ts"),
    ("render", r"below the \d+ px minimum", "text under the minimum size: custom code never sets a font below minText(w, h)"),
    ("render", r"nothing new on screen", "a gap with nothing new: an action on every phrase, at most 2.5 s apart"),
    # 2026-12-05: the commonest notes that fell into "other" (or the wrong kind) across the channels
    ("render", r"cover", "the cover: say what the topic's hit covers share (`thumbnail.pattern`) and pick a frame unlike the channel's last covers"),
    ("render", r"first figure appears", "the first figure late: a {figure} on a thing in the place by 9 s (the hook or the promise)"),
    ("render", r"the hook runs", "a long hook: one sentence for the hook, the question in it; the rest goes to the next beat"),
    ("render", r"open a new question|turn starts at|says no figure|`build` beats", "the story spine: promise early, rising stakes, a turn, the payoff"),
    ("render", r"assigned length", "length outside the settings' range: count the words (about 175 a minute for Shorts, 180 long)"),
    ("render", r"asks the viewer nothing", "an ending that asks nothing: close on the lesson and a question to the viewer"),
    ("number_check", r"asks the viewer nothing", "an ending that asks nothing: close on the lesson and a question to the viewer"),
    ("number_check", r"questions in about", "too few questions: say the viewer's next question out loud every 20 s or so, and answer it"),
    ("number_check", r"is a statement", "a statement title: the money Shorts that won asked a question ('How much…', 'Why is…')"),
    ("number_check", r"source line .* too wide", "the source line too wide: each facts[].source is the publisher's short name"),
    ("number_check", r"not one of the feed topic's facts", "a fact that isn't the feed's: copy the feed topic's facts exactly (value, unit, date)"),
    ("number_check", r"camera key at .* not one of this beat's events", "a camera key on a word that isn't an event: key the camera only on this beat's `events`"),
    # 2026-12-22: the commonest "other number check" notes of the last two weeks (10 and 5 videos)
    ("number_check", r"moment .* not one of this beat's events", "a moment off the beat's events: every params.moments entry has `at` = one of this beat's `events` (a string), never `sec` or a list"),
    ("number_check", r"params\.(component|place|camera|moments)\b", "a directed beat without its params: write each beat's component, place, camera (3+ sizes) and moments (director.md) before the number check"),
    # 2026-12-23: the next commonest "other" notes (Naksha Bharat sfx kinds, Kaise Chalta Hai models and word counts)
    ("number_check", r"sfx kind must be one of", "an sfx kind that doesn't exist: copy `kind` from the list the error gives (renderer/engine sfx), never a new name"),
    ("number_check", r"is said \d+ time\(s\) in this beat", "an event's `nth` past the word's count in the line: `nth` counts that word in `say`; drop it when the word is said once"),
    ("render", r"reviewer's `score`|`score` must be the reviewer's", "models before stills: a fresh model reviewer scores every model's sheet (model_reviewer.md) and writes `score` before any render"),
    ("planner", r"facets", "plan.topic.facets: copy the feed topic's facets (generator/facets.py)"),
    ("planner", r"used by the previous video|told in the last|already used by|opens with", "variety: rotate what the last videos used (story, hook style, music genre, opening words); `state` lists them"),
    ("planner", r"arms must be|style\.\w+ must be|must be one of", "plan values from the channel's own lists: copy arms and style options from `state`, the error lists them"),
    ("render", r"picture|shows|don't show|literal", "the picture doesn't show what is said: each action fires on the word that names it"),
    ("render", r"close or extreme|shot size|same size|in a row", "camera variety: a close shot at least every few seconds, never four of one size in a row"),
    ("render", r"props? of its own|were in v-|were in L-", "props: draw 8+ of the story's own things, not the last videos'"),
    ("render", r"^length|length about", "length outside the settings' range: count the words (about 175 a minute for Shorts, 180 long)"),
    ("render", r"empty|blank", "empty frames: something on screen from the first frame of every beat"),
    ("render", r"tsc|import|\w+\.tsx|typed into the code|directed by", "own code: type-safe (`!` or `??` on lookups), only kit imports (the flat kit for directed beats), figures from params.fig, one file per directed beat"),
    ("render", r"thumbnail", "thumbnail rules: ≤ 4 words, no digits, adds to the title, big at phone size"),
    ("number_check", r"neither a script input|which no maths computes", "a typed figure in the title or description: write {placeholders}"),
    ("number_check", r"has no value or series|no maths named", "an @reference to a key the maths doesn't have: the error lists the keys"),
    ("number_check", r"no word .* in this beat", "an event on a word the line doesn't say: use a word spelled exactly as in `say`"),
    ("number_check", r"opens like a line", "a line that opens like a recent script's: new words"),
    ("number_check", r"typed number", "a digit in shown text: use a placeholder"),
    ("number_check", r"four words", "thumbnail words: four at most"),
    ("number_check", r"hook gives no reason|curiosity", "a hook that gives the answer: open the question and promise the answer"),
    ("number_check", r"no one explains|speaker changes|one-liners|beats average", "nobody explains: one voice carries it in full sentences, the cast react"),
    ("number_check", r"tease|turn|payoff|promise|level|climbing|build", "the story spine: promise early, rising stakes, a turn, the payoff"),
    ("fact_review", r"most people|everyone|nobody|unsourced|statistic", "a 'most people' claim with no source: cut it or say 'many'"),
    ("fact_review", r"assum|average|certain|guarantee|as if", "an assumption said as a certainty: say 'if it grows 7% a year' and show the assumption"),
    ("fact_review", r"description|title|promise", "title or description promises what the video doesn't show, or a count that doesn't match its list"),
    ("fact_review", r"overstat|misleading|exaggerat", "overstated: the line claims more than the numbers show"),
    ("fact_review", r"rule|regulat|law|tax|FCA|RBI|IRS|SEC", "a rule or tax stated loosely: name the country and say it as the rule says"),
    ("qa_review", r"cut|edge|off the|cropped", "something cut at the edge: actors within spots 0.2–0.8 (Shorts), things inside the frame"),
    ("qa_review", r"counter|HUD", "the HUD counter: set it in the beat whose line says that figure, labelled for who is speaking"),
    ("qa_review", r"caption", "on the captions band (Shorts: 72% down in build/shot): keep labels and faces above it"),
    ("qa_review", r"overlap|cover|on top of|behind|touch", "two things on top of each other: space items ≥ 0.2 apart, actors beside things, not behind"),
    ("qa_review", r"small|tiny|unreadable|hard to read|contrast", "too small or low contrast: items size ≥ 0.12, labels on plain ground"),
    ("qa_review", r"empty|blank|nothing", "an empty stretch: the first thing appears at the beat's start"),
    ("qa_review", r"says|line says|while .* says|doesn't match|wrong prop", "the picture says something else than the line: the prop is the thing named"),
    ("qa_review", r"hook|first frame", "the hook: words and the main thing on screen at frame 0"),
]


# a passing summary line the number check prints inside a failed step: not a failure
# (and the render's fingerprint of what it drew, bookkeeping logged with every render step: on 15 Dec it was the
# "other render" kind at the top of every channel's list, 28 videos, though it never failed one)
PASS_LINE = re.compile(r"^(\d+ figures computed from inputs|fingerprint: )")


def _kind(agent: str, note: str) -> str:
    for a, pat, advice in KINDS:
        if a == agent and re.search(pat, note, re.IGNORECASE):
            return advice
    return f"other {agent.replace('_', ' ')}"


def recent(root: Path, days: int = 14, fmt: str | None = None, now: datetime | None = None) -> list[dict]:
    """[{agent, kind, count, videos, example}] for failed steps in the last `days`, most frequent first."""
    since = (now or datetime.now(timezone.utc)) - timedelta(days=days)
    groups: dict[tuple[str, str], dict] = defaultdict(lambda: {"count": 0, "videos": set(), "example": ""})
    for f in sorted((cpath(root, "videos")).glob("*/run.json")):
        vid = f.parent.name
        if fmt and (vid.startswith("L-") != (fmt == "long")):
            continue
        try:
            steps = json.loads(f.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        for s in steps:
            if s.get("status") != "failed" or s.get("agent") not in ("render", "number_check", "fact_review", "qa_review", "planner"):
                continue
            try:
                when = datetime.fromisoformat(str(s.get("startedAt")))
            except ValueError:
                continue
            if when < since:
                continue
            for n in s.get("notes") or []:
                n = str(n).strip()
                if not n or n.lower().startswith(("verify item checked", "confirmed ok", "minor")) or PASS_LINE.search(n):
                    continue
                g = groups[(s["agent"], _kind(s["agent"], n))]
                g["count"] += 1
                g["videos"].add(vid)
                g["example"] = n[:200]
    out = [{"agent": a, "kind": k, "count": g["count"], "videos": sorted(g["videos"]), "example": g["example"]} for (a, k), g in groups.items()]
    return sorted(out, key=lambda x: (-len(x["videos"]), -x["count"]))


def report(root: Path, days: int = 14, fmt: str | None = None, top: int = 15) -> str:
    rows = recent(root, days, fmt)
    if not rows:
        return f"No failed steps in the last {days} days."
    lines = [f"What failed in the last {days} days ({sum(r['count'] for r in rows)} notes), most widespread first. "
             "Avoid each while writing; the fix is after the arrow:"]
    for r in rows[:top]:
        lines.append(f"- [{r['agent']}] {len(r['videos'])} videos, {r['count']}× → {r['kind']}\n    e.g. {r['example']}")
    return "\n".join(lines)
