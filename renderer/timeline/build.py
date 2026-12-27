"""Build a Remotion timeline from a story script: the hand-off between Python and the renderer.

Python owns every number, every moment and every sound; Remotion only draws. So this module:

1. computes the maths (renderer/models/maths.py) and fills every `{placeholder}` in the script's
   text, rejecting any typed digit or currency sign — the only way a number reaches the screen;
2. speaks each beat's line with timings (Kokoro), so a beat lasts as long as its words and the
   picture can react to a word ("the number lands as she says it");
3. lays the music bed, the sound effects on each beat's events, and the voices, ducking the music
   under speech, into one WAV;
4. writes timeline.json: beats in frames with their resolved scene params, events, camera,
   transition, and every word and phoneme time for captions and lip-sync.

`voice="estimate"` skips Kokoro (CI, quick previews): timing comes from the word count and the
audio has no voice. Never used for a video that ships.
"""
from __future__ import annotations

import json
import math
import random
import re
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np

from renderer.engine import voice as tts
from renderer.engine.audio import (SR, Mixer, integrated_lufs, sfx_beep, sfx_boom, sfx_clink, sfx_ding, sfx_fail, sfx_kaching,
                                   sfx_chime, sfx_glass, sfx_paper, sfx_pin, sfx_pop, sfx_riser, sfx_scribble, sfx_swell,
                                   sfx_thud, sfx_tick, sfx_whoosh, sfx_groan, sfx_creak, sfx_rivet, sfx_squelch,
                                   sfx_clatter, sfx_rush, sfx_subboom)
from renderer.engine.music import gain_curve, make_bed, make_motif
from renderer.engine.formatting import LEGACY_CURRENCY, Money, fact_value, money_for, month_year
from renderer.engine import sfx_sets
from renderer.engine.style import resolve_style
from renderer.models import maths
from renderer.physics.sim import clock as physics_clock
from renderer.timeline.tables import as_results as table_results, tables as table_data

FPS = 30
SIZES = {"long": (1920, 1080), "short": (1080, 1920)}
LEAD, TAIL = 0.35, 0.5            # silence before and after a beat's line
GAP_NO_VOICE = 2.4                # a beat with nothing said (a chapter card) lasts this long
# "a new picture every 3-5 s" (Shorts): a beat longer than LONG_BEAT seconds should have a named
# event at least every MAX_EVENT_GAP seconds. A warning for the writer for now, not a failure
LONG_BEAT, MAX_EVENT_GAP = 5.0, 3.0
VOICE_DUCK = 0.72                 # music drops this much under speech (0.6 until 2026-10-21)
# the voice leads the mix (owner, 2026-10-21: "the sound of the speaker is less and the effects are
# more"): sound effects go through a bus at half level, and drop further when they land on speech
SFX_BUS = 0.5
SFX_UNDER_VOICE = 0.6
VOICE_RMS = 0.2                   # every line levelled to the same loudness, peaks kept under 0.95
OWN_MOTIF_SINCE = 20261122          # each Short's own tune (channel #1) from the videos of this day
MOTIF_LEVEL = 0.8                  # the tune in a pause, against the bed's level
# The opening (owner, 2026-12-21): a Short's first word starts about 0.45 s in, on purpose (LEAD and FIRST_LINE_LEAD: a
# voice started at once rushes its first word), so that half-second, half the time a viewer takes to decide whether to
# swipe, was the quiet bed alone (~20 dB under the voice). From this day a Short opens on a sound: one hit from the
# channel's own effects at frame 0 (unless the script already has one in the first OPEN_HIT_WINDOW s) and the bed
# OPEN_BED_LIFT times louder until the first word, back to its level as the voice starts. The voice is unchanged.
OPEN_HIT_SINCE = 20261222
OPEN_HIT_WINDOW = 0.3
OPEN_HIT_GAIN = 0.6
OPEN_HIT_KINDS = ("whoosh", "paper", "swell", "rush", "thud", "pin", "pop")
OPEN_BED_LIFT = 2.0
QUIET_BED, QUIET_LEVEL, QUIET_DUCK = "quiet-bed", 0.32, 0.92   # the experiment's bed level and duck
DISCLAIMER = "Illustrative only. Not financial advice."
TYPED_NUMBER = re.compile(r"[0-9₹$£€]")   # a digit or any currency sign
PLACEHOLDER = re.compile(r"\{[a-z][a-z0-9_]*\}")   # names may hold digits ({card_paid_year1}); text may not
from renderer.voices import CAST_VOICES, NARRATOR_VOICES  # noqa: E402  (re-exported for generator.run)
from generator import pack as channel_pack
SPEEDS = {"long": 1.0, "short": 1.0}
# Pace: the whole video plays this much faster than its story clock, voice, pauses, animations and
# transitions together, like watching at that playback speed. The owner watched the first long
# sample at 1.5x and called it right (2026-10-17). Scripts are written on the story clock: LEAD,
# TAIL, GAP_NO_VOICE, min_sec and {"sec"/"end"} events are story seconds, divided by the tempo here;
# the voice is spoken at speed x tempo; Remotion runs each scene's animations on the story clock.
# Shorts 1.4 from 2026-10-21 to 2026-10-30, when the owner found them too fast to follow ("I need to
# watch 2 times to understand", ~205 words a minute; explainers speak 130-160): 1.1 is ~160
# 1.1 on 2026-10-30, then 1.2 the same day (owner: "a little faster, just a little"): ~175 a minute
# Long 1.5 from 2026-10-17 to 2026-11-04, when the owner found L-20261104-01 too fast ("Speed is very
# fast, can't hear things clearly", ~215 a minute): 1.25, ~180 a minute, close to the Shorts' pace
TEMPOS = {"long": 1.25, "short": 1.2}
# Experiment october-voice-pace (2026-11-11, research shorts-voice-back-to-october-pace): on the "on" arm a
# Short's voice is spoken at 1.4 in total (speed x tempo), the pace of every October Short with 700+ views
# (203-240 words a minute), while the picture keeps the 1.2 tempo; the writer adds words to fill the time.
OCTOBER_PACE = "october-voice-pace"
OCTOBER_VOICE = 1.4
# The first spoken line of a Short (owner, 2026-12-01: "the first line in all channels' Shorts is spoken very fast").
# A hook is a short question and Kokoro rushes short lines: measured on 28-29 Nov it was often the fastest line
# of the video (4.7-4.9 words a second against ~4 for the rest at 1.4-1.5). It is spoken this much slower,
# with a little more silence before it, so a stranger catches the subject in the first second.
FIRST_LINE_SLOW = 0.82
FIRST_LINE_FLOOR = 0.9   # never below this: the 1.0-speed channels (tech, disaster) already speak ~2.6 words a second
FIRST_LINE_LEAD = 0.15   # story seconds added before the first line


def line_speed(speed: float, fmt: str, first: bool) -> float:
    """The speed one beat's line is spoken at: the video's speed, slower for a Short's first spoken line."""
    if not (first and fmt == "short"):
        return speed
    return min(speed, max(speed*FIRST_LINE_SLOW, FIRST_LINE_FLOOR))


def beat_pad(fmt: str) -> tuple[float, float]:
    """The silence before and after each beat's line (story seconds): LEAD and TAIL, or the channel's own
    (channel.json `beatPad`: {"short": [lead, tail]}). The dive channel's approved sample ran its narration on with
    almost no pause between layers (70 words in 22 s); 0.85 s a beat made its first Short 28 s (2026-11-21)."""
    own = (channel_pack.load().get("beatPad") or {}).get(fmt)
    if isinstance(own, (list, tuple)) and len(own) == 2 and all(isinstance(x, (int, float)) and 0 <= x <= 1 for x in own):
        return float(own[0]), float(own[1])
    return LEAD, TAIL


# Told as one story, not one-liners (owner, 2026-12-24: "it doesn't feel like it is telling a story but one-liners put
# together"). Measured on that day's six Shorts: every line was its own take, ending on a full stop, with the same
# ~0.75 s of silence after it, eight to ten times a video. A Short whose script sets "flow": 1 pauses by the sense:
#  - a beat whose line does not end a sentence (no . ? ! । at its end) runs on into the next beat: the two are spoken
#    as one take (one breath, the voice doesn't drop) and the picture cuts inside it, on the word;
#  - a line that starts on a connective (so, but, then, तो, पर, फिर…) follows the last after a short breath;
#  - only a real turn keeps the full pause.
# Without "flow" a script is timed exactly as before, so published videos re-render as they were.
FLOW_LEAD, FLOW_TAIL = 0.12, 0.16      # story seconds around a line that carries on the thought (~0.23 s heard)
FLOW_TAKE = 3                          # beats one take may cover
_STOPS_END = re.compile(r"[.?!।॥…][\"'”’)\]]*$")
FLOW_WORDS = frozenset((
    "so", "but", "and", "then", "because", "yet", "which", "until", "that's", "thats", "instead", "still", "or",
    "तो", "पर", "और", "फिर", "क्योंकि", "इसलिए", "लेकिन", "यानी", "मगर", "तभी", "इसीलिए", "तब", "वरना", "जबकि", "या"))


def flow_on(script: dict, fmt: str) -> bool:
    return fmt == "short" and bool(script.get("flow"))


def runs_on(say: str) -> bool:
    """A line that stops mid-sentence: its sentence ends in the next beat."""
    return bool(say.strip()) and not _STOPS_END.search(say.strip())


def carries_on(say: str) -> bool:
    """A line that opens on a connective: it follows from the line before."""
    w = say.split()
    return bool(w) and bare_word(w[0]) in FLOW_WORDS


def split_take(take: "tts.Timed", texts: list[str]) -> "list[tts.Timed] | None":
    """One take cut into its beats' lines, between the last word of one and the first of the next. None when the
    take's words don't match the lines' (then each line is spoken on its own)."""
    counts = [len(t.split()) for t in texts]
    words = take.words
    if len(words) != sum(counts) or not all(counts):
        return None
    cuts, k = [0.0], 0
    for c in counts[:-1]:
        k += c
        cuts.append(min(take.seconds, max(cuts[-1], (words[k - 1][2] + words[k][1])/2)))
    cuts.append(take.seconds)
    out, k = [], 0
    for text, c, a, b in zip(texts, counts, cuts, cuts[1:]):
        ws = [(w, max(0.0, s - a), max(0.0, e - a)) for w, s, e in words[k:k + c]]
        k += c
        ph = [(p, max(0.0, s - a), max(0.0, e - a)) for p, s, e in take.phonemes if a <= (s + e)/2 < b]
        out.append(tts.Timed(text, take.voice, take.speed, take.samples[int(round(a*SR)):int(round(b*SR))], ph, ws))
    return out


def beat_seconds(row: dict, min_sec: float, tempo: float) -> float:
    """How long a beat lasts: its line with its silences, or its `min_sec` when that is longer (never for a beat whose
    sentence runs on into the next: its take can't wait)."""
    if row["line"] is None:
        return max(min_sec/tempo, GAP_NO_VOICE/tempo)
    own = row["lead"]/tempo + row["line"].seconds + row["tail"]/tempo
    return own if row.get("runs") else max(min_sec/tempo, own)


def voiced(script: dict, spoken: list[str], fmt: str, speak) -> list[dict]:
    """Every beat's line with its silences: [{line, take, first, lead, tail, joined}], story seconds for lead and tail.
    `speak(text, speaker, first)` speaks one take. `take` is the audio to place at the beat's first word: the line
    itself, or for a sentence running over several beats the whole take on its first beat and None on the rest
    (`joined`: this beat's line follows the one before inside the same take, with no silence added)."""
    pad = beat_pad(fmt)
    raws = script["beats"]
    rows, first_said = [], True
    for raw, text in zip(raws, spoken):
        first = first_said and bool(text) and fmt == "short"
        first_said = first_said and not text
        rows.append({"spoken": text, "first": first, "lead": pad[0] + (FIRST_LINE_LEAD if first else 0), "tail": pad[1],
                     "line": None, "take": None, "joined": False, "speaker": raw.get("speaker", "narrator")})
    flow = flow_on(script, fmt)
    i = 0
    while i < len(rows):
        if not rows[i]["spoken"]:
            i += 1
            continue
        j = i
        while flow and j + 1 < len(rows) and j - i + 1 < FLOW_TAKE and rows[j + 1]["spoken"] \
                and rows[j + 1]["speaker"] == rows[i]["speaker"] and runs_on(raws[j].get("say") or ""):
            j += 1
        texts = [rows[k]["spoken"] for k in range(i, j + 1)]
        parts = None
        if j > i:
            take = speak(" ".join(texts), rows[i]["speaker"], rows[i]["first"])
            parts = split_take(take, texts)
        if parts:
            for n, k in enumerate(range(i, j + 1)):
                rows[k]["line"], rows[k]["take"], rows[k]["joined"] = parts[n], take if n == 0 else None, n > 0
                if n:
                    rows[k]["lead"] = 0.0
                if k < j:
                    rows[k]["tail"], rows[k]["runs"] = 0.0, True
        else:
            for k in range(i, j + 1):
                rows[k]["line"] = rows[k]["take"] = speak(rows[k]["spoken"], rows[k]["speaker"], rows[k]["first"])
                if k > i:      # a take that could not be cut: the lines still follow each other closely
                    rows[k - 1]["tail"], rows[k]["lead"] = FLOW_TAIL, FLOW_LEAD
        i = j + 1
    if flow:
        for a, b in zip(rows, rows[1:]):
            if a["spoken"] and b["spoken"] and not b["joined"] and a["speaker"] == b["speaker"] \
                    and (carries_on(b["spoken"]) or runs_on(a["spoken"])):
                a["tail"], b["lead"] = FLOW_TAIL, FLOW_LEAD + (FIRST_LINE_LEAD if b["first"] else 0)
    return rows


def voice_speed(script: dict, fmt: str, tempo: float) -> float:
    """The voice's speed: the script's speed at the video's tempo. Every Short speaks at the October pace since
    2026-11-12 (the experiment was adopted into the weekly loop's first champion recipe)."""
    own = channel_pack.voice_speed(fmt) if "speed" not in script else None
    if own:   # the channel's own pace (channel.json voiceSpeed), never channel #1's
        return own
    if "speed" not in script and fmt == "short":
        return OCTOBER_VOICE
    return float(script.get("speed", SPEEDS[fmt]))*tempo


@dataclass
class Beat:
    id: str
    scene: str
    say: str = ""                  # with {placeholders}; spoken by `speaker`
    speaker: str = "narrator"
    params: dict = field(default_factory=dict)
    events: dict = field(default_factory=dict)       # name -> {"word": int|str} | {"sec": float}
    camera: str = "drift"
    transition: str = "cut"
    sfx: list = field(default_factory=list)          # [{"kind", "at": event name, "gain"?}]
    min_sec: float = 0.0
    chapter: str | None = None
    # its part in the story (generator/story.py): hook | promise | level | turn | payoff | loop
    role: str | None = None


def _fill(text: str, figures: dict[str, str], where: str) -> str:
    if TYPED_NUMBER.search(PLACEHOLDER.sub("", text)):
        raise ValueError(f"{where} contains a typed number; use a placeholder: {text!r}")
    try:
        return text.format_map(figures)
    except (KeyError, ValueError, IndexError) as e:
        raise ValueError(f"{where} has a bad placeholder ({e}); allowed: {', '.join(sorted(figures))}") from e


# keys whose values name things (an event, an item, a prop, a component) and are never shown: an id
# like "y1" or "c6-worth" is not a typed number (2026-10-29: six scripts failed on one)
ID_KEYS = frozenset({"at", "id", "target", "on", "stamp", "component", "size", "prop", "into", "strike", "lineAt", "who", "kind", "set", "layout",
                     "bg", "color", "tint", "traveller", "pose", "expression", "spot", "where", "from", "to", "tone", "world", "open_at", "stage"})
_IDENT = re.compile(r"^[A-Za-z_][\w-]*$")
# a doc beat (remotion/src/doc, 2026-11-19): its moments are event names, never shown
ID_KEYS = ID_KEYS | {"out", "pushAt", "markAt", "underAt", "quoteAt", "drawAt", "countAt", "fillAt", "flipAt", "tagAt", "tapeAt", "sinkAt", "leftAt", "rightAt", "winAt", "landAt", "titleAt"}
# ...and three kinds of string that hold digits but are not figures: a file the media fetcher staged under
# remotion/public (its name is the stock site's id), a date (shown as "Apr 2, 2001"; the fact review checks
# it) and an SEC form's name ("Form 10-K")
MEDIA_KEYS = frozenset({"src", "icons", "cut"})
MEDIA_PATH = re.compile(r"^(?:media|real|doc-demo)/(?!.*\.\.)[\w./-]+\.(?:mp4|webm|mov|jpe?g|png|webp)$")
DATE_KEYS = frozenset({"date"})
ISO_DATE = re.compile(r"^\d{4}(?:-\d{2}(?:-\d{2})?)?$")
FORM_KEYS = frozenset({"form"})
FORM_NAME = re.compile(r"^(?:Form )?(?:10-K|10-Q|8-K|S-1|S-4|20-F|40-F|6-K|DEF 14A|13F|SC 13D|SC 13G|Form 4|424B\d)(?:/A)?$")


# a layer's colours (first for the retired dive kit, 2026-11-21): a hex or named colour on the landmark, a tunnel or its
# trains is paint, not a figure; and a transit line's badge ("4", "7", "S") is the line's name, never a figure
COLOUR_KEYS = frozenset({"color", "wall", "trim", "glass", "vehicle", "stripe", "light", "trains"})
COLOUR = re.compile(r"^(?:#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?|[a-z]+)$")
ROUTE = re.compile(r"^[A-Z0-9]{1,3}$")


# a directed beat's prose for the director (2026-12-07): `place` and a moment's `what` describe the shot in words and are
# never drawn (no kit or beat code reads them as text), so a model name in them ("the Aloha Boeing 737", "Chapter 11")
# is not a figure on screen ("a digit in shown text" hit 57 videos on three channels in two weeks, many of them on
# this prose). A figure the beat code
# types into a file still fails the code check (renderer/remotion.py), and `fig`, `things` and every label are checked.
# `ref` (owner, 2026-12-08, director rule 16): the published layout a model follows ("NVIDIA GB200 NVL72 datasheet"),
# for the fact reviewer and QA; never drawn either.
PROSE_KEYS = frozenset({"place", "what", "ref"})
# `studied` (director, "Studied rules"): the id of a study rule the beat follows, for the lint and QA; never drawn. Some ids
# hold a digit or start with one ("exploded-3d-assembly", "3d-cutaway-building-assembly"; 2026-12-25: How Tech's number
# check failed beats on it as "a typed number"). `studied_problems` (generator/run.py) checks the id names a real rule.
STUDIED_KEYS = frozenset({"studied"})
STUDIED_ID = re.compile(r"^(?:R-)?[A-Za-z0-9][\w-]*$")


def _bullets(v) -> bool:
    """A dive layer's line badges: [[route, colour], ...] such as [["4", "#00933c"], ["S", "gray"]]."""
    return isinstance(v, list) and all(isinstance(x, list) and len(x) == 2 and isinstance(x[0], str) and isinstance(x[1], str)
                                       and ROUTE.match(x[0]) and COLOUR.match(x[1]) for x in v)


def _verbatim(k: str, v) -> bool:
    """A param value passed through untouched: an id, a media path, a date, a form name or a colour."""
    if not isinstance(v, str):
        return False
    return (k in ID_KEYS and bool(_IDENT.match(v))) or (k in MEDIA_KEYS and bool(MEDIA_PATH.match(v))) \
        or (k in DATE_KEYS and bool(ISO_DATE.match(v))) or (k in FORM_KEYS and bool(FORM_NAME.match(v))) \
        or (k in COLOUR_KEYS and bool(COLOUR.match(v))) or k in PROSE_KEYS \
        or (k in STUDIED_KEYS and bool(STUDIED_ID.match(v)))


def _resolve(value, figures: dict[str, str], results: dict, where: str):
    """Scene params: strings get placeholders filled (no typed numbers); "@name.key" pulls a raw
    value or a series from the maths; numbers, booleans, lists and dicts pass through recursively."""
    if isinstance(value, str):
        if value.startswith("@"):
            name, _, key = value[1:].partition(".")
            r = results.get(name)
            if r is None:
                raise ValueError(f"{where}: no maths named {name!r}; the maths are " + ", ".join(sorted(results)))
            if key in r["series"]:
                return r["series"][key]
            if key in r["values"]:
                return r["values"][key]
            raise ValueError(f"{where}: maths {name!r} has no value or series {key!r}; it has "
                             + ", ".join(sorted([*r["values"], *r["series"]])))
        return _fill(value, figures, where)
    if isinstance(value, list):
        return [_resolve(v, figures, results, f"{where}[{i}]") for i, v in enumerate(value)]
    if isinstance(value, dict):
        return {k: v if _verbatim(k, v) or (k == "bullets" and _bullets(v)) else [x if _verbatim(k, x) else _resolve(x, figures, results, f"{where}.{k}[{i}]") for i, x in enumerate(v)]
                if (k in MEDIA_KEYS or k in COLOUR_KEYS or k in PROSE_KEYS) and isinstance(v, list) else _resolve(v, figures, results, f"{where}.{k}")
                for k, v in value.items()}
    return value


def _one_string(raw, resolved, where: str, fm: Money) -> None:
    """One quantity, one string: a count-up or bar (`value` beside `text`) must land on the string
    Python makes from that same number, so a viewer pausing on two frames never sees two figures for
    one amount. Its value is an "@maths.key" or 0, never a typed number."""
    if isinstance(raw, list):
        for i, (r, v) in enumerate(zip(raw, resolved)):
            _one_string(r, v, f"{where}[{i}]", fm)
        return
    if not isinstance(raw, dict):
        return
    if "value" in raw and "text" in raw:
        ref, v, text = raw["value"], resolved["value"], resolved["text"]
        if isinstance(ref, (int, float)) and not isinstance(ref, bool):
            if ref != 0:
                raise ValueError(f"{where}.value is a typed number ({ref}); use \"@maths.key\" or 0")
        elif isinstance(v, (int, float)) and v != 0:
            short = fm.short(v)
            # a sourced fact is shown as published ("$401B", "$13.6B"): the same amount without trailing zeros
            shown = {fm.full(v), short, re.sub(r"\.?0+(?=[KMBT]$)", "", short) if "." in short else short, fm.long(v), fm.group(round(v)), f"{v:g}"}
            if not any(s in str(text) for s in shown):
                raise ValueError(f"{where}: counts to {fm.short(v)} ({ref}) but lands on {text!r}; one quantity, "
                                 f"one string: use the placeholder that shows the same number")
    for k, r in raw.items():
        if k in resolved:
            _one_string(r, resolved[k], f"{where}.{k}", fm)



# Punctuation around a spoken word, for matching an event's `word` to the line (2026-12-13): the same set on
# both sides, with the Devanagari danda (।, ॥) and curly quotes, so 'है' matches 'है।' and 'भरिए:' matches 'भरिए:'.
_WORD_MARKS = ".,!?;:\"'।॥‘’“”…()"


def bare_word(w: str) -> str:
    """A word as events match it: lower case, without surrounding punctuation."""
    return w.lower().strip(_WORD_MARKS)

def _event_time(spec, words: list[tuple[str, float, float]], speech_start: float, duration: float, where: str,
                tempo: float = 1.0) -> float:
    """Seconds into the beat for an event: a word (by index or by the word itself) or a time
    (story seconds, so divided by the tempo)."""
    if isinstance(spec, (int, float)):
        return float(spec)/tempo
    if "sec" in spec:
        return float(spec["sec"])/tempo
    w = spec.get("word")
    if isinstance(w, int):
        if not words:
            return speech_start
        i = max(0, min(len(words) - 1, w if w >= 0 else len(words) + w))   # -1 is the last word
        return speech_start + words[i][1]
    if isinstance(w, str):
        # `nth` picks a later occurrence of the same word (doc-event-nth-word, L-20261127-31: "So why toys? ...
        # came back for toys" cut on the first 'toys')
        target, nth = bare_word(w), int(spec.get("nth", 1))
        seen = 0
        for text, a, _ in words:
            if bare_word(text) == target:
                seen += 1
                if seen == nth:
                    return speech_start + a
        if seen:
            raise ValueError(f"{where}: the word {w!r} is said {seen} time(s) in this beat's line, not {nth}")
        raise ValueError(f"{where}: no word {w!r} in this beat's line")
    if "end" in spec:
        return max(0.0, duration - float(spec["end"])/tempo)
    raise ValueError(f"{where}: an event is {{'word': n}}, {{'word': 'text'}}, {{'sec': x}} or {{'end': x}}")


def word_count(spoken: str, word: str) -> int:
    """How many times a word is said in a spoken line (punctuation and case ignored), matched as events match it
    (`bare_word`: also the Hindi danda and curly quotes; v-20261223-72 'चौड़ी।' was found but counted 0 times)."""
    target = bare_word(word)
    return sum(1 for t in spoken.split() if bare_word(t) == target)


def repeated_event_words(beats: list[dict]) -> list[str]:
    """Notes for events on a word said more than once in the line without `nth` (doc-event-nth-word): the event
    lands on the first one, which is often not the one meant."""
    out = []
    for b in beats:
        spoken = b.get("spoken") or b.get("say") or ""
        for name, spec in (b.get("events") or {}).items():
            w = spec.get("word") if isinstance(spec, dict) else None
            if isinstance(w, str) and "nth" not in spec and (n := word_count(spoken, w)) > 1:
                out.append(f"note: beat {b.get('id')!r} event {name!r}: {w!r} is said {n} times in the line and the event "
                           f"lands on the first; add \"nth\": 2 (or later) if it means a later one")
    return out


_PUNCT_ONLY = re.compile(r"^[^\w₹$£€]+$")


def _captions(say: str, figures: dict[str, str], words: list[tuple[str, float, float]], currency: str = LEGACY_CURRENCY,
              lang: str = "en-us") -> list[dict]:
    """Caption tokens as written, timed by the spoken words: a figure shows as on screen
    ("₹60,000") across the words that speak it ("sixty thousand rupees"). Falls back to the spoken
    words if the two ever disagree on length."""
    tokens: list[list] = []                       # [text, first word index, last word index]
    i = 0
    for part in re.split(r"(\{[a-z][a-z0-9_]*\})", say):
        if not part:
            continue
        if PLACEHOLDER.fullmatch(part):
            n = len(tts.spoken(figures[part[1:-1]], currency, lang).split())
            tokens.append([figures[part[1:-1]], i, i + n - 1])
            i += n
            continue
        for tok in part.split():
            if _PUNCT_ONLY.match(tok) and tokens:
                tokens[-1][0] += tok              # "." after a figure joins it
            else:
                tokens.append([tok, i, i])
                i += 1
    if i != len(words):
        return [{"t": w, "s": round(a, 3), "e": round(e, 3)} for w, a, e in words]
    return [{"t": t, "s": round(words[a][1], 3), "e": round(words[b][2], 3)} for t, a, b in tokens]


FACT_KEYS = ("label", "value", "unit", "as_of", "source", "url")


def _facts(script: dict) -> tuple[dict[str, str], str | None]:
    """A news video's sourced facts (copied from the research feed, checked against it by the
    number check): {fact1: "₹31,781 Cr", ...} placeholders and the "Data: AMFI · Jun 2026" line
    every headline scene shows. The one place a published figure reaches the screen."""
    facts = script.get("facts") or []
    figures, sources = {}, []
    for i, f in enumerate(facts, 1):
        missing = [k for k in FACT_KEYS if k not in f]
        if missing:
            raise ValueError(f"facts[{i - 1}] needs {', '.join(missing)}")
        if not str(f["url"]).startswith("http"):
            raise ValueError(f"facts[{i - 1}].url must be the source's address")
        figures[f"fact{i}"] = fact_value(f["value"], f["unit"], f.get("currency") or money_for(script).currency)
        if f["source"] not in sources:
            sources.append(f["source"])
    # a sourced per-country table (renderer/timeline/tables.py) joins the "Data: …" line like a fact
    _, t_sources, t_dates = table_data(script, money_for(script).currency)
    sources += [s for s in t_sources if s not in sources]
    dates = [f["as_of"] for f in facts] + t_dates
    line = f"Data: {' · '.join(sources)} · {month_year(max(dates))}" if dates else None
    return figures, line


def _tables_by_name(script: dict) -> dict[str, dict]:
    """The script's tables as {name: table}, for a maths `elimination` (renderer/models/maths.py)."""
    return {t["name"]: t for t in script.get("tables") or [] if isinstance(t, dict) and t.get("name")
            and isinstance(t.get("values"), dict)}


def _table_results(script: dict, results: dict) -> dict:
    """The script's `tables` as the maths-like result "table" ("@table.<name>" in a beat's params)."""
    if "table" in results and script.get("tables"):
        raise ValueError("a maths named 'table' clashes with the script's tables (\"@table.<name>\"): rename it")
    return table_results(table_data(script, money_for(script).currency)[0])


# what a thumbnail leads with (a note on the thumbnail; the three-variant Test & Compare ended 2026-10-29)
THUMB_ANGLES = ("number", "question", "reaction", "versus", "warning")


def _thumbnail_variants(script: dict, figures: dict[str, str], results: dict) -> list[dict]:
    """The two extra thumbnails (`thumbnails`: B and C beside `thumbnail`, A). Owner, 2026-11-11: "give 3
    thumbnails so that I can pick the best one, and if I don't, rate them yourself and pick before upload".
    Each is its own Thumb component modelled on a different pattern among the topic's own hits; the long_story
    README says how they are rated (`score`, `why`) and which one is picked (`thumbnail_pick`)."""
    extra = script.get("thumbnails") or []
    if not extra:
        return []
    if not isinstance(extra, list) or len(extra) > 2:
        raise ValueError("`thumbnails`: the two extra thumbnails (B and C) beside `thumbnail` (A), at most 2")
    out = [_thumbnail(spec, figures, results) for spec in extra]
    comps = [str((script.get("thumbnail") or {}).get("component") or "Thumb")] + [str(t.get("component") or "Thumb") for t in out]
    if len(set(comps)) != len(comps):
        raise ValueError(f"each thumbnail has its own component (Thumb, ThumbB, ThumbC); got {', '.join(comps)}")
    return out


def _structure(spec: dict | None) -> dict | None:
    """A story's promised steps: `{"levels": ["Sell", "Borrow", "Never sell"]}`, short names, no figures; and/or a long
    video's progress HUD (remotion/src/fx/progress.tsx, 2026-12-12): `{"progress": {"kind": "rounds" | "steps",
    "steps": ["Equator", ...], "label": "LEFT"}}`, 2 to 30 step names without digits (the HUD numbers them)."""
    if not spec:
        return None
    out: dict = {}
    levels = spec.get("levels") or []
    if levels or "progress" not in spec:
        if not isinstance(levels, list) or not 2 <= len(levels) <= 6 or not all(isinstance(x, str) and 0 < len(x) <= 18 for x in levels):
            raise ValueError("structure.levels: 2 to 6 short names (18 characters at most), e.g. [\"Sell\", \"Borrow\", \"Never sell\"]")
        if any(re.search(r"\d", x) for x in levels):
            raise ValueError("structure.levels: names only, no digits (the tracker numbers them)")
        out["levels"] = levels
    else:
        out["levels"] = []
    prog = spec.get("progress")
    if prog is not None:
        out["progress"] = _progress(prog)
    return out


def _progress(prog) -> dict:
    """The progress HUD's spec, checked: a kind, its step names (words only) and an optional one-word counter label."""
    if not isinstance(prog, dict) or prog.get("kind") not in ("rounds", "steps"):
        raise ValueError('structure.progress.kind: "rounds" (an elimination) or "steps" (eras, regions)')
    steps = prog.get("steps")
    if not isinstance(steps, list) or not 2 <= len(steps) <= 30 or not all(isinstance(x, str) and 0 < len(x) <= 22 for x in steps):
        raise ValueError("structure.progress.steps: 2 to 30 short names (22 characters at most)")
    if any(re.search(r"\d", x) for x in steps):
        raise ValueError("structure.progress.steps: names only, no digits (the HUD numbers them; a year goes in a beat's hud.count)")
    out = {"kind": prog["kind"], "steps": steps}
    label = prog.get("label")
    if label is not None:
        if not isinstance(label, str) or not 0 < len(label) <= 12 or re.search(r"\d", label):
            raise ValueError("structure.progress.label: one short word for the counter (\"LEFT\", \"YEAR\"), no digits")
        out["label"] = label
    return out


def _check_hud_steps(script: dict) -> None:
    """Each beat's `params.hud.step` names one of the progress HUD's steps."""
    prog = (script.get("structure") or {}).get("progress")
    for i, b in enumerate(script.get("beats") or []):
        hud = ((b.get("params") or {}).get("hud") or {}) if isinstance(b, dict) else {}
        if not isinstance(hud, dict) or "step" not in hud:
            continue
        n = len(prog["steps"]) if isinstance(prog, dict) and isinstance(prog.get("steps"), list) else 0
        st = hud["step"]
        if not n or not isinstance(st, int) or isinstance(st, bool) or not 1 <= st <= n:
            raise ValueError(f"beats[{i}].params.hud.step: a step number from 1 to {n} of structure.progress.steps" if n
                             else f"beats[{i}].params.hud.step needs structure.progress (the HUD's steps)")


# a thumbnail's notes on what it copies (YouTube ids, view counts, the pattern in words): never shown
THUMB_META = ("references", "pattern", "pattern_id", "component", "score", "why", "engine")


def _thumbnail(spec: dict | None, figures: dict[str, str], results: dict, beat_ids: list[str] | None = None) -> dict | None:
    if not spec:
        return None
    meta = {k: spec[k] for k in THUMB_META if k in spec}
    t = {**_resolve({k: v for k, v in spec.items() if k not in THUMB_META}, figures, results, "thumbnail"), **meta}
    if t.get("layout") in ("grid", "ladder", "extremes", "face", "scene", "custom") and not t.get("figure"):
        # long-video types sell the promise in words and pictures, no figure (renderer/thumbs.py); a scene cover
        # shows the video's own frame, whose money objects carry the figures (a long one may have none)
        t["figure"] = ""
    elif t.get("figure") not in figures.values():
        raise ValueError(f"thumbnail.figure must be one placeholder, like {{card_total_paid}}; got {spec.get('figure')!r}")
    if len(str(t.get("words", "")).split()) > 4:
        raise ValueError("thumbnail.words: four words at most, it is read at a glance")
    jump = t.get("jump")
    if jump is not None and not (isinstance(jump, dict) and jump.get("from") in figures.values() and jump.get("to") in figures.values()):
        raise ValueError("thumbnail.jump: {\"from\": \"{placeholder}\", \"to\": \"{placeholder}\"}, each one figure of the script (doc/thumb PriceJump)")
    if t.get("small") is not None and t["small"] not in figures.values():
        raise ValueError(f"thumbnail.small must be one placeholder, like {{card_min_due}}; got {spec.get('small')!r}")
    if t.get("layout") == "story" and t.get("hero") not in (None, "card", "phone", "house", "car", "cash", "piggy"):
        raise ValueError("thumbnail.hero must be card, phone, house, car, cash or piggy")
    if t.get("layout") not in (None, "card", "story", "versus", "secret", "scene", "grid", "ladder", "extremes", "face", "custom"):
        raise ValueError("thumbnail.layout must be scene (a frame of the video: the default), card, story, versus (rich vs poor) "
                         "or secret (what the rich know); long videos: custom (the video's own Thumb.tsx, renderer/thumbs.py)")
    if t.get("engine") not in (None, "2d", "3d"):
        raise ValueError("thumbnail.engine is \"3d\" (the video's own Thumb3D.tsx drawn with the 3D kit, compositions/LongThumb3D.tsx) or absent")
    if t.get("engine") == "3d" and t.get("layout") != "custom":
        raise ValueError("a 3D thumbnail (engine \"3d\") is layout \"custom\": the video's own Thumb3D.tsx")
    if t.get("type") not in (None, "stack", "bold"):
        raise ValueError("thumbnail.type is \"stack\" (Anton, stacked left, one *starred* yellow word) or \"bold\"")
    if t.get("layout") == "custom" and not re.fullmatch(r"[A-Z][A-Za-z]*", str(t.get("component") or "Thumb")):
        raise ValueError("thumbnail.component names the video's own file, like \"Thumb\" (remotion/src/videos/<id>/Thumb.tsx)")
    if t.get("layout") == "scene" and beat_ids is not None and t.get("at") is not None and t["at"] not in beat_ids:
        raise ValueError(f"thumbnail.at {t['at']!r} must be a beat id: one of {', '.join(beat_ids)}")
    if t.get("sec") is not None and not (isinstance(t["sec"], (int, float)) and t["sec"] >= 0):
        raise ValueError("thumbnail.sec must be seconds into the beat (0 or more)")
    if t.get("layout") == "versus" and not t.get("small"):
        raise ValueError("a versus thumbnail needs `small` (the poor side's figure) beside `figure` (the rich side's)")
    if len(str(t.get("words", "")).replace("*", "").split()) > 4:
        raise ValueError("thumbnail.words: four words at most, it is read at a glance")
    return t


def _estimate(text: str, speed: float) -> tts.Timed:
    """Timing without a voice: about 3.0 words a second at speed 1.0 (Kokoro, measured on
    v-remake-casino, 2026-10-30: 2.7 put a 67 s Short at 74 s), split evenly."""
    words = text.split()
    each = 1/(3.0*speed)
    timed = [(w, i*each, (i + 0.85)*each) for i, w in enumerate(words)]
    return tts.Timed(text, "estimate", speed, np.zeros(int(len(words)*each*SR)), [], timed)


def _db(x: np.ndarray, where: np.ndarray | None = None) -> float:
    """RMS level of a stem in dB (where it sounds, or where `where` is true), before mastering."""
    v = x[where] if where is not None and where.any() else x[np.abs(x) > 1e-4] if (np.abs(x) > 1e-4).any() else x
    return round(float(20*np.log10(np.sqrt(np.mean(v**2)) + 1e-12)), 1)


def _smooth(x: np.ndarray, k: int) -> np.ndarray:
    """Centred moving average over 2k+1 samples (edges padded), by cumulative sum: a long video
    has millions of samples, far too many for np.convolve with a kernel this wide."""
    c = np.concatenate(([0.0], np.cumsum(np.pad(x, k, mode="edge"))))
    return (c[2*k + 1:] - c[:-(2*k + 1)])/(2*k + 1)


SFX = {
    "pop": lambda r: sfx_pop(1.0), "pop-high": lambda r: sfx_pop(1.35), "whoosh": lambda r: sfx_whoosh(r, 0.45),
    "clink": lambda r: sfx_clink(1.0), "ding": lambda r: sfx_ding(), "boom": lambda r: sfx_boom(r), "fail": lambda r: sfx_fail(),
    "tick": lambda r: sfx_tick(r), "beep": lambda r: sfx_beep(880), "riser": lambda r: sfx_riser(r, 1.6),
    "kaching": lambda r: sfx_kaching(),
    # map sounds (a channel's own effects: channel.json sound.sfx lists the kinds it may use)
    "scribble": lambda r: sfx_scribble(r), "paper": lambda r: sfx_paper(r), "pin": lambda r: sfx_pin(1.0),
    "pin-high": lambda r: sfx_pin(1.3), "thud": lambda r: sfx_thud(r), "chime": lambda r: sfx_chime(),
    # machine sounds (the tech channel): a sub swell on a scale reveal, a glass tone when a figure lands
    "swell": lambda r: sfx_swell(r), "glass": lambda r: sfx_glass(),
    # structure sounds (the disasters channel): load, joints, radio, rails, water, the moment of failure
    "groan": lambda r: sfx_groan(r), "creak": lambda r: sfx_creak(r), "rivet": lambda r: sfx_rivet(r),
    "squelch": lambda r: sfx_squelch(r), "clatter": lambda r: sfx_clatter(r), "rush": lambda r: sfx_rush(r),
    "subboom": lambda r: sfx_subboom(r),
}


WHOOSH_TRANSITIONS = ("zoom-through", "whip", "match", "slide", "blinds")
# a one-set channel (look.oneSet: the camera flows through one place, beats joined by "match") hears its
# transition sound only on a real jump (Kaise Chalta Hai, owner 2026-11-29: "whooshes every 3 seconds make the
# viewer lose concentration"; v-20261130-71 still got five, all on match transitions)
ONE_SET_WHOOSH = ("zoom-through", "whip")


def whoosh_transitions(pack: dict) -> tuple[str, ...]:
    """The transitions that carry the channel's transition sound."""
    return ONE_SET_WHOOSH if (pack.get("look") or {}).get("oneSet") else WHOOSH_TRANSITIONS

# The Curious Plot's sound (measured 2026-11-02): music ~29 dB under the voice (ours ~13), the bed
# dropping out ~0.5 s before each reveal (7 times in 50 s), ~12 soft pops a minute on entrances.
SHORT_DUCK = 0.89                 # Shorts: the bed about 8 dB lower under speech than VOICE_DUCK left it
DROP_BEFORE, DROP_LEVEL = 0.5, 0.12   # the bed dips this long before a reveal, to this share of its level
REVEALS = {"stamp", "cross", "term", "equation"}   # actions a drop announces (an equation: its result)
# channel #1's effects (a channel without its own sound list): the money and pop sounds, not the map,
# machine or structure ones
GENERAL_SFX = ("pop", "pop-high", "whoosh", "clink", "ding", "boom", "fail", "tick", "beep", "riser", "kaching")

AUTO_SFX = {"stamp": ("boom", 0.32), "cross": ("fail", 0.28), "tick": ("ding", 0.28), "header": ("whoosh", 0.22),
            "enter": ("pop", 0.3), "equation": ("pop", 0.3), "term": ("pop-high", 0.32), "bars": ("pop", 0.28),
            "ring": ("pop", 0.28), "grid": ("pop", 0.28), "calendar": ("tick", 0.4), "buttons": ("pop", 0.28),
            "click": ("tick", 0.45), "person": ("pop-high", 0.3), "bubble": ("pop", 0.26), "arrow": ("whoosh", 0.18)}


def _cues(params: dict, events: dict[str, int], start: float) -> tuple[list[tuple[float, dict]], list[float]]:
    """Automatic sounds and music drops from a build or board beat's actions (absolute seconds)."""
    sfx, drops = [], []
    t = lambda name, dflt=None: start + events[name]/FPS if isinstance(name, str) and name in events else dflt  # noqa: E731
    for a in params.get("actions") or []:
        if not isinstance(a, dict):
            continue
        at = t(a.get("at")) if a.get("at") else (start + float(a["sec"]) if isinstance(a.get("sec"), (int, float)) else None)
        if at is None:
            continue
        kind = a.get("do")
        if kind in AUTO_SFX:
            name, gain = AUTO_SFX[kind]
            sfx.append((at, {"kind": name, "at": "auto", "gain": gain}))
        if kind == "equation":
            res = (a.get("result") or {})
            rt = t(res.get("at"), at + 1.0)
            sfx.append((rt, {"kind": "kaching", "at": "auto", "gain": 0.3}))
            drops.append(rt)
        elif kind in REVEALS:
            drops.append(at)
        for it in a.get("items") or []:          # bars and buttons arrive one by one
            if isinstance(it, dict) and it.get("at") and (x := t(it["at"])) is not None:
                sfx.append((x, {"kind": "pop", "at": "auto", "gain": 0.26}))
    return sfx, drops


# Directed beats sound their own moments (owner, 2026-11-20, on the geography Short v-20261120-05: "Add sound
# effects for small small things ... when truck moving to other place ... when things pop up ... when screen
# moves"). Build and board beats had automatic cues from their actions since October; directed beats (every
# beat since 2026-11-13) had none, so a Short's only sounds were the few the script named. Each moment and each
# camera change on a word gets a soft sound picked from what the moment says, from the channel's own effects
# when it has a list. Videos made before AUTO_DIRECTED_SINCE re-render as they were.
AUTO_DIRECTED_SINCE = 20261122
DIRECTED_CUES: list[tuple[str, tuple[str, ...], tuple[str, ...]]] = [
    # (kind of moment, words in its `what`, the sounds to try in order)
    ("hit", ("stamp", "slam", "shut", "crash", "smash", "thud", "drops onto", "falls", "lands hard", "crack"), ("thud", "boom", "subboom", "rivet", "pop")),
    ("count", ("count", "counter", "ticks", "clock", "timer", "tally", "flips", "day ", "year"), ("tick", "clatter", "pop")),
    ("draw", ("draw", "writes", "write", "trace", "line", "border", "sketch", "underline", "circle", "scribble", "erase", "rub"), ("scribble", "paper", "tick", "pop")),
    ("move", ("move", "moves", "slide", "slides", "sail", "drive", "drives", "fly", "flies", "travel", "truck", "ship", "train",
              "plane", "rolls", "drifts", "sweeps", "pans", "pulls back", "push", "zoom", "dives", "races", "spins", "turns"), ("whoosh", "paper", "rush", "swell")),
    ("pop", ("pop", "appear", "lands", "land", "arrive", "pins", "pin ", "flag", "rises", "grows", "stack", "fills", "lights", "glow", "opens", "shows"), ("pop", "pin", "pin-high", "glass", "chime", "tick")),
]
DIRECTED_GAIN = {"hit": 0.3, "count": 0.3, "draw": 0.24, "move": 0.18, "pop": 0.24}
DIRECTED_MAX_PER_BEAT = 2      # a few small sounds a beat, never a sound on every word
DIRECTED_MIN_GAP = 0.8         # seconds between two automatic sounds


def _directed_kind(what: str) -> str:
    w = f" {what.lower()} "
    for kind, words, _ in DIRECTED_CUES:
        if any(x in w for x in words):
            return kind
    return "pop"


def directed_cues(params: dict, events: dict[str, int], start: float, allowed: "list[str] | None" = None) -> list[tuple[float, dict]]:
    """Automatic sounds for a directed beat (absolute seconds): its moments, then its camera changes on words,
    at most DIRECTED_MAX_PER_BEAT, DIRECTED_MIN_GAP apart, from `allowed` (a channel's own effects) when given."""
    picks: list[tuple[float, str]] = []
    for mo in params.get("moments") or []:
        if isinstance(mo, dict) and isinstance(mo.get("at"), str) and mo["at"] in events:
            picks.append((start + events[mo["at"]]/FPS, _directed_kind(str(mo.get("what") or ""))))
    for k in params.get("camera") or []:
        if isinstance(k, dict) and isinstance(k.get("at"), str) and k["at"] in events:
            picks.append((start + events[k["at"]]/FPS, "move"))
    out: list[tuple[float, dict]] = []
    sounds = {kind: tries for kind, _, tries in DIRECTED_CUES}
    for at, kind in sorted(picks, key=lambda x: x[0]):
        if len(out) >= DIRECTED_MAX_PER_BEAT or (out and at - out[-1][0] < DIRECTED_MIN_GAP):
            continue
        name = next((x for x in sounds[kind] if (allowed is None and x in SFX and x in GENERAL_SFX) or (allowed is not None and x in allowed)), None)
        if name:
            out.append((at, {"kind": name, "at": "auto", "gain": DIRECTED_GAIN[kind]}))
    return out


def made_since(out: Path, day: int) -> bool:
    """Whether the video in this output folder (named by its id, v-YYYYMMDD-NN) was made on or after `day`;
    a folder without an id (a test, a sample) counts as new. Published videos re-render as they were."""
    d = re.match(r"^[A-Za-z]+-(\d{8})-", out.name)
    return not d or int(d.group(1)) >= day


def auto_directed(out: Path) -> bool:
    """Directed cues apply to videos from AUTO_DIRECTED_SINCE (by the id in the output folder's name)."""
    return made_since(out, AUTO_DIRECTED_SINCE)


def _drop_envelope(n: int, drops: list[float], before: float = DROP_BEFORE, level: float = DROP_LEVEL) -> np.ndarray:
    """1 everywhere, dipping to `level` for `before` s before each reveal, back over 0.25 s."""
    env = np.ones(n)
    for d in drops:
        a, b = int(max(0.0, d - before)*SR), int(d*SR)
        if b <= a or a >= n:
            continue
        down = min(b - a, int(0.12*SR))
        env[a:a + down] = np.minimum(env[a:a + down], np.linspace(1.0, level, down))
        env[a + down:b] = np.minimum(env[a + down:b], level)
        up = min(n - b, int(0.25*SR))
        env[b:b + up] = np.minimum(env[b:b + up], np.linspace(level, 1.0, up))
    return env


# A channel's own pre-reveal drop (channel.json sound.preRevealDrop {db, sec, shortSec}): the bed falls
# before the beats these roles name, or before a beat's own "reveal" event (tech channel, 2026-11-18)
DROP_ROLES = {"short": ("payoff",), "long": ("turn", "payoff")}


def own_level(snd: dict, key: str, fmt: str, default: float) -> float:
    """channel.json sound.bedLevel / sound.duck: one number for both formats, or {"short": x, "long": y}
    (the business-documentary channel, 2026-11-19: Shorts ~18 dB under the voice, long ~32); a format
    the dict leaves out keeps `default`."""
    v = (snd or {}).get(key)
    if isinstance(v, dict):
        v = v.get(fmt)
    return default if v is None else float(v)


def own_drop(snd: dict, fmt: str) -> tuple[float, float] | None:
    """(seconds before the reveal, bed level during it) from channel.json sound.preRevealDrop, or None."""
    d = (snd or {}).get("preRevealDrop")
    if not d:
        return None
    return float(d.get("shortSec", d["sec"]) if fmt == "short" else d["sec"]), 10**(float(d["db"])/20)


def cap_sfx(beats: list[dict], automatic: set[int], per_minute: float, length: float) -> None:
    """Hold a video to its channel's effects a minute (channel.json sound.sfxPerMinute): the script's own
    sounds always play and may not pass the budget; automatic ones (transitions, a build beat's cues)
    fill what is left, earliest first, so a Short stays front-loaded."""
    budget = max(1, math.ceil(per_minute*length/60))
    own = sum(1 for tb in beats for _, s in tb["_sfx"] if id(s) not in automatic)
    if own > budget:
        raise ValueError(f"{own} sound effects in {length:.0f} s: this channel allows {per_minute:g} a minute "
                         f"({budget} here; channel.json sound.sfxPerMinute)")
    autos = sorted((at, id(s)) for tb in beats for at, s in tb["_sfx"] if id(s) in automatic)
    keep = {i for _, i in autos[:budget - own]}
    for tb in beats:
        tb["_sfx"] = [(at, s) for at, s in tb["_sfx"] if id(s) not in automatic or id(s) in keep]

SCENES_TS = Path(__file__).resolve().parents[2]/"remotion"/"src"/"contract"/"scenes.ts"


def scene_names() -> set[str]:
    """The scenes Remotion has (remotion/src/contract/scenes.ts is the one list)."""
    src = SCENES_TS.read_text(encoding="utf-8")
    return set(re.findall(r'"([a-z][a-z-]*)"', src[src.index("SCENE_NAMES"):src.index("] as const")]))


def event_gaps(beats: list[dict], fps: int = FPS) -> list[str]:
    """Warnings for Shorts beats ({"id", "frames", "events"} as in timeline.json) longer than
    LONG_BEAT seconds with more than MAX_EVENT_GAP seconds between changes: the beat start and end
    and every named event (not "speech", which only starts the voice)."""
    out = []
    for b in beats:
        frames = b["frames"]
        if frames/fps <= LONG_BEAT:
            continue
        marks = sorted({0, frames, *(min(frames, max(0, v)) for k, v in b["events"].items() if k != "speech")})
        gap = max(q - p for p, q in zip(marks, marks[1:]))/fps
        if gap > MAX_EVENT_GAP:
            out.append(f"beat {b['id']!r} runs {frames/fps:.1f} s with {gap:.1f} s and no event: add an event "
                       f"(a line, a count-up, a pose, a camera punch) every {MAX_EVENT_GAP:g} s, or split the beat")
    return out


def first_frame(beats: list[dict]) -> list[str]:
    """A warning when the video's first beat is a stage with no chip: the cast alone on a set,
    so frame 0 shows no figure or question (captions show only a word or two at 0 s)."""
    b = beats[0] if beats else None
    if b and b.get("scene") == "stage" and not (b.get("params") or {}).get("chip"):
        return [f"beat {b.get('id')!r} opens the video on a stage with no chip: frame 0 must show the hook's "
                "figure or question, so add params.chip (it shows from the first frame) or open on a hook beat"]
    return []


SHOT_SIZES = ("wide", "medium", "close", "extreme")
COMPONENT = re.compile(r"^[A-Z][A-Za-z]*$")


def directed_problems(b: "Beat", where: str) -> list[str]:
    """A directed beat (owner, 2026-11-13: the flat 2D shots of the Netflix remake) names the coded
    component that draws it, the place the line happens in, the shot sizes it uses and the moments
    something changes on screen, each on a spoken word (an event). The craft gates read these."""
    p, out = b.params, []
    if not isinstance(p.get("component"), str) or not COMPONENT.match(p["component"]):
        out.append(f"{where}: params.component must name its file in remotion/src/videos/<id>/ (PascalCase, e.g. \"Vault\")")
    place = p.get("place")
    places = [place] if isinstance(place, str) else place if isinstance(place, list) else []
    if not places or not all(isinstance(x, str) and x.strip() for x in places):
        out.append(f"{where}: params.place says where the line happens (\"the vault\", or a list when the beat cuts between places)")
    cam = p.get("camera")
    if not isinstance(cam, list) or not cam:
        out.append(f"{where}: params.camera lists the shot sizes, e.g. [{{\"sec\": 0, \"size\": \"wide\"}}, {{\"at\": \"kept\", \"size\": \"close\"}}]")
    else:
        for k in cam:
            if not isinstance(k, dict) or k.get("size") not in SHOT_SIZES:
                out.append(f"{where}: every params.camera key has a size: {', '.join(SHOT_SIZES)}")
                break
            if isinstance(k.get("at"), str) and k["at"] not in b.events:
                out.append(f"{where}: params.camera key at {k['at']!r} is not one of this beat's events")
                break
    moments = p.get("moments")
    if not isinstance(moments, list) or not moments:
        out.append(f"{where}: params.moments lists what changes on screen and on which word: [{{\"at\": \"kept\", \"what\": \"the counter counts up\"}}]")
    else:
        for mo in moments:
            if not isinstance(mo, dict) or not isinstance(mo.get("what"), str) or not mo["what"].strip():
                out.append(f"{where}: every moment says `what` changes")
                break
            if not isinstance(mo.get("at"), str):   # a list or dict `at` raised TypeError; a missing one read "moment at None"
                got = f"`at` is {mo['at']!r}" if "at" in mo else f"keys {', '.join(sorted(mo))}"
                out.append(f"{where}: moment {mo['what'][:40]!r} has no `at` ({got}), so it is not one of this beat's events; "
                           f"set `at` to one of: {', '.join(b.events) or 'none yet: name the word in `events` first'}")
                break
            if mo["at"] not in b.events:
                out.append(f"{where}: moment at {mo['at']!r} is not one of this beat's events (name the word in `events` first)")
                break
    return out


DOC_LAYERS = ("footage", "photo", "document", "headline", "chart", "timeline", "split", "map", "chapter", "polaroids", "products", "count", "listing", "ticker", "sink", "donut", "poster", "montage", "depth", "logo")
# no "circle": the hand-drawn red ring was dropped (owner, 2026-11-20: "not looking good")
DOC_OVERLAYS = ("lowerThird", "source", "chapter", "label", "arrow", "stamp", "date")
DOC_ENTERS = ("cut", "fade", "flash", "whip-left", "whip-right", "zoom", "focus", "shutter", "glitch", "drop", "iris", "slide-up")
# the devices that make a doc video more than photos with a voice (owner, 2026-11-20: "same images are being
# used many times, effects are very less"): count, poster and plain photos/footage don't count
DOC_DEVICES = ("document", "headline", "chart", "timeline", "split", "map", "polaroids", "products", "listing", "ticker", "sink", "donut", "montage", "depth")
# the keys in a doc layer that name a moment (a spoken word in the beat's events)
DOC_MOMENT_KEYS = ("at", "out", "pushAt", "markAt", "underAt", "quoteAt", "drawAt", "countAt", "fillAt", "flipAt", "tagAt", "tapeAt", "sinkAt", "leftAt", "rightAt", "winAt", "landAt", "titleAt", "on")


def _doc_moments(node, out: list[tuple[str, str]], path: str) -> None:
    """Every moment a doc layer names (layer.at, a headline's on[i], a chart mark's at, a pin's on...)."""
    if isinstance(node, dict):
        for k, v in node.items():
            if k in DOC_MOMENT_KEYS and isinstance(v, str):
                out.append((f"{path}.{k}", v))
            elif k in DOC_MOMENT_KEYS and k == "on" and isinstance(v, list):
                out += [(f"{path}.on[{i}]", x) for i, x in enumerate(v) if isinstance(x, str)]
            elif isinstance(v, (dict, list)):
                _doc_moments(v, out, f"{path}.{k}")
    elif isinstance(node, list):
        for i, v in enumerate(node):
            _doc_moments(v, out, f"{path}[{i}]")


def doc_problems(b: "Beat", where: str) -> list[str]:
    """A documentary beat (remotion/src/doc, 2026-11-19: the business documentaries channel) is drawn
    from its params, with no code of its own: the layers it shows (footage, a photo, a document,
    headlines, a chart, a timeline, a split, a map, a chapter card), the overlays on them, where it
    happens, its shot sizes and its moments, each on a spoken word. Media come from the fetcher
    (remotion/public/media/<slug>/) or the Commons photos (remotion/public/real/)."""
    p, out = b.params, []
    shell = Beat(id=b.id, scene="directed", params={**p, "component": "Doc"}, events=b.events)
    out += [x for x in directed_problems(shell, where) if "component" not in x]
    layers = p.get("layers")
    if not isinstance(layers, list) or not layers:
        out.append(f"{where}: params.layers lists what the beat shows, bottom first: [{{\"kind\": \"footage\", \"src\": \"media/<slug>/<clip>.mp4\"}}]")
        layers = []
    for i, l in enumerate(layers):
        if not isinstance(l, dict) or l.get("kind") not in DOC_LAYERS:
            out.append(f"{where}: params.layers[{i}].kind is one of {', '.join(DOC_LAYERS)}")
            continue
        if l["kind"] in ("footage", "photo") and not (isinstance(l.get("src"), str) and MEDIA_PATH.match(l["src"])):
            out.append(f"{where}: params.layers[{i}].src is a staged file under remotion/public (media/<slug>/<file> or real/<file>)")
        if l["kind"] == "document" and not (l.get("src") or l.get("lines")):
            out.append(f"{where}: params.layers[{i}] (a document) needs the page: src (an image) or lines (its text)")
        if l.get("enter") is not None and l.get("enter") not in DOC_ENTERS:
            out.append(f"{where}: params.layers[{i}].enter is one of {', '.join(DOC_ENTERS)} (leave it out to let the kit pick)")
        if l["kind"] == "depth" and not (isinstance(l.get("cut"), str) and MEDIA_PATH.match(l["cut"])):
            out.append(f"{where}: params.layers[{i}] (depth) needs cut: the subject's cut-out PNG (python -m generator.media cutout)")
        if l["kind"] == "montage" and len([x for x in l.get("items") or [] if isinstance(x, dict) and x.get("src")]) < 3:
            out.append(f"{where}: params.layers[{i}] (montage) needs at least 3 items, each with its own src")
        if l["kind"] == "chart" and not (isinstance(l.get("values"), list) and l["values"]):
            out.append(f"{where}: params.layers[{i}] (a chart) needs values (\"@maths.series\" or the facts' numbers)")
    for i, o in enumerate(p.get("overlays") or []):
        if not isinstance(o, dict) or o.get("kind") not in DOC_OVERLAYS:
            out.append(f"{where}: params.overlays[{i}].kind is one of {', '.join(DOC_OVERLAYS)}")
    named: list[tuple[str, str]] = []
    _doc_moments(layers, named, "params.layers")
    _doc_moments(p.get("overlays") or [], named, "params.overlays")
    for path, ev in named:
        if ev not in b.events and ev not in ("start", "end"):
            out.append(f"{where}: {path} {ev!r} is not one of this beat's events (name the word in `events` first)")
            break
    return out


def _doc_sources(beat: dict) -> list[str]:
    """Every picture file a doc beat shows (photos, clips, cut-outs, montage and polaroid prints, split sides)."""
    out: list[str] = []
    def walk(node):
        if isinstance(node, dict):
            for k, v in node.items():
                if k in ("src", "cut") and isinstance(v, str) and MEDIA_PATH.match(v):
                    out.append(v)
                elif isinstance(v, (dict, list)):
                    walk(v)
        elif isinstance(node, list):
            for v in node:
                walk(v)
    p = beat.get("params") or {}
    walk(p.get("layers") or [])
    return out


def doc_video_problems(script: dict) -> list[str]:
    """Variety across a whole doc video (owner, 2026-11-20, on the first Stanley and Nike Shorts: "same images
    are being used many times… effects are very less"; they showed 6 and 3 photos across 17 and 15 cuts, no
    overlays and no document). A Short shows every picture once (its last beat may repeat the first beat's
    picture, the loop), several devices beyond photos, a document or headline, and overlays; a long video
    shows a picture at most twice and never in neighbouring beats. Scripts made before the rule carry
    "docCraft": 1."""
    beats = [b for b in script.get("beats") or [] if isinstance(b, dict) and b.get("scene") == "doc"]
    # a whole video only (a Short has 6-8 beats): a one- or two-beat test or demo script has no variety to judge
    if len(beats) < 4 or int(script.get("docCraft", 2)) < 2:
        return []
    short, out = script.get("format") == "short", []
    seen: dict[str, list[int]] = {}
    for i, b in enumerate(beats):
        for src in dict.fromkeys(_doc_sources(b)):
            seen.setdefault(src, []).append(i)
    first = set(_doc_sources(beats[0]))
    for src, where in seen.items():
        name = src.rsplit("/", 1)[-1]
        if short:
            uses = [i for i in where if not (i == len(beats) - 1 and src in first and 0 in where)]
            inside = sum(_doc_sources(beats[i]).count(src) for i in uses)
            if len(uses) > 1 or inside > 1:
                out.append(f"{name} is shown {len(uses) if len(uses) > 1 else inside} times: a Short shows each picture once "
                           "(the last beat may repeat the opening picture for the loop); fetch another")
        elif len(where) > 2 or any(q - p == 1 for p, q in zip(where, where[1:])):
            out.append(f"{name} is in beats {where}: a long video shows a picture at most twice, never in neighbouring beats")
    layers = [l for b in beats for l in (b.get("params") or {}).get("layers") or [] if isinstance(l, dict)]
    overlays = [o for b in beats for o in (b.get("params") or {}).get("overlays") or [] if isinstance(o, dict)]
    devices = {l.get("kind") for l in layers} & set(DOC_DEVICES)
    need_dev, need_ov = (3, (len(beats) + 1)//2) if short else (5, len(beats)//2)
    if len(devices) < need_dev:
        out.append(f"the video uses {len(devices)} device kinds ({', '.join(sorted(devices)) or 'none'}); use at least {need_dev} of "
                   f"{', '.join(DOC_DEVICES)}: photos, count-ups and the poster alone read as a slideshow")
    if not devices & {"document", "headline"}:
        out.append("no document or headline: the channel's signature is the page that holds the figure, highlighted on the word")
    if len(overlays) < need_ov or len({o.get("kind") for o in overlays}) < 2:
        out.append(f"{len(overlays)} overlays of {len({o.get('kind') for o in overlays})} kinds; use at least {need_ov} of two or more kinds "
                   "(arrow, stamp, date, label, lowerThird, source)")
    plain = sum(1 for l in layers if l.get("enter") == "cut")
    if layers and plain > len(layers)//2:
        out.append(f"{plain} of {len(layers)} layers enter on a plain cut; leave `enter` out (the kit picks a whip, zoom, focus, drop…) or name one")
    if short and len(set(seen)) < len(beats) + 3:
        out.append(f"{len(set(seen))} different pictures for {len(beats)} beats; a Short needs at least {len(beats) + 3} (about one per cut)")
    return out


def script_language(script: dict, pack: dict | None = None) -> str:
    """The language a script is spoken in: its own `language`, else its channel's (generator/pack.py)."""
    return str(script.get("language") or (pack or channel_pack.load())["language"])


def check_script(script: dict) -> dict:
    """Everything a build would reject, without speaking or mixing anything: maths inputs, typed
    numbers, placeholders, @references, scene names, sound kinds, ids and event words. Returns
    {"figures": {placeholder: shown}, "beats": [{"id", "scene", "speaker", "say", "spoken"}],
    "warnings": [...]} for the number check and the reviewers. Warnings (a first frame with no
    stake; Shorts pacing, on an estimated voice timing) never fail a script."""
    fmt = script.get("format", "long")
    if fmt not in SIZES:
        raise ValueError("format must be long or short")
    fm = money_for(script)   # rejects an unknown currency
    results = maths.compute(script.get("maths", []), fm, _tables_by_name(script))
    fact_figures, sources = _facts(script)
    figures = {**maths.placeholders(results), **fact_figures}
    results = {**results, **_table_results(script, results)}   # "@table.<name>": a sourced per-country table (tables.py)
    lang = script_language(script)   # a Hindi channel's figures are spoken in Hindi (renderer/engine/hindi_numbers.py)
    beats = [Beat(**b) for b in script.get("beats", [])]
    if not beats:
        raise ValueError("a story needs beats")
    if script.get("thumbnails"):
        _thumbnail_variants(script, figures, results)
    # where the facts come from is on screen: a headline beat, or a board beat's source footer
    # (sourced facts in every Short since 2026-11-02, not only news)
    if sources and not any(b.scene in ("headline", "board", "directed", "doc") for b in beats):
        raise ValueError("a script with sourced facts needs a headline, board or directed beat, which shows where they come from")
    if len({b.id for b in beats}) != len(beats):
        raise ValueError("beat ids must be unique")
    _structure(script.get("structure"))   # the promised steps and the progress HUD (fx/progress.tsx)
    _check_hud_steps(script)
    scenes, out, timed = scene_names(), [], []
    tempo = float(script.get("tempo", TEMPOS[fmt]))
    speed = voice_speed(script, fmt, tempo)
    all_said = [tts.fill_lines({"x": b.say}, ["x"], figures, 2000, fm.currency, lang)["x"] if b.say else "" for b in beats]
    rows = voiced(script, all_said, fmt, lambda text, _who, first: _estimate(text, line_speed(speed, fmt, first))) if fmt == "short" else []
    for n, b in enumerate(beats):
        where = f"beat {b.id!r}"
        if b.scene not in scenes:
            raise ValueError(f"{where}: no scene called {b.scene!r}; scenes are {', '.join(sorted(scenes))}")
        if b.scene == "directed" and (bad := directed_problems(b, where)):
            raise ValueError("; ".join(bad))
        if b.scene == "doc" and (bad := doc_problems(b, where)):
            raise ValueError("; ".join(bad))
        _one_string(b.params, _resolve(b.params, figures, results, f"{where}.params"), f"{where}.params", fm)
        text = _fill(b.say, figures, f"{where}.say") if b.say else ""
        spoken = all_said[n]
        words = {bare_word(w) for w in spoken.split()}
        for name, spec in b.events.items():
            w = spec.get("word") if isinstance(spec, dict) else None
            if isinstance(w, str) and bare_word(w) not in words:
                raise ValueError(f"{where}.events.{name}: no word {w!r} in this beat's spoken line")
            nth = spec.get("nth", 1) if isinstance(spec, dict) else 1
            if not isinstance(nth, int) or isinstance(nth, bool) or nth < 1:
                raise ValueError(f"{where}.events.{name}: nth is the occurrence of the word, 1 or more")
            if isinstance(w, str) and nth > (said := word_count(spoken, w)):
                raise ValueError(f"{where}.events.{name}: the word {w!r} is said {said} time(s) in this beat's line, not {nth}")
        for sfx in b.sfx:
            if sfx.get("kind") not in SFX:
                raise ValueError(f"{where}: sfx kind must be one of {', '.join(SFX)}")
        out.append({"id": b.id, "scene": b.scene, "speaker": b.speaker, "say": text, "spoken": spoken})
        if fmt == "short":
            row = rows[n]
            b_lead, line = row["lead"]/tempo, row["line"]
            dur = beat_seconds(row, b.min_sec, tempo)
            frames = max(1, round(dur*FPS))
            events = {n: round(_event_time(spec, line.words if line else [], b_lead, frames/FPS, where, tempo)*FPS)
                      for n, spec in b.events.items()}
            timed.append({"id": b.id, "frames": frames, "events": events})
    # a long video ends on the end card; a Short loops back to its hook instead and shows the
    # disclaimer as a small line over its last moments (owner, 2026-10-21)
    if bad := doc_video_problems(script):
        raise ValueError("doc video: " + "; ".join(bad))
    if fmt == "long" and beats[-1].scene != "end":
        raise ValueError("the last beat must be the end card (scene \"end\"), which carries the disclaimer")
    _thumbnail(script.get("thumbnail"), figures, results, [b.get("id") for b in script.get("beats") or []])
    return {"figures": figures, "beats": out, "warnings": first_frame(script["beats"]) + event_gaps(timed)}


def end_cast(pack: dict, logo: str | None) -> str | None:
    """The cast an end card draws: "none", or None for the studio trio and Sikka.

    The trio and Sikka are channel #1's own (its corner logo is "sikka", generator/pack.py logo); a channel
    with any other logo inherits nothing from another channel (owner, 2026-11-18), so its end card draws no
    cast even when its look.cast is "studio" (the geography long video L-20261211-11, owner note 2026-12-11)."""
    if (pack.get("look") or {}).get("cast") == "none" or logo != "sikka":
        return "none"
    return None


# India Maps' look challenger im-parler-pace (research 2026-12-15, queued in its cycle/backlog.json): on its "on" side
# the Parler narrator speaks at 1.25x (the Kokoro-era ~160 words a minute), same pitch; the "off" side keeps the
# channel's own Parler pace. Only the weekly loop turns it on (channels/india-maps/experiments.json).
PARLER_PACE_TEST, PARLER_PACE_ON = "im-parler-pace", 1.25


def parler_pace(script: dict, fmt: str) -> float:
    own = channel_pack.parler_speed(fmt)
    if (script.get("experiments") or {}).get(PARLER_PACE_TEST) == "on":
        own = max(own, PARLER_PACE_ON)
    return own


def beat_voice(script: dict, speaker: str, narrator: str, speed: float, fmt: str, first: bool) -> tuple[str, float]:
    """The voice a beat's line is spoken in and its speed."""
    who = CAST_VOICES.get(speaker, narrator) if speaker != "narrator" else narrator
    # a Parler narrator (Hindi) has its own speed over Parler's pace, not Kokoro's voiceSpeed (owner, 2026-12-12)
    # (its first line is slower too, but never under Parler's own pace, which the owner approved by ear)
    if who.startswith("parler:"):
        own = parler_pace(script, fmt)
        return who, min(own, max(line_speed(own, fmt, first), 1.0))
    return who, line_speed(speed, fmt, first)


def speak_lines(script: dict, voice: str = "kokoro") -> float:
    """Speak every line exactly as `build` will, so the voice cache is warm, and return the video's length in seconds.
    Needs only the lines and their numbers: `python -m generator.run voice` runs it while the beats are still being
    coded (2026-12-22; a Hindi Short's voice takes ~15 min of CPU)."""
    fmt = script.get("format", "long")
    fm = money_for(script)
    figures = {**maths.placeholders(maths.compute(script.get("maths", []), fm)), **_facts(script)[0]}
    narrator = script.get("narrator") or random.Random(f"narrator:{int(script['seed'])}").choice(NARRATOR_VOICES)
    pack = channel_pack.load()
    lang = script_language(script, pack)
    tempo = float(script.get("tempo", TEMPOS[fmt]))
    speed = voice_speed(script, fmt, tempo)
    soft_start = bool((pack.get("voice") or {}).get("softStart"))
    said = [tts.fill_lines({"x": raw.get("say")}, ["x"], figures, 2000, fm.currency, lang)["x"] if raw.get("say") else ""
            for raw in script["beats"]]

    def speak(text: str, speaker: str, first: bool) -> tts.Timed:
        who, b_speed = beat_voice(script, speaker, narrator, speed, fmt, first)
        return _estimate(text, b_speed) if voice == "estimate" else tts.speak_timed(text, who, b_speed, lang, soft_start)
    total = sum(beat_seconds(row, float(raw.get("min_sec", Beat.min_sec)), tempo)
                for raw, row in zip(script["beats"], voiced(script, said, fmt, speak)))
    return total + 0.6


def build(script: dict, out: Path, voice: str = "kokoro") -> dict:
    """Write out/timeline.json and out/audio.wav; return the timeline."""
    fmt = script.get("format", "long")
    width, height = SIZES[fmt]
    seed = int(script["seed"])
    style = resolve_style(script.get("style", {}), seed)
    fm = money_for(script)
    results = maths.compute(script.get("maths", []), fm, _tables_by_name(script))
    fact_figures, sources = _facts(script)
    figures = {**maths.placeholders(results), **fact_figures}
    results = {**results, **_table_results(script, results)}   # "@table.<name>": a sourced per-country table (tables.py)
    narrator = script.get("narrator") or random.Random(f"narrator:{seed}").choice(NARRATOR_VOICES)
    # the channel's language and disclaimer (generator/pack.py; channel #1's values when it has no pack)
    pack = channel_pack.load()
    own_sound = pack.get("sound") or {}     # a channel's own sound (multi-channel, 2026-11-18): bed, mix and effects
    lang, disclaimer = script_language(script, pack), (pack["disclaimer"] or DISCLAIMER)
    tempo = float(script.get("tempo", TEMPOS[fmt]))
    speed = voice_speed(script, fmt, tempo)        # the voice, at the video's pace
    soft_start = bool((channel_pack.load().get("voice") or {}).get("softStart"))   # channel.json voice.softStart
    beats = [Beat(**b) for b in script["beats"]]
    if len({b.id for b in beats}) != len(beats):
        raise ValueError("beat ids must be unique")
    said = [tts.fill_lines({"x": b.say}, ["x"], figures, 2000, fm.currency, lang)["x"] if b.say else "" for b in beats]

    def speak(text: str, speaker: str, first: bool) -> tts.Timed:   # the first spoken line of a Short is slower
        who, b_speed = beat_voice(script, speaker, narrator, speed, fmt, first)
        return _estimate(text, b_speed) if voice == "estimate" else tts.speak_timed(text, who, b_speed, lang, soft_start)
    rows = voiced(script, said, fmt, speak)
    take_at = 0.0        # where the running take's next line starts in the video (a sentence over several beats)

    timeline_beats, lines, cursor, drops = [], [], 0.0, []
    drop_shape = own_drop(own_sound, fmt)
    automatic: set[int] = set()     # ids of the sounds the builder added (transitions, cues), for cap_sfx
    # a channel with its own effects list first (2026-11-21); channel #1's Shorts change one sound at a time
    # (its own tune tonight), so its directed cues wait for their own change
    directed_ok = auto_directed(out) and bool(own_sound) and bool(own_sound.get("sfx"))
    for n, b in enumerate(beats):
        where = f"beat {b.id!r}"
        params = _resolve(b.params, figures, results, f"{where}.params")
        _one_string(b.params, params, f"{where}.params", fm)
        text = _fill(b.say, figures, f"{where}.say") if b.say else ""
        row = rows[n]
        line = row["line"]
        # a line inside a running take starts where the take has got to, not on the beat's (frame-rounded) start
        b_lead = max(0.0, take_at - cursor) if row["joined"] else row["lead"]/tempo
        dur = beat_seconds({**row, "lead": b_lead*tempo}, b.min_sec, tempo)
        if line is not None:
            take_at = cursor + b_lead + line.seconds
        frames = max(1, round(dur*FPS))
        dur = frames/FPS
        # captions show figures as they appear on screen ("₹1.7 L"), not as they are spoken
        words = [(w, a, e) for w, a, e in (line.words if line else [])]
        events = {"start": 0, "speech": round(b_lead*FPS) if line else 0, "end": frames}
        for name, spec in b.events.items():
            events[name] = round(_event_time(spec, words, b_lead, dur, f"{where}.events.{name}", tempo)*FPS)
        if row["take"] is not None:
            lines.append((cursor + b_lead, row["take"], b.speaker))
        timeline_beats.append({
            "id": b.id, "scene": b.scene, "from": round(cursor*FPS), "frames": frames, "params": params,
            "events": events, "camera": b.camera, "transition": b.transition, "speaker": b.speaker,
            "chapter": b.chapter, "say": text,
            "voice": None if line is None else {
                "start": round(b_lead*FPS), "speaker": b.speaker,
                "words": [{"w": w, "s": round(a, 3), "e": round(e, 3)} for w, a, e in words],
                "captions": _captions(b.say, figures, words, fm.currency, lang),
                "phonemes": [{"p": p, "s": round(a, 3), "e": round(e, 3)} for p, a, e in line.phonemes],
            },
        })
        b_sfx = [(cursor + events.get(s["at"], 0)/FPS, s) for s in b.sfx]
        # a transition that travels somewhere carries its own sound (motion direction, 2026-10-21)
        # (a channel with its own sound uses its own transition sound, or none)
        travel = own_sound.get("transitionSfx", "whoosh") if own_sound else "whoosh"
        if travel and b.transition in whoosh_transitions(pack) and not any(s.get("at", "start") == "start" and s.get("kind") == travel for s in b.sfx):
            b_sfx.append((max(0.0, cursor - 0.05), {"kind": travel, "at": "start", "gain": 0.55}))
            automatic.add(id(b_sfx[-1][1]))
        if fmt == "short" and b.scene in ("build", "board"):
            auto, beat_drops = _cues(params, events, cursor)
            mine = [x for x, _ in b_sfx]
            last = -9.0
            for x, sp in sorted(auto, key=lambda c: c[0]):
                if all(abs(x - y) > 0.15 for y in mine) and x - last >= 0.22:   # never on top of the script's own sounds
                    b_sfx.append((x, sp))
                    automatic.add(id(sp))
                    last = x
            drops.extend(beat_drops)
        if b.scene == "directed" and directed_ok:
            mine = [x for x, _ in b_sfx]
            for x, sp in directed_cues(params, events, cursor, own_sound.get("sfx") if own_sound else None):
                if all(abs(x - y) > 0.15 for y in mine):   # never on top of the script's own sounds
                    b_sfx.append((x, sp))
                    automatic.add(id(sp))
        if drop_shape and ("reveal" in events or b.role in DROP_ROLES[fmt]):
            drops.append(cursor + events.get("reveal", events["speech"])/FPS)
        if fmt == "short" and len(timeline_beats) == 1 and made_since(out, OPEN_HIT_SINCE) \
                and not any(x < OPEN_HIT_WINDOW for x, _ in b_sfx):
            allowed = own_sound.get("sfx") if own_sound else None
            kind = next((k for k in OPEN_HIT_KINDS if k in SFX and (allowed is None or k in allowed)), None)
            if kind:
                b_sfx.append((0.0, {"kind": kind, "at": "start", "gain": OPEN_HIT_GAIN}))
        timeline_beats[-1]["_sfx"] = b_sfx
        cursor += dur

    length = cursor + 0.6
    total_frames = round(length*FPS)
    mixer = Mixer(length, seed + 4)
    bed = make_bed(mixer.rng, length, style.genre, style.key, style.bpm,
                   pulse=script.get("format", "short") == "short" and not own_sound)   # adopted for every Short (owner, 2026-11-02)
    speech = np.zeros(mixer.n)
    for start, line, _ in lines:
        i = int(start*SR)
        speech[i:i + len(line.samples)] = 1.0
    duck = _smooth(speech, int(0.2*SR))
    # A/B "quiet-bed" (owner, 2026-10-19, after Casual Finance: voice only, 2.3M views): music about
    # 4 dB lower overall and nearly gone under speech, so it only fills the pauses
    quiet = (script.get("experiments") or {}).get(QUIET_BED) == "on"
    level, duck_by = (QUIET_LEVEL, QUIET_DUCK) if quiet else (0.5, SHORT_DUCK if fmt == "short" else VOICE_DUCK)
    if own_sound:   # the channel's own mix, measured on its references (channel.json sound)
        level, duck_by = own_level(own_sound, "bedLevel", fmt, level), own_level(own_sound, "duck", fmt, duck_by)
    drop_env = _drop_envelope(mixer.n, drops, *(drop_shape or ()))
    opening = [(0.0, lines[0][0], level*OPEN_BED_LIFT)] if fmt == "short" and lines and made_since(out, OPEN_HIT_SINCE) else []
    mixer.add_bed(bed, gain_curve(length, level, opening)*(1 - duck_by*duck)*drop_env)
    motif = None
    if fmt == "short" and not own_sound and made_since(out, OWN_MOTIF_SINCE):
        # each Short's own tune, heard only in the pauses between lines (owner note cmwk4neu, 2026-11-17: the
        # same background in every Short; made the default on 2026-11-21 under the owner's 19 Nov rule that
        # his feedback goes straight away, not as a test). Channel #1 only: other channels have their own beds
        tune, motif = make_motif(np.random.default_rng(seed + 11), length, style.key, style.bpm)
        mixer.add_bed(tune, level*MOTIF_LEVEL*(1 - duck)*drop_env)
    per_minute = ((own_sound.get("sfxPerMinute") or {}) if own_sound else {}).get(fmt)
    if per_minute is not None:
        cap_sfx(timeline_beats, automatic, float(per_minute), length)
    # three stems, measured apart (timeline audio.stems), then summed into the mix
    voice_m, sfx_m = Mixer(length, seed + 5), Mixer(length, seed + 6)
    for tb in timeline_beats:
        for at, s in tb.pop("_sfx"):
            if s["kind"] not in SFX:
                raise ValueError(f"beat {tb['id']!r}: sfx kind must be one of {', '.join(SFX)}")
            if own_sound and s["kind"] not in own_sound.get("sfx", []):
                raise ValueError(f"beat {tb['id']!r}: sfx {s['kind']!r} is not one of this channel's own sounds "
                                 f"({', '.join(own_sound.get('sfx', []))}; channel.json sound.sfx)")
            on_voice = speech[min(len(speech) - 1, max(0, int(at*SR)))] > 0
            gain = s.get("gain", 0.6)*SFX_BUS*(SFX_UNDER_VOICE if on_voice else 1.0)
            sound = SFX[s["kind"]](mixer.rng) if own_sound else \
                sfx_sets.render(s["kind"], mixer.rng, style.sfx, style.key, lambda k, r: SFX[k](r))
            sfx_m.place_out(sound, at, gain, s.get("pan", 0.0))
    for start, line, _ in lines:
        if line.voice != "estimate":
            x = line.samples
            rms = float(np.sqrt(np.mean(x**2))) or 1.0
            peak = float(np.max(np.abs(x))) or 1.0
            voice_m.place_out(x*min(VOICE_RMS/rms, 0.95/peak), start, 1.0)
    stems = {"music": _db(mixer.left), "sfx": _db(sfx_m.left), "voice": _db(voice_m.left, speech > 0)}
    # how far the bed sits under the voice while someone speaks (research loudness-in-render-json,
    # 2026-11-03: The Curious Plot ~29 dB, ours ~13 before SHORT_DUCK; nothing recorded whether it closed)
    under = round(stems["voice"] - _db(mixer.left, speech > 0), 1) if (speech > 0).any() and stems["voice"] > -100 else None
    # how far the effects sit under the voice (owner, 2026-11-29, on a hand-made Short whose wheel and chain
    # noise sat 9 dB under the narration: "the sound is so loud, the audio is too low"); the render refuses
    # under SFX_UNDER_VOICE_MIN (renderer/remotion.py). The pipeline's own videos measured 13-21 dB.
    sfx_under = round(stems["voice"] - stems["sfx"], 1) if stems["voice"] > -100 and stems["sfx"] > -100 else None
    for m in (voice_m, sfx_m):
        mixer.left += m.left
        mixer.right += m.right
    out.mkdir(parents=True, exist_ok=True)
    mixer.write_wav(out/"audio.wav")
    peak, mean = mixer.levels()
    lufs = integrated_lufs(mixer.master())

    physics_clock(timeline_beats, tempo)   # a map experiment's start frame on each beat that shows it (renderer/physics)
    p = style.palette
    logo = channel_pack.logo()
    hexc = lambda c: "#%02x%02x%02x" % c   # noqa: E731
    timeline = {
        "version": 1, "id": script.get("id", "sample"), "format": fmt, "fps": FPS, "width": width, "height": height,
        "durationInFrames": total_frames, "seed": seed, "template": script.get("template"),
        "palette": {"bg": hexc(p.bg), "bgBottom": hexc(p.bg_bottom), "text": hexc(p.text), "muted": hexc(p.muted),
                    "accent": hexc(p.accent), "danger": hexc(p.danger), "panel": hexc(p.panel), "grid": hexc(p.grid),
                    "cast": [hexc(c) for c in p.cast]},
        "figures": figures, "beats": timeline_beats,
        "voices": {"narrator": narrator, **CAST_VOICES}, "speed": speed, "tempo": tempo,
        "music": {"genre": style.genre, "key": style.key, "bpm": style.bpm, **({} if own_sound else {"sfx": style.sfx})},
        "style": {"palette": p.name, "genre": style.genre, "key": style.key, "bpm": style.bpm,
                  **({} if own_sound else {"sfx": style.sfx}),
                  **({"look": (script.get("style") or {})["look"]} if (script.get("style") or {}).get("look") else {})},
        "audio": {"file": "audio.wav", "peak_db": round(peak, 1), "mean_db": round(mean, 1), "stems": stems, "lufs": lufs,
                  **({"music_under_voice_db": under} if under is not None else {}), **({"sfx_under_voice_db": sfx_under} if sfx_under is not None else {}), **({"motif": motif} if motif else {})},
        # the channel's own corner logo (generator/pack.py logo): "sikka", a remotion/public path, or None
        "logo": logo,
        # the channel's cast (channel.json look.cast): "none" for a channel told without characters (the business
        # documentaries, 2026-11-19), whose end card and corner draw no cast; absent for channel #1
        **({"cast": "none"} if end_cast(pack, logo) == "none" else {}),
        "disclaimer": disclaimer, "captions": pack.get("captions", True) is not False,   # channel.json captions: false (Kaise Chalta Hai, owner 2026-11-29)
        "voiceMode": voice, "sources": sources, "currency": fm.currency,
        # A/B variants for this video ({id: "on" | "off"}, generator/experiments.py): scenes read them
        # with flag() in remotion/src/contract/flags.ts, and the render report hands them to the manifest
        "experiments": dict(script.get("experiments") or {}),
        # the board's look (generator/looks.py): from the plan's style, carried into history by the render report
        "look": (script.get("style") or {}).get("look"),
        # the thumbnail card: a cast member reacting, one computed figure, at most four words
        # the promised steps (a level tracker over the beats, studio/hud.tsx; 2026-10-26)
        "structure": _structure(script.get("structure")),
        "thumbnail": _thumbnail(script.get("thumbnail"), figures, results, [b.get("id") for b in script.get("beats") or []]),
        # extra thumbnails for a Test & Compare on YouTube (long videos): thumbnail-b.png, thumbnail-c.png
        "thumbnailVariants": _thumbnail_variants(script, figures, results),
    }
    (out/"timeline.json").write_text(json.dumps(timeline, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    return timeline


def main() -> None:
    import argparse
    ap = argparse.ArgumentParser(description="script.json -> timeline.json + audio.wav")
    ap.add_argument("script", type=Path)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--voice", choices=("kokoro", "estimate"), default="kokoro")
    a = ap.parse_args()
    t = build(json.loads(a.script.read_text(encoding="utf-8")), a.out, a.voice)
    secs = t["durationInFrames"]/FPS
    print(f"{len(t['beats'])} beats, {secs:.1f} s ({math.floor(secs/60)}:{secs % 60:04.1f}), audio peak {t['audio']['peak_db']} dB mean {t['audio']['mean_db']} dB")


if __name__ == "__main__":
    main()
