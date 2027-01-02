"""The story editor's reports on a Short (generator/prompts/story_editor.md; owner, 2026-12-16: good topics were getting
school-level scripts, a viewer called one "the dumbest way to show Russia split"). A fresh-context agent:

1. at plan time picks the strongest of three angles on the topic, written to channels/<slug>/videos/<id>/angles.json:

    {"options": [{"key": "A", "angle": "one sentence", "why_viewers_care": "...", "key_facts": ["..."]}, B, C],
     "picked": "A|B|C", "why": "..."}

2. after the writer and the number check, scores the script and rewrites it until the overall score is at least TARGET,
   at most MAX_ROUNDS rounds, written to channels/<slug>/videos/<id>/story.json:

    {"audience": "...", "wow": "the single most surprising true thing in the script",
     "scores": {"hook": n, "angle": n, "insight": n, "stakes": n, "surprise": n, "curiosity": n, "specific": n},   (1-10)
     "overall": the mean of the seven (code recomputes it),
     "beats": [{"beat": "<beat id>", "score": n, "why": "...", "fix": "... or empty"}],   (every beat once)
     "rounds": [{"round": 1, "overall": x, "changed": ["b2"]}, ...],   (1..MAX_ROUNDS; the last overall is `overall`)
     "first_lines": {"<beat id>": "the line before the first rewrite"}?, "lessons": ["..."]?}

`record <id> story_editor --passed` refuses an invalid report, one under TARGET with rounds left, and a "fail" verdict
(under FLOOR after MAX_ROUNDS: the video fails and its topic goes back to the feed); the fact review can't pass a new
Short before the story editor has (generator/run.py `record`); ship puts `manifest_entry` in the manifest. Long videos
are exempt for now.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from .channels import cpath
from .settings import ROOT

FILE = "story.json"
ANGLES = "angles.json"
TARGET = 8.0        # the overall score the story editor rewrites up to (owner, 2026-12-16)
FLOOR = 7.0         # at least this after MAX_ROUNDS ships with its score; under it the video fails
MAX_ROUNDS = 3
STORY_SINCE = "20261217"   # Shorts planned from this IST day on need the story editor (older ones are exempt)
SCORES = ("hook", "angle", "insight", "stakes", "surprise", "curiosity", "specific")   # hook added after calibration
KEYS = ("A", "B", "C")
TOLERANCE = 0.05

# ---- the first ten seconds (owner, 2026-12-21: "after 10 seconds of every video we have a steady retention, so
# something is wrong with the hook"). On The Why Atlas's 59 measured Shorts the viewers who didn't swipe stayed flat
# to 4 s, then about a third of them left between 4 and 10 s, at the second beat, whatever its length or the hook's
# (not replay loops: the fall doesn't track them). It split on what beat 2 did with the hook's question: beat 2s
# that started the promised action, made the hook's own thing bigger or sharpened the question kept 75% of the
# 4 s audience at 10 s; beat 2s that answered it, measured the picture, stepped to background, switched questions or
# began a list kept 68%, and were 35 of the 59 and all 9 of the worst. The story editor ran on the newest ones and
# still scored them 8. A channel turns this on with `firstTenSince` (a YYYYMMDD day) in its channel.json: its
# Shorts dated from then need `first_ten` in story.json, the question left open until a late beat, and beat 2
# scored at least BEAT2_TARGET before the report passes (generator/prompts/story_editor.md "The first ten seconds").
FIRST_TEN_MOVES = ("act", "bigger", "sharpen")
BEAT2_TARGET = 8
EARLIEST_ANSWER = 3   # 0-based beat index: the hook's question is never answered in beats 1-3 (about the first 12 s)
# The first second (the same day): 45% of the people the feed showed our Shorts to swiped away at once (stayed 55%).
# The two worst (35%) showed the answer on frame 0 (AMERICA already spelled, Chile already lying across the US); the
# next showed the odd thing late or small (the Great Wall's "?" at 3.3 s, Iceland's island a blot). `first_ten.frame0`
# says what frame 0 shows and `first_ten.oddity` the hook's words that name the odd thing, which start within its
# first ODDITY_BY words (lesson 2: no aside before the oddity). A channel may tighten it with `firstTenOddityBy` in
# its channel.json: Naksha Bharat uses 4 (Hindi puts the verb last, so its hooks kept the surprise for the end of the
# sentence, at 3-4 s; its best hook, "चिली भारत से लंबा है…", 70% stayed, says it in four words).
ODDITY_BY = 5

# ---- told as one story (owner, 2026-12-24: "script and voice is more one-liners. It doesn't feel like it is telling a
# story but one-liners put together"). Measured on that day's six Shorts: all scored 8.0-8.14, yet in four the middle
# lines could be shuffled without anyone noticing (a list of states, countries, parts), every beat was one closed
# sentence of nearly the same length (Kaise Chalta Hai: 11-14 words, ten times) and the voice stopped ~0.75 s after
# each. The seven scores judge lines one by one; none hears the script told aloud. Shorts dated from FLOW_SINCE need
# `flow` in story.json (the editor's read-aloud test), "flow": 1 in the script (renderer/timeline/build.py pauses by
# the sense) and lines that are really linked; a flow score under FLOW_TARGET keeps the editor rewriting while rounds
# are left, and never fails a video alone.
FLOW_SINCE = "20261225"
FLOW_TARGET = 8
FLOW_LINKS = 3       # beats that run on from the line before (one sentence over two beats) or open on a connective
FLOW_SPREAD = 6      # words between the shortest and the longest line: a script of equal lines is a drumbeat


def path(vid: str, root: Path = ROOT) -> Path:
    return cpath(root, "videos") / vid / FILE


def angles_path(vid: str, root: Path = ROOT) -> Path:
    return cpath(root, "videos") / vid / ANGLES


def _load(f: Path) -> dict | None:
    return json.loads(f.read_text(encoding="utf-8")) if f.is_file() else None


def load(vid: str, root: Path = ROOT) -> dict | None:
    """story.json, or None when there is none (raises on a file that is not JSON)."""
    return _load(path(vid, root))


def load_angles(vid: str, root: Path = ROOT) -> dict | None:
    return _load(angles_path(vid, root))


def _script_beats(vid: str, root: Path) -> list[str]:
    f = cpath(root, "videos") / vid / "script.json"
    script = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}
    return [str(b.get("id") or f"b{i + 1}") for i, b in enumerate(script.get("beats") or [])]


def _script_lines(vid: str, root: Path) -> dict[str, str]:
    """Each beat's spoken line by beat id."""
    f = cpath(root, "videos") / vid / "script.json"
    script = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}
    return {str(b.get("id") or f"b{i + 1}"): str(b.get("say") or "")
            for i, b in enumerate(script.get("beats") or []) if isinstance(b, dict)}


def _hook_line(vid: str, root: Path) -> str:
    lines = _script_lines(vid, root)
    return next(iter(lines.values()), "")


RECENT_PROMISES = 20   # a promise line may not repeat one of the channel's last this many Shorts (YouTube: repetitive)


def recent_promises(vid: str, root: Path = ROOT, n: int = RECENT_PROMISES) -> list[str]:
    """The `first_ten.promise.words` of the channel's latest `n` other Shorts (by id)."""
    d = cpath(root, "videos")
    out = []
    for f in sorted(d.glob("v-*/story.json"), reverse=True):
        if f.parent.name == vid:
            continue
        try:
            pr = ((json.loads(f.read_text(encoding="utf-8")).get("first_ten") or {}).get("promise") or {})
        except (OSError, ValueError, AttributeError):
            continue
        if isinstance(pr, dict) and _text(pr.get("words")):
            out.append(pr["words"])
        if len(out) >= n:
            break
    return out


def _score(v: object) -> bool:
    return not isinstance(v, bool) and isinstance(v, int) and 1 <= v <= 10


def _num(v: object) -> bool:
    return not isinstance(v, bool) and isinstance(v, (int, float))


def _text(v: object) -> bool:
    return isinstance(v, str) and bool(v.strip())


def mean(data: dict) -> float:
    """The mean of the seven scores (0 when any is missing or out of range)."""
    s = data.get("scores") if isinstance(data.get("scores"), dict) else {}
    vals = [s.get(k) for k in SCORES]
    return sum(vals) / len(vals) if all(_score(v) for v in vals) else 0.0


def overall(data: dict) -> float:
    return round(mean(data), 2)


def validate_angles(data: object) -> list[str]:
    """What is wrong with angles.json (empty: valid)."""
    if not isinstance(data, dict):
        return ["angles.json must be an object {options, picked, why}"]
    out = []
    opts = data.get("options")
    if not isinstance(opts, list) or len(opts) != len(KEYS):
        out.append(f"angles.json `options` must list exactly {len(KEYS)} angles, keys {'/'.join(KEYS)}")
        opts = opts if isinstance(opts, list) else []
    keys: list[str] = []
    seen_angles: set[str] = set()
    for i, o in enumerate(opts):
        if not isinstance(o, dict):
            out.append(f"options[{i}] must be an object {{key, angle, why_viewers_care, key_facts}}")
            continue
        key = o.get("key")
        name = key if isinstance(key, str) and key else f"options[{i}]"
        if key not in KEYS:
            out.append(f"{name}: `key` must be one of {', '.join(KEYS)}")
        elif key in keys:
            out.append(f"{name}: key listed twice")
        else:
            keys.append(key)
        if not _text(o.get("angle")):
            out.append(f"{name}: `angle` must say the angle in a sentence")
        else:
            norm = " ".join(o["angle"].lower().split())
            if norm in seen_angles:
                out.append(f"{name}: the same angle as another option (three distinct angles)")
            seen_angles.add(norm)
        if not _text(o.get("why_viewers_care")):
            out.append(f"{name}: `why_viewers_care` must say why the audience would care")
        facts = o.get("key_facts")
        if not isinstance(facts, list) or not facts or not all(_text(f) for f in facts):
            out.append(f"{name}: `key_facts` must be a non-empty list of strings")
    if data.get("picked") not in KEYS:
        out.append(f"angles.json `picked` must be one of {', '.join(KEYS)}")
    elif keys and data["picked"] not in keys:
        out.append(f"angles.json `picked` {data['picked']!r} is not one of the options")
    if not _text(data.get("why")):
        out.append("angles.json `why` must say why the picked angle is the strongest")
    return out


def validate(data: object, beats: list[str]) -> list[str]:
    """What is wrong with a story.json for a script with these beat ids (empty: valid)."""
    if not isinstance(data, dict):
        return ["story.json must be an object {audience, wow, scores, overall, beats, rounds}"]
    out = []
    for k in ("audience", "wow"):
        if not _text(data.get(k)):
            out.append(f"`{k}` must be a non-empty string")
    scores = data.get("scores")
    if not isinstance(scores, dict):
        out.append(f"`scores` must be an object with {', '.join(SCORES)} (whole numbers 1-10)")
    else:
        for k in SCORES:
            if not _score(scores.get(k)):
                out.append(f"scores.{k} must be a whole number from 1 to 10")
        if extra := [k for k in scores if k not in SCORES]:
            out.append(f"scores has unknown keys: {', '.join(map(str, extra))} (only {', '.join(SCORES)})")
    ov = data.get("overall")
    m = mean(data)
    if not _num(ov):
        out.append("`overall` must be the mean of the seven scores")
    elif m and abs(float(ov) - m) > TOLERANCE:
        out.append(f"`overall` {ov} is not the mean of the seven scores ({m:.2f})")
    rows = data.get("beats")
    if not isinstance(rows, list) or not rows:
        out.append("`beats` must be a list with one entry per beat of the script")
        rows = []
    seen: set[str] = set()
    for i, b in enumerate(rows):
        if not isinstance(b, dict):
            out.append(f"beats[{i}] must be an object {{beat, score, why, fix}}")
            continue
        bid = b.get("beat")
        name = bid if isinstance(bid, str) and bid else f"beats[{i}]"
        if not isinstance(bid, str) or not bid:
            out.append(f"{name}: `beat` must be the beat's id from script.json")
        elif bid in seen:
            out.append(f"{name}: listed twice")
        elif bid not in beats:
            out.append(f"{name}: not a beat of script.json ({', '.join(beats)})")
        else:
            seen.add(bid)
        if not _score(b.get("score")):
            out.append(f"{name}: `score` must be a whole number from 1 to 10")
        if not isinstance(b.get("why"), str):
            out.append(f"{name}: `why` must be a string")
        if not isinstance(b.get("fix"), str):
            out.append(f"{name}: `fix` must be a string (empty when the beat needs nothing)")
    if missing := [b for b in beats if b not in seen]:
        out.append(f"beats missing from story.json: {', '.join(missing)} (every beat of the script, scored)")
    rounds = data.get("rounds")
    if not isinstance(rounds, list) or not 1 <= len(rounds) <= MAX_ROUNDS:
        out.append(f"`rounds` must list 1 to {MAX_ROUNDS} rounds {{round, overall, changed}}")
    else:
        for i, r in enumerate(rounds):
            if not isinstance(r, dict):
                out.append(f"rounds[{i}] must be an object {{round, overall, changed}}")
                continue
            if r.get("round") != i + 1 or isinstance(r.get("round"), bool):
                out.append(f"rounds[{i}].round must be {i + 1}")
            if not _num(r.get("overall")) or not 1 <= float(r["overall"]) <= 10:
                out.append(f"rounds[{i}].overall must be the round's overall score (1-10)")
            ch = r.get("changed")
            if not isinstance(ch, list) or not all(isinstance(c, str) for c in ch):
                out.append(f"rounds[{i}].changed must be a list of beat ids (empty when nothing changed)")
            elif bad := [c for c in ch if c not in beats]:
                out.append(f"rounds[{i}].changed names beats not in script.json: {', '.join(bad)}")
        last = rounds[-1]
        if isinstance(last, dict) and _num(last.get("overall")) and _num(ov) and abs(float(last["overall"]) - float(ov)) > TOLERANCE:
            out.append(f"the last round's overall ({last['overall']}) must be `overall` ({ov})")
    fl = data.get("first_lines")
    if fl is not None:
        if not isinstance(fl, dict) or not all(isinstance(v, str) for v in fl.values()):
            out.append("`first_lines` must map beat ids to the line before the first rewrite")
        elif bad := [k for k in fl if k not in beats]:
            out.append(f"first_lines names beats not in script.json: {', '.join(bad)}")
    ls = data.get("lessons")
    if ls is not None and (not isinstance(ls, list) or not all(isinstance(x, str) for x in ls)):
        out.append("`lessons` must be a list of strings")
    return out


def first_ten_on(vid: str, root: Path = ROOT) -> bool:
    """Whether this Short needs the first-ten-seconds test: its channel's pack sets `firstTenSince` and the id's day
    (v-YYYYMMDD-NN) is on or after it. Long videos and undated ids are exempt."""
    from . import pack
    since = str(pack.load(root=root).get("firstTenSince") or "")
    m = re.match(r"v-(\d{8})-", vid)
    return bool(since) and bool(m) and m.group(1) >= since


def earliest_answer(beats: list[str], lo: int | None = None) -> int:
    """The first beat index (0-based) where the hook's question may be answered: not in the first EARLIEST_ANSWER
    beats, and not before the script's second half; a channel's `firstTenAnswerFrom` (see first_ten_opts) instead."""
    return lo if lo is not None else max(EARLIEST_ANSWER, len(beats) // 2)


# A hook that opens on a question word (How Tech Works, owner 2026-12-21: "Why/How does X…?" hooks kept 64% of viewers
# from 4 to 10 s against 75% for an impossible-fact statement, and drew about 60% of the views). A channel turns the
# check on with channel.json `firstTenNoQuestion`.
QUESTION_OPENERS = ("why", "how", "what", "where", "which", "who", "when")


def first_ten_opts(root: Path = ROOT) -> dict:
    """The channel's own first-ten-seconds settings (channel.json):
    `firstTenOddityBy` (int 1-ODDITY_BY: the odd thing starts before this word), `firstTenAnswerFrom` (int >= 1: the
    0-based beat that may first answer the hook, where the mechanism is the payoff; How Tech 1, beat 2) and
    `firstTenNoQuestion` (true: the hook may not open on a question word) and `firstTenHookNot` (words the hook may not
    use at all: Kaise Chalta Hai ["कैसे"], whose 'कैसे करता है?' hooks kept 57% from 4 to 10 s against 66%)."""
    from . import pack
    p = pack.load(root=root)
    a = p.get("firstTenAnswerFrom")
    banned = p.get("firstTenHookNot")
    return {"by": oddity_by(root),
            "answer_from": a if isinstance(a, int) and not isinstance(a, bool) and a >= 1 else None,
            "no_question": p.get("firstTenNoQuestion") is True,
            "hook_not": tuple(w.lower() for w in banned if isinstance(w, str) and w.strip()) if isinstance(banned, list) else ()}


_PUNCT = ".,!?;:\"'“”‘’()[]—–-…।॥"


def _words(text: str) -> list[str]:
    """The line's words, lower-cased, punctuation stripped (split on spaces: a regex \\w would cut Devanagari words
    apart at their vowel signs)."""
    return [w for w in (t.strip(_PUNCT) for t in text.lower().split()) if w]


def oddity_at(hook_line: str, oddity: str) -> int | None:
    """The 0-based word where `oddity`'s words start in the hook line (None when they are not in it)."""
    line, odd = _words(hook_line), _words(oddity)
    if not odd:
        return None
    return next((i for i in range(len(line) - len(odd) + 1) if line[i:i + len(odd)] == odd), None)


def oddity_by(root: Path = ROOT) -> int:
    """The word the hook's odd thing must start before: the channel's `firstTenOddityBy`, else ODDITY_BY."""
    from . import pack
    p = pack.load(root=root)
    if p.get("hookOpensOnFamily") is True:
        return FAMILY_HOOK_WORDS
    v = p.get("firstTenOddityBy")
    return v if isinstance(v, int) and not isinstance(v, bool) and 1 <= v <= ODDITY_BY else ODDITY_BY


# ---- structure and story (Built Like That, owner 2027-01-02, after its first Reel: 212 views, 68 reached 3 s, and 37% of
# those were gone by 10 s, most as a character was introduced; the beats that explained the bridge held flat). A channel
# turns it on with channel.json `structureMix` {since, min, max}: each beat in story.json says what it `carries`, the
# structure's share of the spoken words stays between min and max ("both" counts half), and `explain` names the beats that
# say what it is, why it is built so and what would happen without it. `hookOpensOnFamily` asks the hook's first sentence
# for the viewer or their family, so the odd thing may start later in it than ODDITY_BY.
CARRIES = ("structure", "both", "person")
EXPLAIN = ("what", "why", "without")
EXPLAIN_BY = 4            # 0-based: the explanation starts by beat 5 (about 12-16 s)
FAMILY_HOOK_WORDS = 22
FAMILY = re.compile(r"\b(you|your|yours|you've|you're|somebody's|someone's|somebody|famil(?:y|ies)|dads?|moms?|(?:grand)?(?:father|mother|parent)s?|"
                    r"grandpa|grandma|kids?|uncle|aunt)\b", re.I)


def mix_opts(vid: str, root: Path = ROOT) -> dict | None:
    """The channel's `structureMix` when this Short is dated on or after its `since` (else None)."""
    from . import pack
    mx = pack.load(root=root).get("structureMix")
    m = re.match(r"v-(\d{8})-", vid)
    return mx if isinstance(mx, dict) and m and m.group(1) >= str(mx.get("since") or "99999999") else None


def structure_share(data: dict, lines: dict[str, str]) -> float:
    """The structure's share of the spoken words, 0-1; a beat that carries both counts half."""
    carries = {b.get("beat"): b.get("carries") for b in data.get("beats") or [] if isinstance(b, dict)}
    n = {k: len(_words(v)) for k, v in lines.items()}
    got = sum(w * {"structure": 1.0, "both": 0.5}.get(carries.get(k), 0.0) for k, w in n.items())
    return got / (sum(n.values()) or 1)


def validate_mix(data: dict, beats: list[str], lines: dict[str, str], opts: dict) -> list[str]:
    """What is wrong with the balance of structure and story (empty: fine)."""
    where = "the channel's recipe \"The mix\""
    rows = {b.get("beat"): b for b in data.get("beats") or [] if isinstance(b, dict)}
    kinds = [rows.get(b, {}).get("carries") for b in beats]
    if bad := [b for b, k in zip(beats, kinds) if k not in CARRIES]:
        return [f"story.json beats need `carries` ({', '.join(CARRIES)}): what the line is about; missing on {', '.join(bad)} ({where})"]
    out = []
    if early := [b for b, k in zip(beats[:2], kinds) if k == "person"]:
        out.append(f"beat {early[0]!r} is only about a person: the first two beats carry the structure, and nobody is introduced ({where})")
    if run := [b for b, k, nx in zip(beats, kinds, kinds[1:]) if k == nx == "person"]:
        out.append(f"two beats running from {run[0]!r} are only about a person: bring the structure back into one ({where})")
    share, lo, hi = structure_share(data, lines), float(opts.get("min", 0)), float(opts.get("max", 1))
    if not lo <= share <= hi:
        out.append(f"the structure carries {share:.0%} of the words, outside {lo:.0%}-{hi:.0%}: "
                   + ("explain more, react less" if share < lo else "let a person live more of it") + f" ({where})")
    ex = data.get("explain")
    if not isinstance(ex, dict) or any(ex.get(k) not in beats for k in EXPLAIN):
        out.append(f"story.json needs `explain` {{what, why, without}}, each the id of the beat that says it ({where})")
    elif min(beats.index(ex[k]) for k in EXPLAIN) > EXPLAIN_BY:
        out.append(f"the explanation starts at beat {min(beats.index(ex[k]) for k in EXPLAIN) + 1}: start it by beat {EXPLAIN_BY + 1} ({where})")
    return out


def validate_family_hook(hook_line: str | None) -> list[str]:
    """A `hookOpensOnFamily` channel's hook: the viewer or their family in its first sentence, and short."""
    line = (hook_line or "").strip()
    first = re.split(r"(?<=[.!?])\s+", line)[0]
    out = []
    if line and not FAMILY.search(first.replace("’", "'")):
        out.append(f"the hook's first sentence has nobody the viewer knows in it (got {first!r}): open on \"you\" or the viewer's "
                   f"family at this structure, never \"some people\" (the channel's recipe \"The hook\")")
    if len(_words(line)) > FAMILY_HOOK_WORDS:
        out.append(f"the hook is {len(_words(line))} words: at most {FAMILY_HOOK_WORDS}")
    return out


FLASH_FROM = 2       # 0-based: frame 0's flash-forward comes from beat 3 or later


def validate_first_ten(data: dict, beats: list[str], hook_line: str | None = None, by: int = ODDITY_BY,
                       answer_from: int | None = None, no_question: bool = False, hook_not: tuple = (),
                       lines: dict[str, str] | None = None, recent: list[str] | None = None) -> list[str]:
    """What is wrong with story.json's `first_ten` for a script with these beat ids (empty: valid).

        "first_ten": {"frame0": "what frame 0 shows: the odd thing, biggest on screen, its answer not shown",
                      "oddity": "the hook's own words that name the odd thing",
                      "question": "the one question the hook leaves open, as the viewer would ask it",
                      "answered_at": "<beat id where it is answered>",
                      "beat2": {"beat": "<beat 2's id>", "move": "act|bigger|sharpen", "why": "..."},
                      "at_6s": "what a stranger is waiting for six seconds in",
                      "flash_from": "<beat id (3rd or later) whose strangest picture frame 0 shows, never the answer>",
                      "promise": {"beat": "<beat 2's or 3's id>", "words": "its own words promising the best part"},
                      "on_screen": "what stays visibly unfinished on screen through 6 s"}

    The last three since 2026-12-21 (owner): a flash-forward on frame 0, a promise at the 5-6 s cliff (true, worded
    fresh: never one of `recent`), and a visible unfinished thing for viewers watching muted.
    """
    ft = data.get("first_ten")
    where = "generator/prompts/story_editor.md \"The first ten seconds\""
    if not isinstance(ft, dict):
        return [f"`first_ten` is missing: this channel's Shorts need the first-ten-seconds test ({where})"]
    out = []
    if no_question and hook_line and (w := _words(hook_line)) and w[0] in QUESTION_OPENERS:
        out.append(f"the hook opens on {w[0]!r}, a question: on this channel a question hook promises a lecture and loses "
                   f"viewers at 5 s; state the impossible fact instead (\"This Ducati engine has no valve springs.\"; "
                   f"recipe \"The first ten seconds\")")
    if hook_line and hook_not and (bad := [w for w in _words(hook_line) if w in hook_not]):
        out.append(f"the hook uses {bad[0]!r}: on this channel those hooks lose viewers at 5 s; open on a paradox or "
                   f"state the impossible-looking thing (recipe \"The first ten seconds\")")
    if not _text(ft.get("frame0")):
        out.append("first_ten.frame0 must say what frame 0 shows: the odd thing, the biggest thing on screen, its answer "
                   f"not yet shown ({where})")
    odd = ft.get("oddity")
    if not _text(odd):
        out.append("first_ten.oddity must quote the hook's words that name the odd thing")
    elif hook_line is not None:
        at = oddity_at(hook_line, odd)
        if at is None:
            out.append(f"first_ten.oddity {odd!r} is not in the hook's line {hook_line!r}: quote its own words")
        elif at >= by:
            out.append(f"the hook names its odd thing ({odd!r}) at word {at + 1}: say it within the first {by} "
                       f"words, with no aside before it ({where})")
    if not _text(ft.get("question")):
        out.append("first_ten.question must say the one question the hook leaves open")
    if not _text(ft.get("at_6s")):
        out.append("first_ten.at_6s must say what a stranger is still waiting for six seconds in")
    ans = ft.get("answered_at")
    if not isinstance(ans, str) or ans not in beats:
        out.append(f"first_ten.answered_at must be the id of the beat that answers the hook's question ({', '.join(beats)})")
    elif (i := beats.index(ans)) < (lo := earliest_answer(beats, answer_from)):
        out.append(f"first_ten.answered_at: the hook's question is answered at beat {i + 1} ({ans}); keep it open until "
                   f"beat {lo + 1} or later: a question answered in the first seconds lets the viewer swipe ({where})")
    b2 = ft.get("beat2")
    if not isinstance(b2, dict):
        out.append("first_ten.beat2 must be an object {beat, move, why}")
    else:
        if len(beats) > 1 and b2.get("beat") != beats[1]:
            out.append(f"first_ten.beat2.beat must be the script's second beat, {beats[1]!r}")
        if b2.get("move") not in FIRST_TEN_MOVES:
            out.append(f"first_ten.beat2.move must be one of {', '.join(FIRST_TEN_MOVES)}: what beat 2 does with the "
                       f"hook's question; if it does none of them, rewrite beat 2 ({where})")
        if not _text(b2.get("why")):
            out.append("first_ten.beat2.why must say how beat 2 moves the hook's question")
    fl = ft.get("flash_from")
    if not isinstance(fl, str) or fl not in beats:
        out.append(f"first_ten.flash_from must be the id of the later beat whose strangest picture frame 0 shows for "
                   f"about a second, a flash-forward that never gives the answer away ({where})")
    elif beats.index(fl) < FLASH_FROM:
        out.append(f"first_ten.flash_from {fl!r} is beat {beats.index(fl) + 1}: flash forward to beat {FLASH_FROM + 1} "
                   f"or later, the story's strangest moment")
    pr = ft.get("promise")
    near = beats[1:3]
    if not isinstance(pr, dict) or pr.get("beat") not in near or not _text(pr.get("words")):
        out.append(f"first_ten.promise must be {{beat, words}}: a short true line in beat 2 or 3 ({', '.join(near)}) "
                   f"that the best part is still to come, quoted ({where})")
    else:
        said = lines.get(pr["beat"]) if lines is not None else None
        w = _words(pr["words"])
        if said is not None and not any(_words(said)[i:i + len(w)] == w for i in range(len(_words(said)) - len(w) + 1)):
            out.append(f"first_ten.promise {pr['words']!r} is not in beat {pr['beat']!r}'s line {said!r}: quote its words")
        if recent and any(_words(x) == w for x in recent):
            out.append(f"first_ten.promise {pr['words']!r} repeats a recent Short's promise: word it fresh")
    if not _text(ft.get("on_screen")):
        out.append("first_ten.on_screen must say what stays visibly unfinished on screen through 6 s (a gauge filling, "
                   "a gap not closed, a part hidden under a '?')")
    return out


def flow_on(vid: str) -> bool:
    m = re.match(r"v-(\d{8})-", vid)
    return bool(m) and m.group(1) >= FLOW_SINCE


def flow_links(says: list[str]) -> int:
    """How many lines follow from the one before: that one stops mid-sentence, or this one opens on a connective."""
    from renderer.timeline.build import carries_on, runs_on
    return sum(1 for a, b in zip(says, says[1:]) if a and b and (runs_on(a) or carries_on(b)))


def validate_flow(data: dict, script: dict) -> list[str]:
    """What is wrong with a report's `flow` and the script's own flow (empty: fine)."""
    out = []
    fl = data.get("flow")
    if not isinstance(fl, dict):
        return ["story.json needs `flow` {score, thread, shuffle} (generator/prompts/story_editor.md \"Told as one story\")"]
    if not _score(fl.get("score")):
        out.append("flow.score must be a whole number from 1 to 10")
    if not _text(fl.get("thread")):
        out.append("flow.thread must name the one thing the viewer follows from the first line to the last")
    if not _text(fl.get("shuffle")):
        out.append("flow.shuffle must say what breaks when two middle lines swap places (nothing breaks: it is a list)")
    if not script.get("flow"):
        out.append('script.json needs "flow": 1, so the voice pauses by the sense instead of after every line')
    says = [str(b.get("say") or "") for b in script.get("beats") or [] if isinstance(b, dict) and b.get("say")]
    if len(says) >= 5:
        if (n := flow_links(says)) < FLOW_LINKS:
            out.append(f"only {n} of {len(says)} lines follow from the line before (at least {FLOW_LINKS}): let a sentence "
                       f"run over two beats (no full stop at the end of the first) or open the next line on so, but, "
                       f"then, तो, पर, फिर…")
        counts = [len(x.split()) for x in says]
        if max(counts) - min(counts) < FLOW_SPREAD:
            out.append(f"every line is {min(counts)}-{max(counts)} words: vary the rhythm (a line of three or four words "
                       f"next to a long one; at least {FLOW_SPREAD} words between the shortest and the longest)")
    return out


def flow_weak(data: dict) -> bool:
    """A report with `flow` scored under FLOW_TARGET."""
    fl = data.get("flow")
    return isinstance(fl, dict) and _score(fl.get("score")) and fl["score"] < FLOW_TARGET


def beat2_score(data: dict) -> int | None:
    """Beat 2's score in a report with `first_ten` (None without one)."""
    ft = data.get("first_ten")
    bid = ft.get("beat2", {}).get("beat") if isinstance(ft, dict) and isinstance(ft.get("beat2"), dict) else None
    if not bid:
        return None
    row = next((b for b in data.get("beats") or [] if isinstance(b, dict) and b.get("beat") == bid), None)
    return row.get("score") if row and _score(row.get("score")) else 0


def beat2_weak(data: dict) -> bool:
    """A report with `first_ten` whose beat 2 scores under BEAT2_TARGET."""
    s = beat2_score(data)
    return s is not None and s < BEAT2_TARGET


def rounds_done(data: dict) -> int:
    r = data.get("rounds")
    return len(r) if isinstance(r, list) else 0


def must_continue(data: dict) -> bool:
    """Under TARGET (or, with `first_ten`, beat 2 under BEAT2_TARGET) with rounds left: the story editor rewrites again."""
    return (overall(data) < TARGET or beat2_weak(data) or flow_weak(data)) and rounds_done(data) < MAX_ROUNDS


def verdict(data: dict) -> str:
    """"pass" (at least TARGET, and with `first_ten` beat 2 at least BEAT2_TARGET), "continue" (short of that with
    rounds left), "ship" (at least FLOOR after MAX_ROUNDS) or "fail" (under FLOOR after MAX_ROUNDS: the video fails
    and its topic goes back to the feed). A weak beat 2 or a weak flow score alone never fails a video."""
    o = overall(data)
    if o >= TARGET and not beat2_weak(data) and not flow_weak(data):
        return "pass"
    if rounds_done(data) < MAX_ROUNDS:
        return "continue"
    return "ship" if o >= FLOOR else "fail"


def problems(vid: str, root: Path = ROOT) -> list[str]:
    """What is wrong with videos/<id>/story.json and angles.json (empty: both valid)."""
    out = []
    try:
        data = load(vid, root)
    except (OSError, ValueError) as e:
        out.append(f"story.json is not valid JSON: {e}")
    else:
        if data is None:
            out.append(f"no story.json for {vid}: the story editor writes it (generator/prompts/story_editor.md)")
        else:
            beats = _script_beats(vid, root)
            out += validate(data, beats)
            if first_ten_on(vid, root):
                o = first_ten_opts(root)
                out += validate_first_ten(data, beats, _hook_line(vid, root), o["by"], o["answer_from"], o["no_question"],
                                          o["hook_not"], _script_lines(vid, root), recent_promises(vid, root))
            if mx := mix_opts(vid, root):
                from . import pack
                out += validate_mix(data, beats, _script_lines(vid, root), mx)
                if pack.load(root=root).get("hookOpensOnFamily") is True:
                    out += validate_family_hook(_hook_line(vid, root))
            if flow_on(vid):
                f = cpath(root, "videos") / vid / "script.json"
                out += validate_flow(data, json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {})
    try:
        ang = load_angles(vid, root)
    except (OSError, ValueError) as e:
        out.append(f"angles.json is not valid JSON: {e}")
    else:
        if ang is None:
            out.append(f"no angles.json for {vid}: the story editor picks the angle at plan time "
                       f"(generator/prompts/story_editor.md)")
        else:
            out += validate_angles(ang)
    return out


def manifest_entry(data: dict, angles: dict | None = None) -> dict:
    """{score, scores, rounds, verdict, wow, angle?} of a valid report: what the dashboard shows."""
    entry = {"score": round(mean(data), 1), "scores": {k: int(data["scores"][k]) for k in SCORES},
             "rounds": rounds_done(data), "verdict": verdict(data), "wow": str(data.get("wow") or "")}
    if angles and (pick := next((o for o in angles.get("options") or []
                                 if isinstance(o, dict) and o.get("key") == angles.get("picked")), None)):
        entry["angle"] = str(pick.get("angle") or "")
    return entry
