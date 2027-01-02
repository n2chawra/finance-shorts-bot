"""A channel's pack (multi-channel plan, step 3c): who the channel is, as the pipeline needs it.

`channels/<slug>/channel.json` declares the channel's language, voices, currency, whether its videos
compute numbers, its disclaimer, whether its stories are true, its look and its upload category. The
pipeline reads these instead of channel #1's built-in values; with no file (channel #1 before it
has one, the tests' temporary repos) every value is channel #1's, so nothing changes for it.

    python -m generator.pack check <slug>      what the channel still lacks before samples can be made
    python -m generator.pack scaffold <slug> --name "…" [--language en-us] [--numbers none|simple|finance]
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path

from .channels import SLUG, channel_root, current, default
from .settings import ROOT

# Kokoro v1.0's voices by language prefix (a: US English, b: UK English, e: Spanish, f: French,
# h: Hindi, i: Italian, j: Japanese, p: Brazilian Portuguese, z: Mandarin); f/m = female/male
KOKORO_LANG = {"a": "en-us", "b": "en-gb", "e": "es", "f": "fr", "h": "hi", "i": "it", "j": "ja", "p": "pt-br", "z": "zh"}

DEFAULTS: dict = {
    "name": "Channel",
    "language": "en-us",
    "voices": {"shortsNarrator": "am_michael", "longNarrators": ["hf_alpha", "af_heart", "af_bella", "am_fenrir", "am_puck"]},
    "currency": "USD",
    "currencies": ["USD", "GBP", "EUR", "INR"],
    # "finance": money maths, the number check and money formatting; "simple": plain counts and dates
    # only (no money maths); "none": no computed figures on screen at all
    "numbers": "finance",
    "disclaimer": "Illustrative only. Not financial advice.",
    # "true": sourced facts about real people and businesses (CLAUDE.md); "fiction": stories, never presented as true
    "stories": "true",
    "look": {"cast": "studio", "palettes": None},
    "uploadCategory": "22",
}

NUMBERS = ("finance", "simple", "none")


def path(slug: str | None = None, root: Path = ROOT) -> Path:
    return channel_root(slug, root) / "channel.json"


def load(slug: str | None = None, root: Path = ROOT) -> dict:
    """The channel's pack over channel #1's values (one level deep for nested objects)."""
    f = path(slug, root)
    stored = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}
    out = {**DEFAULTS, **stored}
    if not f.is_file():
        # no pack (channel #1): the dashboard's disclaimer setting, as before. A pack's own disclaimer is
        # never filled from it, so a new channel can't inherit "Not financial advice" by accident
        from .settings import load as load_settings
        out["disclaimer"] = load_settings(root)["disclaimer"]
    for k in ("voices", "look"):
        out[k] = {**DEFAULTS[k], **(stored.get(k) or {})}
    return out


def logo(slug: str | None = None, root: Path = ROOT) -> str | None:
    """The corner logo a channel's videos carry (owner, 2026-11-18: nothing inherited from another channel).

    "sikka": channel #1's drawn mascot (no pack, or a pack that says `"logo": "sikka"`); otherwise the
    channel's own `branding/avatar.png`, copied to `remotion/public/brand/<slug>/avatar.png` and returned
    as that public path; None (no logo) when the channel has neither."""
    slug = slug or current()
    f = path(slug, root)
    if not f.is_file():
        return "sikka"
    if json.loads(f.read_text(encoding="utf-8")).get("logo") == "sikka":
        return "sikka"
    src = channel_root(slug, root) / "branding" / "avatar.png"
    if not src.is_file():
        return None
    rel = f"brand/{slug}/avatar.png"
    dst = root / "remotion" / "public" / rel
    data = src.read_bytes()
    if not dst.is_file() or dst.read_bytes() != data:
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_bytes(data)
    return rel


# The slowest a channel's own narrator may speak (owner, 2026-11-23: "if some feedback looks good for all channels,
# change for all"). Three channels' owner notes asked for a faster pace (How Tech Works Shorts 0.92 -> 1.0, Disaster
# Desk long 0.92 -> 1.15, Rise & Fall to 1.5x its references), and none asked for slower except channel #1's
# 215-word long videos (tempo 1.5, 4 Nov). So no channel's narrator goes under about 164 words a minute in a Short
# or 189 in a long video; a faster channel.json value is kept.
MIN_SPEED = {"short": 1.0, "long": 1.15}


# The owner's pace notes, applied at once (owner, 2026-11-19: "the feedback I have goes straight away, don't add it
# as a test"). channel.json is the owner's file, so a note lands here; it wins only when it is faster than
# channel.json, so the owner raising voiceSpeed there later takes over by itself.
OWNER_PACE: dict[str, dict[str, float]] = {
    # "Just increase the pace a little bit" (v-20261119-01): 0.92 -> 1.0, about 151 -> 164 words a minute;
    # "Increase the pace by 1.3x" (v-20261215-22, 16 Dec): 1.0 -> 1.3, about 164 -> 213 words a minute
    "how-tech-and-ai-actually-work-chips-ai-p": {"short": 1.3},
    # "Increase the pace by 1.25" (v-20261130-71, 30 Nov): Hindi Shorts 1.15 -> 1.44, about 188 -> 235 words a
    # minute (the soft start of 29 Nov stays, so the first word is not rushed)
    "kaise-chalta-hai": {"short": 1.44},
}


def voice_speed(fmt: str, slug: str | None = None, root: Path = ROOT) -> float | None:
    """The channel's own narrator speed for a format (channel.json `voiceSpeed`: {"short": x, "long": y}, the
    total speed the voice is spoken at), or None for the platform's default (channel #1's pace). A channel
    never inherits another's pace (owner, 2026-11-18: the tech channel's sample spoke at 229 words a minute,
    channel #1's money-Shorts pace, against its references' 151)."""
    v = (load(slug, root).get("voiceSpeed") or {}).get(fmt)
    own = float(v) if isinstance(v, (int, float)) else None
    note = OWNER_PACE.get(slug or current(), {}).get(fmt)
    if note is not None and (own is None or note > own):   # a channel without its own pace takes the note (slower too)
        own = note
    if own is not None and fmt in MIN_SPEED:
        own = max(own, MIN_SPEED[fmt])
    return own


# The Parler narrator's speed over its own pace (renderer/engine/stretch.py keeps the pitch). Parler ignores voiceSpeed
# (that is Kokoro's speed), so a Hindi channel's pace notes land here; channel.json `parlerSpeed` ({"short": x,
# "long": y}) is the owner's own value and wins. 1.0 (Parler's own pace, ~170-190 words a minute) otherwise.
PARLER_PACE: dict[str, dict[str, float]] = {
    # "Improve the speed of videos to 1.25x" (v-20261212-71, owner 12 Dec): about 190 -> 240 words a minute
    "kaise-chalta-hai": {"short": 1.25, "long": 1.25},
}


def parler_speed(fmt: str, slug: str | None = None, root: Path = ROOT) -> float:
    """The speed a Parler narrator ("parler:<Speaker>") is spoken at, over Parler's own pace (0.8-1.6)."""
    own = load(slug, root).get("parlerSpeed")
    v = own.get(fmt) if isinstance(own, dict) else own   # one number covers both formats
    if isinstance(v, bool) or not isinstance(v, (int, float)):
        v = PARLER_PACE.get(slug or current(), {}).get(fmt, 1.0)
    return min(1.6, max(0.8, float(v)))


def voice_ok(name: str) -> bool:
    """A Kokoro voice (am_michael, hf_alpha …) or an owner-approved Parler speaker ("parler:Rohit", Hindi only)."""
    if name.startswith("parler:"):
        from renderer.engine.parler import SPEAKERS
        return name.split(":", 1)[1] in SPEAKERS
    return len(name) > 3 and name[0] in KOKORO_LANG and name[1] in "fm" and name[2] == "_"


def voice_lang(name: str) -> str:
    """The language a voice speaks: Kokoro's from its first letter; Parler's Indic speakers speak Hindi here."""
    return "hi" if name.startswith("parler:") else KOKORO_LANG[name[0]]


def invented_people(p: dict) -> bool:
    """Whether a true-story channel may put invented everyday people in its stories (channel.json
    `characters.invented`; Built Like That, owner 2027-01-01). The facts stay sourced; the writer, fact
    review, story editor and QA prompts read the same key. Off for every channel that doesn't set it."""
    c = p.get("characters")
    return isinstance(c, dict) and c.get("invented") is True


def pack_problems(p: dict) -> list[str]:
    out = []
    if p.get("characters") is not None and not (isinstance(p["characters"], dict) and isinstance(p["characters"].get("invented"), bool)):
        out.append('characters is {"invented": true or false}')
    if invented_people(p) and p.get("stories") == "true" and "invented" not in str(p.get("disclaimer") or "").lower():
        out.append("characters.invented: the disclaimer must say the people shown are invented")
    by = p.get("hookNamesBy")
    if by is not None and (isinstance(by, bool) or not isinstance(by, int) or not 1 <= by <= 2):
        out.append("hookNamesBy is 1 or 2: the spoken beat by which a Short names its subject")
    mx = p.get("structureMix")
    if mx is not None and not (isinstance(mx, dict) and re.fullmatch(r"\d{8}", str(mx.get("since") or ""))
                               and all(isinstance(mx.get(k), (int, float)) for k in ("min", "max")) and 0 <= mx["min"] < mx["max"] <= 1):
        out.append('structureMix is {"since": "YYYYMMDD", "min": 0-1, "max": 0-1}')
    if p.get("numbers") not in NUMBERS:
        out.append(f"numbers must be one of {', '.join(NUMBERS)}")
    if p.get("stories") not in ("true", "fiction"):
        out.append("stories must be true or fiction")
    if not str(p.get("disclaimer") or "").strip():
        out.append("disclaimer is empty: every channel carries one (a fiction channel says the story is made up)")
    voices = p.get("voices") or {}
    if "shortsNarrators" in voices and not isinstance(voices["shortsNarrators"], list):
        out.append("voices.shortsNarrators is a list of Kokoro voices the Shorts rotate through")
    for v in [voices.get("shortsNarrator"), *(voices.get("longNarrators") or []), *(voices.get("shortsNarrators") or [])]:
        if not v or not voice_ok(str(v)):
            out.append(f"voice {v!r} is not a Kokoro voice (like am_michael, bf_emma, hf_alpha) or a Parler speaker (parler:Rohit)")
    lang = str(p.get("language") or "")
    narrator = str(voices.get("shortsNarrator") or "")
    for v in [narrator, *(voices.get("shortsNarrators") or [])]:
        if v and voice_ok(str(v)) and voice_lang(str(v)).split("-")[0] != lang.split("-")[0]:
            out.append(f"the Shorts narrator {v!r} speaks {voice_lang(str(v))}, the channel is {lang!r}")
    for v in voices.get("longNarrators") or []:   # Kokoro's Indian voices may speak English (channel #1); Parler's only Hindi
        if str(v).startswith("parler:") and lang.split("-")[0] != "hi":
            out.append(f"the narrator {v!r} speaks hi, the channel is {lang!r}")
    if p.get("currency") not in (p.get("currencies") or []):
        out.append("currency must be one of currencies")
    snd = p.get("sound")
    if snd is not None:   # a channel's own sound: its beds and effects, never channel #1's money sounds
        from renderer.engine.music_constants import ALL_BPM
        if not snd.get("genres") or any(g not in ALL_BPM for g in snd["genres"]):
            out.append(f"sound.genres must be beds the music engine makes ({', '.join(ALL_BPM)})")
        if not snd.get("sfx"):
            out.append("sound.sfx lists the effects the channel may use")
        for key, hi in (("bedLevel", 2.0), ("duck", 1.0)):   # a number, or {"short": x, "long": y} per format
            v = snd.get(key)
            vals = v.items() if isinstance(v, dict) else [] if v is None else [("", v)]
            if isinstance(v, dict) and not v or any(
                    (k and k not in ("short", "long")) or isinstance(x, bool) or not isinstance(x, (int, float)) or not 0 <= x <= hi
                    for k, x in vals if not str(k).startswith("_")):
                out.append(f'sound.{key} is a number from 0 to {hi:g}, or {{"short": x, "long": y}}')
        per = snd.get("sfxPerMinute")   # {"short": n, "long": n}: enforced by the timeline builder
        if per is not None and (not isinstance(per, dict) or not per or any(
                k not in ("short", "long") or not isinstance(v, (int, float)) or v <= 0 for k, v in per.items())):
            out.append('sound.sfxPerMinute is {"short": n, "long": n}, effects a minute per format (n > 0)')
        drop = snd.get("preRevealDrop")  # {"db": -20, "sec": 2.0, "shortSec": 0.4}: the bed's dip before a reveal
        if drop is not None and (not isinstance(drop, dict) or not isinstance(drop.get("db"), (int, float)) or drop["db"] >= 0
                                 or any(not isinstance(drop.get(k, 1), (int, float)) or drop.get(k, 1) <= 0 for k in ("sec", "shortSec"))
                                 or "sec" not in drop):
            out.append("sound.preRevealDrop is {db (< 0), sec, shortSec (seconds, > 0)}")
    vs = p.get("voiceSpeed")   # {"short": x, "long": y}: the narrator's total speed, the channel's own
    if vs is not None and (not isinstance(vs, dict) or any(
            not k.startswith("_") and (k not in ("short", "long") or not isinstance(v, (int, float)) or not 0.6 <= v <= 1.6)
            for k, v in vs.items())):
        out.append('voiceSpeed is {"short": x, "long": y}, the narrator’s speed between 0.6 and 1.6')
    length = p.get("length")   # {"short": [min, max], "long": [min, max]} seconds: the channel's own, never another's
    if length is not None and (not isinstance(length, dict) or any(
            k not in ("short", "long") or not isinstance(v, list) or len(v) != 2
            or not all(isinstance(x, (int, float)) for x in v) or not 0 < v[0] < v[1] for k, v in length.items() if not k.startswith("_"))):
        out.append('length is {"short": [min, max], "long": [min, max]} in seconds, min < max')
    if not str(p.get("uploadCategory") or "").isdigit():
        out.append("uploadCategory must be a YouTube category id (22 People & Blogs, 27 Education, 28 Science & Technology…)")
    return out


def _json(f: Path, default=None):
    try:
        return json.loads(f.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return default


def check(slug: str, root: Path = ROOT) -> list[str]:
    """What a channel still lacks before its sample videos can be made (the build phase's done-ness)."""
    d = channel_root(slug, root)
    if not d.is_dir():
        return [f"channels/{slug}/ does not exist: run scaffold"]
    out = [f"channel.json: {x}" for x in pack_problems(load(slug, root))]
    if not (d / "channel.json").is_file():
        out.append("channel.json is missing")
    if not ((_json(d / "channel.json", {}) or {}).get("length") or {}).get("short"):
        out.append('channel.json: length {"short": [min, max]} (and "long" when it makes long videos): the channel’s own, from its research')
    profile = (d / "profile.md").read_text(encoding="utf-8") if (d / "profile.md").is_file() else ""
    if len(profile.split()) < 150 or "TODO" in profile:
        out.append("profile.md: who the channel is for, what it covers, where facts come from (150+ words, no TODO)")
    formats = (_json(d / "research" / "formats.json", {}) or {}).get("formats") or []
    shorts = [f for f in formats if f.get("format") == "short" and not f.get("retired")]
    if len(shorts) < 3 or not any(f.get("tier") == "core" for f in shorts):
        out.append("research/formats.json: at least 3 Short formats from the research, one of them tier core")
    # the planner only offers a format with a reference video at MIN_VIEWS (`examples`, generator/formats.py)
    from . import formats as _formats
    before = os.environ.get("CHANNEL")
    os.environ["CHANNEL"] = slug          # formats.load reads the channel the environment names
    try:
        plannable = _formats.load(root, "short")
    finally:
        if before is None:
            os.environ.pop("CHANNEL", None)
        else:
            os.environ["CHANNEL"] = before
    if formats and not any(f.get("tier") == "core" for f in plannable):
        out.append(f"research/formats.json: no core Short format the planner can use: each needs `examples` with a video of {_formats.MIN_VIEWS:,}+ views")
    for f in formats:
        missing = [k for k in ("id", "format", "name", "hook", "beats", "tier") if not f.get(k)]
        if missing:
            out.append(f"research/formats.json {f.get('id', '?')}: missing {', '.join(missing)}")
    if not ((_json(d / "research" / "shapes.json", {}) or {}).get("shapes")):
        out.append("research/shapes.json: the story shapes (start from the shared library)")
    topics = (_json(d / "research" / "topics.json", {}) or {}).get("topics") or []
    pack = load(slug, root)
    if len(topics) < 15:
        out.append(f"research/topics.json: 15–20 first topics (has {len(topics)})")
    if pack["stories"] == "true":
        unsourced = [t.get("id", "?") for t in topics if not t.get("facts")]
        if unsourced:
            out.append(f"research/topics.json: true stories need sourced facts; none on {', '.join(unsourced[:5])}")
    if not (d / "prompts" / "recipe.md").is_file():
        out.append("prompts/recipe.md: the champion recipe (length, topic kinds, opening rules, look) for the writer")
    if not (d / "prompts" / "lessons.md").is_file():
        out.append("prompts/lessons.md: start from the general lessons")
    if pack["look"].get("engine") == "doc" and not (d / "prompts" / "director.md").is_file():
        out.append("prompts/director.md: how the director turns each beat into a doc beat (look.engine doc; appended to "
                   "generator/prompts/director.md by python -m generator.run prompt director)")
    backlog = _json(d / "cycle" / "backlog.json", {}) or {}
    if not backlog.get("candidates"):
        out.append("cycle/backlog.json: the weekly loop's first challengers from the research")
    if not (d / "market.json").is_file():
        out.append("market.json: the niche's searches for the daily market scan")
    for f in ("advice.md", "families.json"):
        if not (d / "research" / f).is_file():
            out.append(f"research/{f}: from the full research")
    return out


GENERAL_LESSONS = """# Lessons from our own videos

Each lesson is a mistake that cost viewers, written by the reviewer (agents/reviewer.md) from where viewers
left. The writer follows them and QA enforces them. A new channel starts with channel #1's general ones.

## 1. The first frame names the subject (general)
Seen in: channel #1's first month, 55–76% swiped away when the title and first second held the subject back.
Fix: the title and the first spoken sentence name who or what the video is about.

## 2. Only what is true (general)
Seen in: channel #1, invented examples lost to real, named stories.
Fix: a true channel tells sourced facts about real, named people or things; a fiction channel says so.

## 3. No reaction shots (general)
Seen in: channel #1, shots of a character reacting were where viewers left.
Fix: every picture shows the thing being said.

## 4. The payoff is the most surprising fact (general)
Fix: hold the most surprising figure or fact for the payoff, and make the last line loop into the first.

## 5. Narration is never slow (general)
Seen in: the owner's notes on How Tech Works (Shorts), Disaster Desk (long) and Rise & Fall: "increase the pace".
Fix: no channel's narrator speaks under about 164 words a minute in a Short or 189 in a long video (generator/pack.py MIN_SPEED enforces it).

## 6. Show what happens, not only the count (general)
Seen in: Disaster Desk's Hyatt long video, 22 Nov: "only showing death counts is not enough. Make that scenes."
Fix: when a line says what happened to people or things, the beat shows it happening in the place (the crowd under the walkway, the cars on the bridge), never gory (director.md).

## 7. Every picture once (general)
Seen in: Rise & Fall, 20 Nov: "the same 3 sneaker photos reused and almost no effects" (two Shorts marked stale).
Fix: a photo or picture is in one beat of a Short (the loop beat may repeat the first), two of a long video at most; the code check fails a repeat (renderer/remotion.py picture_once_problems).

## 8. A named place, company or person shows its real mark (general)
Seen in: Geography's Russia Short, 23 Nov: "Where is the flag of Russia??" (its area grew in plain red); channel #1's Squid Game and Apple/Google notes.
Fix: a country on the map shows its flag (the code check fails a map video whose named country never gets one), a company its logo, a person their photo head.

## 9. A long video's first sentence states the stakes (general)
Seen in: Disaster Desk's Hyatt long video, 22 Nov: the hook was "good only for people who want to see the full video".
Fix: the first sentence says the small cause and how big it got, in plain words (agents/studio.md); the title stays free of it.
"""


def scaffold(slug: str, name: str, root: Path = ROOT, language: str = "en-us", numbers: str = "none") -> list[str]:
    """The folders and starting files of a new channel. Never overwrites a file that exists."""
    if not SLUG.match(slug) or slug == default():
        raise ValueError(f"bad slug {slug!r} (and channel #1 is never scaffolded)")
    d = channel_root(slug, root)
    narrator = {"en-us": "am_michael", "en-gb": "bm_george", "hi": "hm_omega", "es": "em_alex", "fr": "ff_siwis",
                "it": "im_nicola", "pt-br": "pm_alex", "ja": "jm_kumo", "zh": "zm_yunxi"}.get(language, "am_michael")
    files: dict[str, object] = {
        "channel.json": {**DEFAULTS, "name": name, "language": language, "numbers": numbers,
                         "voices": {"shortsNarrator": narrator, "longNarrators": [narrator]},
                         "disclaimer": "", "look": {"cast": "none", "palettes": None},
                         "note": "Written by the /new-channel build phase from research/advice.md. generator/pack.py reads it."},
        "profile.md": f"# {name}\n\nTODO: who it is for, what it covers, where facts come from, the rules of its field.\n",
        "research/formats.json": {"note": "The niche's formats, tiers from research/families.json.", "seen": [], "formats": []},
        "research/topics.json": {"note": "First topics from the research, with sourced facts.", "topics": []},
        "research/thumbnails.json": {"refs": []},
        "history/history.json": [],
        "metrics/videos.json": {"videos": []},
        "experiments.json": {"experiments": []},
        "cycle/backlog.json": {"note": "The weekly loop's challengers, from the research.", "candidates": []},
        "prompts/lessons.md": GENERAL_LESSONS,
        "market.json": {"note": "The niche's searches for market.yml.", "queries": []},
        "setup.json": {"stage": "build", "note": "Building the channel pack"},
    }
    shared_shapes = channel_root(default(), root) / "research" / "shapes.json"
    if shared_shapes.is_file():
        # the shape library is shared knowledge about story order; the channel keeps the ones its niche uses
        files["research/shapes.json"] = json.loads(shared_shapes.read_text(encoding="utf-8"))
    made = []
    for rel, body in files.items():
        f = d / rel
        if f.exists():
            continue
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(body if isinstance(body, str) else json.dumps(body, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        made.append(f"channels/{slug}/{rel}")
    (d / "videos").mkdir(exist_ok=True)
    return made


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="generator.pack")
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("check")
    c.add_argument("slug", nargs="?")
    s = sub.add_parser("scaffold")
    s.add_argument("slug")
    s.add_argument("--name", required=True)
    s.add_argument("--language", default="en-us")
    s.add_argument("--numbers", choices=NUMBERS, default="none")
    sub.add_parser("show").add_argument("slug", nargs="?")
    a = ap.parse_args(argv)
    if a.cmd == "check":
        problems = check(a.slug or current())
        print("\n".join(f"FAIL: {p}" for p in problems) or "OK: the pack is complete")
        return 1 if problems else 0
    if a.cmd == "scaffold":
        made = scaffold(a.slug, a.name, language=a.language, numbers=a.numbers)
        print("\n".join(made) or "nothing to make: every file exists")
        return 0
    print(json.dumps(load(a.slug or current()), indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
