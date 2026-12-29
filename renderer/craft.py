"""Craft gates: refuse a video that looks templated (owner, 2026-10-21: "numbers in a box, two lines
of text, most of the screen empty, every video works like a template"). Numbers in code, like the
liveliness gate, so routines can't drift back. See .claude/skills/motion-direction.

Frames (the QA stills, one every few seconds):
  empty     share of a still that is flat background: 8x8-pixel tiles of a small copy with almost no
            colour variation. A still over EMPTY_STILL is "empty"; more than EMPTY_SHARE of the
            stills empty fails the video.
  same      consecutive stills that look alike (64-bit difference hash within SAME_BITS bits). More
            than SAME_SHARE of the pairs alike fails: the picture isn't changing.

Shots (the timeline):
  system    at least SHOT_SHARE of the beats are composed shots (`shot` or the custom `hook`), not
            the old fixed layouts
  sizes     at least 3 shot sizes in a Short and 4 in a long video; never the same opening size
            four shots in a row; a close or extreme shot at least every CLOSE_EVERY seconds
  sets      no set in more than SET_RUN consecutive shots, nor in more than SET_SHARE of them
"""
from __future__ import annotations

import json
import math
from pathlib import Path

from generator.channels import cpath

import re

import numpy as np
from PIL import Image

from .advice import note

EMPTY_TILE_STD = 7.0     # a tile this flat (0-255 levels) is plain background
EMPTY_STILL = 0.55
EMPTY_SHARE = 0.15
SAME_BITS = 5
SAME_SHARE = 0.2
SHOT_SHARE = 0.6
CLOSE_EVERY = 15.0
SET_RUN = 2
SET_SHARE = {"short": 0.45, "long": 0.25}
SIZES_NEEDED = {"short": 3, "long": 4}
SHOT_SCENES = ("shot", "hook", "build", "custom", "framework", "type", "journey", "stats", "case", "board", "directed", "doc")
# the board (studio/board.tsx, 2026-11-02) holds a still camera on one stage by design: it counts as a
# composed picture and as a close look (its header and panels fill the frame), never against shot sizes
DOCU = ("framework", "type", "journey", "stats", "case")   # full-frame documentary devices
DOCU_SIZE = {"framework": "wide", "journey": "wide", "stats": "medium", "type": "close", "case": "close", "board": "close"}   # how each frames   # composed beats (build and custom since 2026-10-26)
# covers (owner, 2026-10-24: "the thumbnails look the same with different texts"): measured on the
# real covers, the same layout with new words is 3-11 bits apart, different pictures 19 or more
COVER_SAME_BITS = 12
COVER_WINDOW = 6


def empty_share(img: Image.Image) -> float:
    """How much of a still is flat background (0..1)."""
    small = np.asarray(img.convert("RGB").resize((96, 170) if img.height > img.width else (170, 96)), dtype=np.float32)
    h, w = small.shape[0] // 8 * 8, small.shape[1] // 8 * 8
    tiles = small[:h, :w].reshape(h // 8, 8, w // 8, 8, 3).transpose(0, 2, 1, 3, 4).reshape(-1, 64, 3)
    return float((tiles.std(axis=1).max(axis=1) < EMPTY_TILE_STD).mean())


def dhash(img: Image.Image) -> int:
    g = np.asarray(img.convert("L").resize((9, 8)), dtype=np.int16)
    bits = (g[:, 1:] > g[:, :-1]).flatten()
    return int("".join("1" if b else "0" for b in bits), 2)


def frame_problems(stills: list[Path], fps: int = 30) -> list[str]:
    """Empty and repeated pictures among the QA stills (named f<frame>.jpg)."""
    if len(stills) < 3:
        return []
    imgs = [Image.open(p) for p in stills]
    sec = [int(p.stem[1:]) / fps if p.stem[1:].isdigit() else i for i, p in enumerate(stills)]
    out = []
    empty = [s for s, im in zip(sec, imgs) if empty_share(im) > EMPTY_STILL]
    if len(empty) / len(imgs) > EMPTY_SHARE:
        out.append(f"{len(empty)} of {len(imgs)} stills are mostly empty background (at {', '.join(f'{s:.0f} s' for s in empty[:6])}): "
                   f"fill the frame (a set, the cast big, money as a thing)")
    hashes = [dhash(im) for im in imgs]
    alike = [sec[i + 1] for i in range(len(hashes) - 1) if bin(hashes[i] ^ hashes[i + 1]).count("1") <= SAME_BITS]
    if len(alike) / (len(hashes) - 1) > SAME_SHARE:
        out.append(f"{len(alike)} of {len(hashes) - 1} consecutive stills look the same (at {', '.join(f'{s:.0f} s' for s in alike[:6])}): "
                   f"change the set, the shot size or what is on screen")
    return out


MAX_CUTS_ONE_SET = 4    # hard changes in a build-up Short (the references: ~4 in 39-47 s)
MAX_WHIPS_ONE_SET = 1


def _one_set() -> bool:
    """Kaise Chalta Hai (owner, 2026-11-29): one place and one hero machine built up a part at a time, the
    camera flowing between beats (`match`); its videos are never told to move to another set."""
    try:
        from generator import pack
        return bool((pack.load().get("look") or {}).get("oneSet"))
    except Exception:
        return False


def _cut_problems(shots: list[dict]) -> list[str]:
    """Hard changes between beats on a one-set channel: cuts only for a change of place or scale, a whip at most
    once ("whooshes every 3 seconds make the viewer lose concentration", owner 2026-11-29)."""
    kinds = [b.get("transition") or "cut" for b in shots[1:]]
    hard = sum(1 for k in kinds if k != "match")
    whips = sum(1 for k in kinds if k in ("whip", "zoom-through"))
    out = []
    if hard > MAX_CUTS_ONE_SET:
        out.append(note(f"{hard} hard changes between beats (at most {MAX_CUTS_ONE_SET} on a one-set channel): give beats on the "
                        f"same set `transition: \"match\"` and keep the camera flowing"))
    if whips > MAX_WHIPS_ONE_SET:
        out.append(note(f"{whips} whips (at most {MAX_WHIPS_ONE_SET}, only for a big jump into the machine)"))
    return out


def _pace_problems(tl: dict) -> list[str]:
    """A channel's longest spoken line (channel.json pace.maxLineSec; Kaise Chalta Hai 4.5 s, owner 2026-11-29: long
    lines made the picture wait and the Short feel slow). Each beat whose line runs longer is named."""
    try:
        from generator import pack
        most = float(((pack.load().get("pace") or {}).get("maxLineSec")) or 0)
    except Exception:
        return []
    if not most:
        return []
    def spoken(b: dict) -> float:
        words = (b.get("voice") or {}).get("words") or []
        return words[-1]["e"] - words[0]["s"] if words else 0.0
    long = [f"{b['id']} {spoken(b):.1f} s" for b in tl["beats"] if b.get("say") and spoken(b) > most]
    return [f"lines over {most:g} s: {', '.join(long)}: split each into two lines, one idea each, each with its own event"] if long else []


def shot_problems(tl: dict) -> list[str]:
    """Shot-system rules on a timeline."""
    fmt, fps, beats = tl["format"], tl["fps"], tl["beats"]
    shots = [b for b in beats if b["scene"] in SHOT_SCENES]
    counted = [b for b in beats if b["scene"] not in ("chapter", "end")]
    out = []
    if counted and len(shots) / len(counted) < SHOT_SHARE:
        out.append(f"only {len(shots)} of {len(counted)} beats are composed shots (`shot`/`hook`); at least "
                   f"{SHOT_SHARE:.0%} must be: the old fixed layouts look like a template")
    if not shots:
        return out
    sizes_seen: set[str] = set()
    opening: list[str] = []
    closes: list[float] = [0.0]
    sized = [b for b in shots if b["scene"] != "board"]
    if len(sized) < 4 and len(sized) < len(shots):      # a board-led video: the camera rules don't apply
        return out
    for b in shots:
        if b["scene"] == "board":
            closes.append(b["from"] / fps)
            continue
        keys = ((b["params"].get("camera") or []) + [{"size": a.get("size", "close")} for a in b["params"].get("actions") or [] if isinstance(a, dict) and a.get("do") == "focus"]
                if b["scene"] in ("shot", "build") else (b["params"].get("camera") or [{"size": DOCU_SIZE.get(b["scene"], "medium")}]))   # a custom beat may declare its sizes
        if b["scene"] == "build" and not keys:
            keys = [{"size": "wide"}]
        sizes = [k.get("size", "medium") for k in keys] or ["medium"]
        sizes_seen.update(sizes)
        opening.append(sizes[0])
        if any(s in ("close", "extreme") for s in sizes):
            closes.append(b["from"] / fps)
    closes.append(tl["durationInFrames"] / fps)
    if len(sizes_seen) < SIZES_NEEDED[fmt]:
        out.append(note(f"only {len(sizes_seen)} shot sizes ({', '.join(sorted(sizes_seen))}); a {fmt} video needs at least "
                   f"{SIZES_NEEDED[fmt]} of wide, medium, close, extreme"))
    for i in range(len(opening) - 3):
        if len(set(opening[i:i + 4])) == 1:
            out.append(note(f"four shots in a row open {opening[i]} (from {shots[i]['id']!r}): vary the shot size"))
            break
    gap = max(b - a for a, b in zip(closes, closes[1:]))
    if gap > CLOSE_EVERY:
        out.append(note(f"{gap:.0f} s without a close or extreme shot (at most {CLOSE_EVERY:.0f} s): emotion lives in close-ups"))
    # a build world stays and fills up phrase by phrase (The Curious Plot's way): only shots rotate sets;
    # a directed beat's set is the place its line happens in (one per place when it cuts between them)
    out += _pace_problems(tl)
    if _one_set():   # a build-up channel (channel.json look.oneSet): one place, few cuts, the camera flows
        return out + _cut_problems(shots)
    rule, fresh = _opening_rule(), re.search(r"-(\d{8})-", str(tl.get("id") or ""))
    if rule and fmt == "short" and fresh and fresh.group(1) >= str(rule["since"]):
        return out                       # the opening rule owns the places here (opening_problems; lived_problems counts them after 10 s), never "move elsewhere"
    sets = [x for b in shots for x in (places(b) if b["scene"] in ("directed", "doc") else [b["params"].get("set", "flat")] if b["scene"] == "shot" else [])]
    run = 1
    for a, b in zip(sets, sets[1:]):
        run = run + 1 if a == b else 1
        if run > SET_RUN:
            out.append(note(f"set {a!r} in {run} shots in a row: move the story somewhere else"))
            break
    if len(sets) >= 6:
        top = max(set(sets), key=sets.count)
        if sets.count(top) / len(sets) > SET_SHARE[fmt]:
            out.append(note(f"set {top!r} in {sets.count(top)} of {len(sets)} shots (at most {SET_SHARE[fmt]:.0%})"))
    return out


# ---------------- a calm camera in long videos (owner, 2026-11-24) ----------------
# On How Tech Works' L-20261124-21: "too many zoom in and zoom outs it was very difficult to actually keep
# an eye on whats happening. so keep it low only when actually its needed". That video changed shot size
# every 1.3 s and went close-medium-close inside 4 s 116 times. A long video changes size only when the
# line needs it; between changes the camera drifts, pans or orbits at the same size.
CALM_EVERY = 5.0          # seconds of directed beats per shot-size change, on average (long videos)
PINGPONG_SEC = 4.0        # A -> B -> A inside this many seconds is a zoom in and straight back out
PINGPONG_MAX = 3


def camera_problems(tl: dict) -> list[str]:
    """Shot-size churn in a long video's directed beats (params.camera: size on a word or a second)."""
    if tl.get("format") != "long":
        return []
    fps = tl["fps"]
    changes, secs, quick = 0, 0.0, []
    for b in tl["beats"]:
        if b.get("scene") not in PLACED:
            continue
        ev = b.get("events") or {}
        keys = []
        for c in (b.get("params") or {}).get("camera") or []:
            if not isinstance(c, dict):
                continue
            f = ev.get(c["at"]) if isinstance(c.get("at"), str) else None
            keys.append(((f if isinstance(f, (int, float)) else float(c.get("sec") or 0) * fps) / fps, c.get("size", "medium")))
        keys.sort(key=lambda k: k[0])
        sizes = [k[1] for k in keys]
        changes += sum(1 for a, z in zip(sizes, sizes[1:]) if a != z)
        quick += [b["id"] for i in range(2, len(keys))
                  if keys[i][1] == keys[i - 2][1] != keys[i - 1][1] and keys[i][0] - keys[i - 2][0] < PINGPONG_SEC]
        secs += b.get("frames", 0) / fps
    out = []
    if changes and secs / changes < CALM_EVERY:
        out.append(f"the camera changes shot size every {secs / changes:.1f} s ({changes} changes in {secs:.0f} s of shots); "
                   f"a long video changes size at most once every {CALM_EVERY:.0f} s on average: keep one size per idea and "
                   f"let it drift, pan or orbit (a same-size key or a moment still counts for the picture gap), and zoom only on the word that needs it (owner: too many zoom in and outs)")
    if len(quick) > PINGPONG_MAX:
        seen = list(dict.fromkeys(quick))
        out.append(f"{len(quick)} zooms in and straight back out within {PINGPONG_SEC:.0f} s (beats {', '.join(seen[:6])}); "
                   f"at most {PINGPONG_MAX}: hold the closer size until the idea is done, or don't push in")
    return out


# ---------------- a new picture every 3-5 s in a Short (research adopt dd-short-long-beat-check, 2026-12-04) ----------------
# Disaster Desk's newest Shorts had beats of 9.3-9.4 s; the best-held ones had the shortest beats. A long directed
# beat keeps the rule when its camera changes size inside it; one that holds a size past HOLD_MAX gets a note.
HOLD_MAX = 6.0


def hold_problems(tl: dict) -> list[str]:
    """Directed Shorts beats that hold one shot size (params.camera) for more than HOLD_MAX seconds."""
    if tl.get("format") == "long":
        return []
    fps, out = tl["fps"], []
    for b in tl["beats"]:
        if b.get("scene") not in PLACED or not b.get("frames"):
            continue
        ev, keys = b.get("events") or {}, []
        for c in (b.get("params") or {}).get("camera") or []:
            if isinstance(c, dict):
                f = ev.get(c["at"]) if isinstance(c.get("at"), str) else None
                keys.append(((f if isinstance(f, (int, float)) else float(c.get("sec") or 0) * fps) / fps, c.get("size", "medium")))
        keys.sort(key=lambda k: k[0])
        cuts = [0.0] + [t for (t, z), (_, a) in zip(keys[1:], keys) if z != a] + [b["frames"] / fps]
        held = max(y - x for x, y in zip(cuts, cuts[1:]))
        if held > HOLD_MAX:
            out.append(note(f"beat {b['id']!r} holds one shot size for {held:.1f} s (at most {HOLD_MAX:.0f} s in a Short): "
                            f"change size on a word inside it, or split the line into two beats"))
    return out


# approved directed videos kept as teaching examples (videos/<id>/script.json of the current channel). Empty since
# 2026-11-23: the first one (v-directed-netflix) went with its channel.
REFERENCES: tuple[str, ...] = ()


def reference_scripts(skip: str = "") -> list[tuple[str, dict]]:
    """The reference videos' scripts, so a new video can't copy their places."""
    out = []
    for vid in REFERENCES:
        f = cpath(Path(__file__).resolve().parent.parent, "videos") / vid / "script.json"
        if vid != skip and f.is_file():
            out.append((vid, json.loads(f.read_text(encoding="utf-8"))))
    return out


PLACED = ("directed", "doc")   # the beats whose params.place says where the line happens


def places(b: dict) -> list[str]:
    """Where a directed beat happens (params.place: one place, or a list when it cuts between places)."""
    p = (b.get("params") or {}).get("place")
    return [x.strip().lower() for x in ([p] if isinstance(p, str) else p if isinstance(p, list) else []) if isinstance(x, str) and x.strip()]


def cover_problems(cover: Path, earlier: list[tuple[str, Path]]) -> list[str]:
    """A cover that looks like one of the last COVER_WINDOW covers of its format (`earlier`: id, path)."""
    if not cover.is_file():
        return []
    mine = dhash(Image.open(cover))
    for vid, path in earlier[-COVER_WINDOW:]:
        if path.is_file() and bin(mine ^ dhash(Image.open(path))).count("1") <= COVER_SAME_BITS:
            return [f"the cover looks like {vid}'s: pick another frame (`thumbnail.at`) or layout, so the channel page "
                    f"doesn't show the same picture twice"]
    return []


# ---------------- the picture follows the words (owner, 2026-10-26) ----------------
# "animation should be dynamic to the script, not hardcoded props". Measured on the references:
# Zack D. Films shows every phrase literally, The Curious Plot adds or changes a thing on every
# phrase; our Shorts changed the picture by rule, not with the words.
VISUAL_GAP = 2.5          # seconds: something new on screen at least this often (shot and build beats)
LITERAL_SHARE = 0.7       # of a build beat's actions name a thing said around that moment
LITERAL_WINDOW = 1.2      # seconds either side of the action
OWN_PROPS_MIN = 8         # distinct props of its own a video's build beats use
PROP_OVERLAP_MAX = 0.3    # share of its props any of the last PROP_WINDOW videos also used
PROP_WINDOW = 10
PLACE_WINDOW = 5          # a directed video's places, against this many recent videos
PLACE_OVERLAP_MAX = 0.5
SHARED_PROPS = {"note", "coin", "cash", "box"}
FREE_VERBS = {"focus", "glow", "shake", "header", "equation", "term", "bars", "ring", "grid", "calendar", "buttons",
              "click", "person", "bubble", "step", "stamp", "cross", "tick", "strike"}   # emphasis and the board's own words
COMPOSED = ("shot", "hook", "build", "custom", "directed", "doc")


def _all_ats(node, ev: dict, fps: int, out: list[float]) -> None:
    """Every `at` event anywhere in a beat's params (lines, cards, stops, items...)."""
    if isinstance(node, dict):
        a = node.get("at")
        if isinstance(a, str) and a in ev:
            out.append(ev[a] / fps)
        for v in node.values():
            _all_ats(v, ev, fps, out)
    elif isinstance(node, list):
        for v in node:
            _all_ats(v, ev, fps, out)


def _visual_times(b: dict, fps: int, figures: set[str] | None = None) -> list[float]:
    """Seconds into a beat at which something new appears: its start, camera keys, build actions,
    a shot's objects, actions and acting keys, its word, and (build and shot) each spoken figure,
    which the scene animates by itself (studio/figures.ts, 2026-10-30)."""
    p, ev = b.get("params") or {}, b.get("events") or {}
    t = lambda k: (ev[k["at"]] / fps) if isinstance(k.get("at"), str) and k["at"] in ev else (k["sec"] if isinstance(k.get("sec"), (int, float)) else None)  # noqa: E731
    out = [0.0]
    for k in [*(p.get("camera") or []), *(p.get("actions") or []), *(p.get("objects") or []), *(p.get("moments") or [])]:
        if isinstance(k, dict) and not is_filler(k) and (x := t(k)) is not None:
            out.append(x)
    for a in p.get("actors") or []:
        for k in a.get("acting") or []:
            if isinstance(k, dict) and (x := t(k)) is not None:
                out.append(x)
    if isinstance(p.get("word"), dict) and (x := t(p["word"])) is not None:
        out.append(x)
    if b.get("scene") in (*DOCU, "board"):
        _all_ats(p, ev, fps, out)
    v = b.get("voice") or {}
    if figures and b.get("scene") in ("build", "shot"):
        out += [v.get("start", 0) / fps + c["s"] for c in v.get("captions") or [] if c.get("t", "").rstrip(".,!?;:") in figures]
    return sorted(out)


def visual_gap(fmt: str = "short") -> float:
    """The longest a picture may hold still: the channel's own (channel.json motion.maxGapSec: the
    geography channel keeps things moving, owner 2026-11-18), else VISUAL_GAP. A long video's gap is
    measured on real changes only (fillers never count, below), at most LONG_REAL_GAP apart."""
    try:
        from generator import pack
        gap = float(((pack.load().get("motion") or {}).get("maxGapSec")) or VISUAL_GAP)
    except Exception:
        gap = VISUAL_GAP
    return max(gap, LONG_REAL_GAP) if fmt == "long" else gap


# ---------------- no filler moments (owner, 2026-12-08, How Tech Works) ----------------
# "Someone just commented ai slop in my video ... No random visuals, meaningless camera movements, or animations used
# merely to fill time" and, on L-20261208-21, "I hear around 3-5 sentences and see only one picture. Nothing moving".
# That video met the 1.8 s picture gap with 299 "accent" moments ("the part in view lights briefly as 'and' is said"):
# a glint on a word, not a change. Its real changes were up to 5.9 s apart, and over 3 s apart in 32 of 57 beats.
# A filler never counts as something new; a long video needs a real change at least every LONG_REAL_GAP seconds
# (the channel's own gap when that is longer), and a video whose moments are mostly filler fails.
FILLER_DO = {"accent", "glint", "blink", "sparkle"}
FILLER_WHAT = re.compile(r"\bas ['\"‘“][^'\"’”]{1,30}['\"’”] is (said|spoken|heard)\b", re.I)
LONG_REAL_GAP = 3.0
FILLER_SHARE_MAX = 0.2


def is_filler(m: dict) -> bool:
    """A moment that marks a spoken word instead of showing a change the line names (a glint, an accent)."""
    return str(m.get("do") or "").lower() in FILLER_DO or bool(FILLER_WHAT.search(str(m.get("what") or "")))


def filler_problems(tl: dict) -> list[str]:
    """A video whose directed moments are padded with fillers (owner, 2026-12-08: no animation merely to fill time)."""
    moments = [(b["id"], m) for b in tl.get("beats") or [] if b.get("scene") in ("directed", "doc")
               for m in (b.get("params") or {}).get("moments") or [] if isinstance(m, dict)]
    fill = [i for i, m in moments if is_filler(m)]
    if moments and len(fill) / len(moments) > FILLER_SHARE_MAX:
        seen = list(dict.fromkeys(fill))
        return [f"{len(fill)} of {len(moments)} moments are fillers (an accent or glint on a word; beats {', '.join(seen[:6])}): "
                f"at most {FILLER_SHARE_MAX:.0%}. A moment shows a change the line names (a part moves, opens, lights because the "
                f"line says why, data flows, a label lands on the thing); fillers never count for the picture gap (owner: no AI slop)"]
    return []


# ---------------- as many pictures as words (owner, 2026-12-09, Geography, L-20261209-11) ----------------
# "Animation was very less than the words spoken ... I have to hear to understand what was being taught."
# Measured on every directed video: the channel's Shorts change something real every ~2 spoken words (1.3-1.5
# moments a second); the Mexico long video every 3.7 words, and the How Tech long the owner called "one picture
# for 3-5 sentences" (L-20261208-21) every 5.2. A long video's best (Craze & Crash, L-20261207-31) every 2.2.
# Both met the 3 s gap: a gap alone lets a beat hold one change over a whole clause. A long video needs a real
# (non-filler) moment at least every LONG_WORDS_PER_MOMENT spoken words.
LONG_WORDS_PER_MOMENT = 3.0
WORDS_MIN = 60            # judged only on a video with this many spoken words in its directed beats


def words_per_moment(tl: dict) -> tuple[int, int]:
    """(spoken words, real moments) over a video's directed and doc beats."""
    words = moments = 0
    for b in tl.get("beats") or []:
        if b.get("scene") not in ("directed", "doc") or not b.get("voice"):
            continue
        words += len(b["voice"].get("words") or b["voice"].get("captions") or [])
        moments += sum(1 for m in (b.get("params") or {}).get("moments") or [] if isinstance(m, dict) and not is_filler(m))
    return words, moments


def pace_problems(tl: dict) -> list[str]:
    """A long video whose pictures fall behind its words (owner, 2026-12-09)."""
    if tl.get("format") != "long":
        return []
    words, moments = words_per_moment(tl)
    if words < WORDS_MIN or words <= LONG_WORDS_PER_MOMENT * moments:
        return []
    need = math.ceil(words / LONG_WORDS_PER_MOMENT)
    return [f"the pictures fall behind the words: {words} spoken words over {moments} real moments ({words / max(moments, 1):.1f} words each, "
            f"at most {LONG_WORDS_PER_MOMENT}; about {need - moments} more). Show what each clause teaches as it is said: the thing "
            f"the line names acts it out (troops march the route, money changes hands, the line moves on the map), not a pin or "
            f"label on a still picture (owner: 'I have to hear to understand what is being taught')"]


# ---------------- things act, not the same marks again and again (owner, 2026-12-11, Geography, L-20261211-11) ----------------
# "in our shorts we keep seeing small small things get animation so it feels like we are seeing the story ... in long
# video its not like that ... just same animation getting repeated again and again." Measured on the moments' words:
# 54% of that video's real moments (and 53% of the Mexico long, L-20261209-11) were a mark on a still map: a region
# fills or lights, a pin drops, a label or tag lands, an arrow, a stamp, an outline. The channel's Shorts: median 36%.
# The How Tech long the owner called AI slop (L-20261208-21): 48%; the longs he didn't flag: 29-39%. A long video's
# moments are mostly things happening in the place (troops march, a ship sails, a treaty is signed, a wall goes up).
MARK_WHAT = re.compile(r"\b(lights?( up)?|lit|paints?|fills?|pins?|tags?|labels?|stamps?|arrows?|outlines?|glows?|writes? on|"
                       r"draws? (itself|on|in)|highlights?|shades?|flashes|pulses|question mark|ticks? up|rolls? up|counts? up)\b", re.I)
LONG_MARK_SHARE_MAX = 0.45
MARK_MOMENTS_MIN = 40     # judged only on a video with this many real moments


def is_mark(m: dict) -> bool:
    """A moment that marks a still picture (a fill, a pin, a label, an arrow, a stamp) instead of something acting."""
    return bool(MARK_WHAT.search(str(m.get("what") or "")))


def repeat_problems(tl: dict) -> list[str]:
    """A long video whose moments are mostly the same marks on a still picture (owner, 2026-12-11)."""
    if tl.get("format") != "long":
        return []
    real = [(b["id"], m) for b in tl.get("beats") or [] if b.get("scene") in ("directed", "doc")
            for m in (b.get("params") or {}).get("moments") or [] if isinstance(m, dict) and not is_filler(m)]
    marks = [i for i, m in real if is_mark(m)]
    if len(real) < MARK_MOMENTS_MIN or len(marks) / len(real) <= LONG_MARK_SHARE_MAX:
        return []
    worst = sorted({i for i in marks}, key=lambda i: -marks.count(i))[:5]
    return [f"{len(marks)} of {len(real)} moments are the same marks on a still picture (a fill or light, a pin, a label or "
            f"tag, an arrow, a stamp, an outline; most in {', '.join(worst)}): at most {LONG_MARK_SHARE_MAX:.0%}. Direct it like "
            f"a Short: the things the line names act in the place (troops march the route, a ship sails, a crowd fills a square, "
            f"a wall goes up, a signer signs), each beat its own place and pieces, never one stage replaying the same animation "
            f"(owner: 'same animation getting repeated again and again')"]


def picture_problems(tl: dict) -> list[str]:
    """Visual gaps and build actions that don't show what is being said."""
    fps, out = tl["fps"], []
    worst = (0.0, "")
    for b in tl["beats"]:
        if b["scene"] not in ("shot", "build", "board", "directed", "doc", *DOCU):
            continue          # custom beats are animated by hand; old fixed scenes keep their own rules
            # (a directed beat is too, but it declares its moments, so the gap is measured on them)
        times = [*_visual_times(b, fps, set((tl.get("figures") or {}).values())), b["frames"] / fps]
        gap = max((y - x for x, y in zip(times, times[1:])), default=0.0)
        if gap > worst[0]:
            worst = (gap, b["id"])
    gap_max = visual_gap(tl.get("format", "short"))
    if worst[0] > gap_max:
        out.append(f"{worst[0]:.1f} s with nothing new on screen in beat {worst[1]!r} (at most {gap_max} s): "
                   f"add an action on the phrase being said there (a real change the line names; an accent or glint on a word doesn't count)")
    out += filler_problems(tl) + pace_problems(tl) + repeat_problems(tl)
    for b in tl["beats"]:
        if b["scene"] not in ("build", "board") or not b.get("voice"):
            continue
        p, ev = b["params"], b["events"]
        items = {i["id"]: i for i in p.get("items") or [] if isinstance(i, dict) and i.get("id")}
        start = b["voice"]["start"] / fps
        words = [(w["w"].lower().strip(".,!?;:\"'"), start + w["s"]) for w in b["voice"]["words"]]
        acts = [a for a in p.get("actions") or [] if isinstance(a, dict) and a.get("do") not in FREE_VERBS]
        if not acts:
            continue
        hit = 0
        for a in acts:
            when = ev[a["at"]] / fps if isinstance(a.get("at"), str) and a["at"] in ev else float(a.get("sec") or 0)
            item = items.get(a.get("target"), {})
            names = {a.get("target", ""), item.get("prop", ""), a.get("into", "") or "", *str(item.get("label", "")).split()}
            if a.get("do") == "flow" and isinstance(a.get("to"), str):   # money travelling lands on the word that names where it goes
                dest = items.get(a["to"], {})
                names |= {a["to"], dest.get("prop", ""), *str(dest.get("label", "")).split()}
            stems = {_stem(x) for n in names for x in re.split(r"[^a-zA-Z]+|(?<=[a-z])(?=[A-Z])", n) if len(x) >= 3}
            near = {_stem(w) for w, s in words if abs(s - when) <= LITERAL_WINDOW and len(w) >= 3}
            hit += any(a_.startswith(b_) or b_.startswith(a_) for a_ in stems for b_ in near if min(len(a_), len(b_)) >= 3)
        if hit / len(acts) < LITERAL_SHARE:
            out.append(note(f"beat {b['id']!r}: only {hit} of {len(acts)} actions show a thing said at that moment "
                       f"(at least {LITERAL_SHARE:.0%}): the picture must follow the words"))
    return out


def _stem(word: str) -> str:
    w = word.lower()
    for suf in ("ings", "ing", "ies", "es", "s", "ed"):
        if w.endswith(suf) and len(w) - len(suf) >= 3:
            return w[: -len(suf)][:6]
    return w[:6]


def build_props(tl: dict) -> set[str]:
    """The props a timeline's build beats use (shared money things not counted)."""
    out = set()
    for b in tl.get("beats") or []:
        p = b.get("params") or {}
        if b.get("scene") in DOCU:   # framework items, the journey's traveller, a case's picture
            out |= {i["prop"] for i in p.get("items") or [] if isinstance(i, dict) and i.get("prop")}
            out |= {x for x in (p.get("traveller"), p.get("prop")) if isinstance(x, str)}
            continue
        if b.get("scene") in ("directed", "doc"):   # the things a directed or doc shot shows (params.things)
            out |= {str(x).strip().lower() for x in p.get("things") or [] if isinstance(x, str) and x.strip()}
            continue
        if b.get("scene") not in ("build", "board"):
            continue
        out |= {i["prop"] for i in p.get("items") or [] if isinstance(i, dict) and i.get("prop")}
        for a in p.get("actions") or []:     # a board's grid units, button icons and person pictures are the video's own too
            if isinstance(a, dict):
                out |= {x for x in [a.get("prop"), *[i.get("prop") for i in a.get("items") or [] if isinstance(i, dict)]] if isinstance(x, str)}
        out |= {a["into"] for a in p.get("actions") or [] if isinstance(a, dict) and a.get("into")}
        out |= {hz["prop"] for hz in (p.get("world") or {}).get("horizon") or [] if isinstance(hz, dict) and hz.get("prop")}
    return out - SHARED_PROPS


def prop_problems(tl: dict, earlier: list[tuple[str, dict]]) -> list[str]:
    """A video's own things: enough of them, and not the last videos' things again (`earlier`: (id, timeline))."""
    mine = build_props(tl)
    if not any(b["scene"] in ("build", "board", "directed", "doc", *DOCU) for b in tl["beats"]):
        return []
    out = []
    # a directed video's places: not the same rooms as a recent video (the old kit stood every video in
    # front of one skyline)
    # Every video must be unique (CLAUDE.md): this one fails, it is not a note. An approved reference
    # (REFERENCES) teaches how to direct; its places are never copied either.
    # (a documentary's `doc` beats name their places the same way: look.engine "doc", auditor 2026-11-24)
    here = {x for b in tl["beats"] if b["scene"] in PLACED for x in places(b)}
    for vid, other in [*earlier[-PLACE_WINDOW:], *reference_scripts(skip=str(tl.get("id") or ""))]:
        theirs = {x for b in other.get("beats") or [] if b.get("scene") in PLACED for x in places(b)}
        if len(here) >= 3 and theirs and len(here & theirs) / len(here) > PLACE_OVERLAP_MAX:
            out.append(f"{len(here & theirs)} of its {len(here)} places were in {vid} too ({', '.join(sorted(here & theirs))}): "
                       f"every video gets its own places; put each line where it happens in this story")
            break
    if len(mine) < OWN_PROPS_MIN:
        out.append(note(f"only {len(mine)} props of its own ({', '.join(sorted(mine)) or 'none'}); at least {OWN_PROPS_MIN}: "
                   f"draw the things this story is about in videos/<id>/props.tsx"))
    for vid, other in earlier[-PROP_WINDOW:]:
        theirs = build_props(other)
        if mine and theirs and len(mine & theirs) / len(mine) > PROP_OVERLAP_MAX:
            out.append(note(f"{len(mine & theirs)} of its {len(mine)} props were in {vid} too ({', '.join(sorted(mine & theirs))}): "
                       f"at most {PROP_OVERLAP_MAX:.0%}; the story's own things, not the last video's"))
            break
    return out


# ---------------- no repetition inside a video (owner, 2026-10-26: "dynamic with the script, no repetition") ----------------
DEVICES_MIN = {"short": 2, "long": 5}   # different composed scenes a video uses
DEVICE_SHARE = 0.4                      # no one scene in more than this share of a long video's composed beats
DEVICE_RUN = 3                          # nor more than this many beats in a row
DIRECTED_RUN_SEC = 60                   # directed beats: one component on screen at most this long in a row


def device_problems(tl: dict) -> list[str]:
    fmt = tl.get("format", "short")
    beats = [b for b in tl["beats"] if b["scene"] in SHOT_SCENES]
    if fmt != "long" or len(beats) < 6:
        return []
    out = []
    # a doc beat's device is its main layer (footage, document, chart...): a documentary is all `doc` beats
    # by design (look.engine "doc"), so its variety is judged on what each beat shows
    # A directed beat (every beat since 2026-11-13, owner) is judged by the component that draws it: the scene
    # name alone said "only 1 kind, directed 4 times in a row" on every long video and hid the real repeats.
    def kind(b: dict) -> str:
        if b["scene"] == "directed":
            return f"directed:{(b.get('params') or {}).get('component') or b['id']}"
        if b["scene"] != "doc":
            return b["scene"]
        layers = (b.get("params") or {}).get("layers") or [{}]
        return f"doc:{(layers[0] or {}).get('kind', 'doc')}"
    kinds = [kind(b) for b in beats]
    if len(set(kinds)) < DEVICES_MIN[fmt]:
        out.append(note(f"only {len(set(kinds))} kinds of scene ({', '.join(sorted(set(kinds)))}); a long video mixes {DEVICES_MIN[fmt]}+ "
                   f"(build, framework, type, journey, stats, case, custom...) so it never settles into one look"))
    top = max(set(kinds), key=kinds.count)
    if kinds.count(top) / len(kinds) > DEVICE_SHARE:
        out.append(note(f"{top} is {kinds.count(top)} of {len(kinds)} composed beats (at most {DEVICE_SHARE:.0%}): vary how each idea is shown"))
    # a directed component gets new places and moments each beat: only a long stretch of one repeats a look
    fps, start = tl.get("fps", 30), 0
    for i in range(1, len(kinds) + 1):
        if i < len(kinds) and kinds[i] == kinds[start]:
            continue
        secs = sum(b.get("frames", 0) for b in beats[start:i]) / fps
        if kinds[start].startswith("directed:") and secs > DIRECTED_RUN_SEC:
            out.append(note(f"{kinds[start].split(':', 1)[1]} draws {secs:.0f} s in a row (at most {DIRECTED_RUN_SEC} s): "
                            f"cut to another component, place or device"))
            break
        start = i
    run = 1
    for a, b in zip(kinds, kinds[1:]):
        if a.startswith("directed:"):
            continue
        run = run + 1 if a == b and a != "build" else 1   # build worlds change every phrase; the others repeat a look
        if run > DEVICE_RUN:
            out.append(note(f"{a} {run} times in a row: change the device"))
            break
    return out


# ---------------- every clause gets its own picture (owner, 2026-11-02) ----------------
# "literally everything which is said is being animated in a nice way; ours only the important things,
# you have to listen to know". Measured on The Curious Plot: every clause had its own visual change
# within about half a second of its key word. Board beats are held to it (other scenes keep their rules).
CLAUSE_WINDOW = 0.8       # seconds either side of a clause
CLAUSE_SHARE = 0.9        # of a board video's clauses that must have a visual change
CLAUSE_WORDS = 7          # a clause longer than this counts as two
_JOINS = {"and", "but", "so", "because", "then", "while", "which", "or"}


def clauses(words: list[dict]) -> list[tuple[float, float]]:
    """(start, end) of each clause in a line's captions or words: split at punctuation, at joining
    words and every CLAUSE_WORDS words."""
    out, cur = [], []
    for w in words:
        text = str(w.get("t", w.get("w", ""))).strip()
        if cur and (text.lower().strip(".,!?;:") in _JOINS or len(cur) >= CLAUSE_WORDS):
            out.append((cur[0]["s"], cur[-1]["e"]))
            cur = []
        cur.append(w)
        if re.search(r"[.,!?;:]$", text):
            out.append((cur[0]["s"], cur[-1]["e"]))
            cur = []
    if cur:
        out.append((cur[0]["s"], cur[-1]["e"]))
    return out


def clause_problems(tl: dict) -> list[str]:
    """Board beats: the share of spoken clauses that get a visual change near them."""
    fps = tl["fps"]
    boards = [b for b in tl["beats"] if b["scene"] == "board" and b.get("voice")]
    if len(boards) < 3:
        return []
    total = covered = 0
    bare: list[str] = []
    figures = set((tl.get("figures") or {}).values())
    for b in boards:
        v = b["voice"]
        start = v["start"] / fps
        times = _visual_times({**b, "scene": "build"}, fps, figures)
        _all_ats(b.get("params") or {}, b.get("events") or {}, fps, times)
        for s, e in clauses(v.get("captions") or v.get("words") or []):
            total += 1
            if any(start + s - CLAUSE_WINDOW <= x <= start + e + CLAUSE_WINDOW for x in times[1:]):
                covered += 1
            elif len(bare) < 4:
                bare.append(b["id"])
    if total and covered / total < CLAUSE_SHARE:
        return [note(f"only {covered} of {total} spoken clauses get their own picture ({covered / total:.0%}, at least {CLAUSE_SHARE:.0%}; "
                f"bare clauses in {', '.join(dict.fromkeys(bare))}): put an action on each clause's key word")]
    return []


# Marks only point at what is already there; changes put something new on screen (owner, 2026-11-03, on
# v-20261103-03: "could have added more animation/props so that it became more engaging. Right now it's
# like same stuff coming": 71% of its board actions were glows, stamps and bubbles; the Short he called
# better animated, v-20261103-02, had 64%).
MARKS = {"glow", "shake", "stamp", "cross", "tick", "strike", "bubble", "step", "focus", "label", "tag", "header", "chip", "click"}
MARK_SHARE_MAX = 0.65     # of a board video's actions that may be marks


def mark_problems(tl: dict) -> list[str]:
    """Board videos: too many of the actions only mark things already on screen."""
    boards = [b for b in tl["beats"] if b["scene"] == "board"]
    if len(boards) < 3:
        return []
    acts = [a.get("do") for b in boards for a in (b.get("params") or {}).get("actions") or [] if isinstance(a, dict)]
    if not acts:
        return []
    marks = sum(1 for d in acts if d in MARKS)
    if marks / len(acts) > MARK_SHARE_MAX:
        return [note(f"{marks} of {len(acts)} board actions only mark a thing already there ({marks / len(acts):.0%}, at most {MARK_SHARE_MAX:.0%}: "
                f"glow, stamp, bubble, cross...): give clauses a change instead, a thing that enters, swaps into another, "
                f"flows, multiplies or grows, or a panel (doc, bars, ring, grid, calendar, person, equation)")]
    return []



# One big hero thing, at most three, and no halo (owner, 2026-11-11, on v-20261111-01, Ronaldo: "The glowing
# thing is very poor. Don't do that... pile growth and he plays or not were animated poorly... everything is in
# the middle kinda. Make screen bigger"). Its build beats had 3-4 things at 0.12-0.24 of the height, every one
# opened on a glow, and its pile grew 1.1x. The short_story README already asked for one hero at 0.24-0.34 and
# three things at most; this makes it a check.
HERO_MIN = 0.28           # share of the frame's height the biggest thing in a Short's build beat reaches
STAGE_MAX_ITEMS = 3
GROW_MIN = 1.3            # a grow smaller than this barely shows on a phone
DEFAULT_ITEM_SIZE = 0.22  # remotion/src/studio/build.tsx sizeOf


def stage_problems(tl: dict) -> list[str]:
    """Build and board beats: no glow action (any format); in a Short's build beats one big hero, three
    things at most, and grows that show."""
    out: list[str] = []
    short = tl.get("format", "short") == "short"
    glows: list[str] = []
    for b in tl["beats"]:
        if b.get("scene") not in ("build", "board"):
            continue
        p = b.get("params") or {}
        acts = [a for a in p.get("actions") or [] if isinstance(a, dict)]
        if any(a.get("do") == "glow" for a in acts):
            glows.append(b["id"])
        if not short or b["scene"] != "build":
            continue
        items = [i for i in p.get("items") or [] if isinstance(i, dict)]
        if len(items) > STAGE_MAX_ITEMS:
            out.append(note(f"{b['id']}: {len(items)} things on the stage (at most {STAGE_MAX_ITEMS}): keep the one the line is about "
                       f"and the one it turns into, move the rest to another beat"))
        if items and max(float(i.get("size") or DEFAULT_ITEM_SIZE) for i in items) < HERO_MIN:
            out.append(note(f"{b['id']}: no thing is big (largest size {max(float(i.get('size') or DEFAULT_ITEM_SIZE) for i in items):.2f}, "
                       f"the hero needs {HERO_MIN}+): make the thing the line is about the hero, size {HERO_MIN}-0.40, near the middle"))
        small = [a.get("target") for a in acts if a.get("do") == "grow" and a.get("scale") is not None and float(a["scale"]) < GROW_MIN]
        if small:
            out.append(note(f"{b['id']}: grow on {', '.join(map(str, small))} under {GROW_MIN}x barely shows: grow {GROW_MIN}-1.8x, "
                       f"or multiply/stack/fill it so the change is visible"))
    if glows:
        out.append(f"glow in {', '.join(glows)}: the owner asked for no glow (2026-11-11); show the change instead "
                   f"(enter, swap, flow, grow, multiply, fill) or let the camera push in on the thing")
    return out


# ---------------- the second beat (reviewer lessons, every channel, 24 Nov to 9 Dec 2026) ----------------
# Every channel's biggest drop is the second beat (about 4-8 s): 16 of 16 measured Disaster Desk Shorts,
# every geography Short with drop points. The reviewer wrote it as a lesson on all six channels and the writer
# kept breaking it (7 repeats on geography), so it is a rule in code (owner, 2026-12-10): in a Short, beat 2
# shows a change by its second spoken word (fails), and stays on the hook's subject (a note). Measured on 148
# published Shorts: a late first change lost 21.1% at beat 2 against 17.7% (Disaster Desk 25% vs 17%).
SECOND_BEAT_FROM = "20261211"   # Shorts made from this day; older ones re-render unchanged
SECOND_BEAT_WORD = 2            # the first change lands on or before this spoken word
SECOND_BEAT_SLACK = 3           # frames of slack on the estimated voice
_PLAIN = {"with", "from", "into", "over", "under", "along", "across", "behind", "beside", "inside", "same", "their",
          "they", "that", "this", "where", "while", "which", "there", "then", "than", "shows", "label", "labels",
          "sign", "caption", "plate", "figure", "camera", "frame", "screen", "close", "wide", "medium", "map",
          "photo", "stamp", "line", "lines", "text", "small", "big", "large", "whole", "half"}


def _subject_words(b: dict) -> set[str]:
    p = b.get("params") or {}
    things = [t for t in p.get("things") or [] if isinstance(t, str)]
    return {_stem(w) for w in re.findall(r"[^\W\d_]{4,}", " ".join([*places(b), *things]).lower()) if w not in _PLAIN}


def second_beat_problems(tl: dict) -> list[str]:
    """A Short's second beat moves from its first words and stays on the hook's subject."""
    vid = str(tl.get("id") or "")
    made = re.search(r"-(\d{8})-", vid)
    if tl.get("format", "short") != "short" or not made or made.group(1) < SECOND_BEAT_FROM:
        return []
    beats = [b for b in tl.get("beats") or [] if b.get("scene") != "end"]
    if len(beats) < 2 or beats[1].get("scene") not in PLACED:
        return []
    hook, b = beats[0], beats[1]
    p, ev, fps = b.get("params") or {}, b.get("events") or {}, tl.get("fps", 30)
    out: list[str] = []
    v = b.get("voice") or {}
    words = v.get("words") or []
    if len(words) >= SECOND_BEAT_WORD:
        limit = v.get("start", ev.get("speech", 0)) + words[SECOND_BEAT_WORD - 1]["s"] * fps + SECOND_BEAT_SLACK
        keys = [k for k in [*(p.get("moments") or []), *(p.get("camera") or []), *(p.get("layers") or []), *(p.get("overlays") or [])]
                if isinstance(k, dict) and not is_filler(k) and isinstance(k.get("at"), str) and k["at"] in ev]
        first = min((ev[k["at"]] for k in keys), default=None)
        if first is None or first > limit:
            said = " ".join(w["w"] for w in words[:SECOND_BEAT_WORD])
            late = next((w["w"] for w in words if v.get("start", 0) + w["s"] * fps >= (first or 0) - SECOND_BEAT_SLACK), None) if first is not None else None
            out.append(f"{b['id']} (beat 2): nothing changes until "
                       + (f"\"{late}\"" if late else "the beat ends")
                       + f"; the second beat is every channel's biggest drop, so its first change lands on \"{said}\" "
                       f"(a moment, camera key, layer or overlay `at` one of its first {SECOND_BEAT_WORD} words; "
                       f"generator/prompts/director.md \"The second beat\")")
    mine, theirs = _subject_words(b), _subject_words(hook)
    if mine and theirs and not (mine & theirs):
        # a note, not a failure: on 148 measured Shorts the cut-aways this finds (4) lost no more than the rest
        out.append(note(f"{b['id']} (beat 2) cuts away from the hook's subject: its place and things share nothing with "
                        f"{hook['id']}'s ({', '.join(sorted(theirs)[:6])}); keep the hook's thing on screen and show the next fact on it"))
    return out


# ---------------- one place, acting early (owner, 2026-12-27) ----------------
# Body Opened Up's stent Short jumped heart, wrist, heart in 9 s and kept 21.5% at 10 s; its operation began at 20 s.
# The winners we studied hold one place and one camera while something happens to it from the first seconds
# (channels/body-opened-up/style-study/2026-12-27-stent-acid-tooth.md, how-your-house-works/style-study/
# 2026-12-27-toilet-septic-shelter.md). On a channel with `opening` in channel.json ({"since", "sec", "actBy"}):
# beats starting in the first `sec` seconds share one `params.stage`, the action (a moment with `"acts": true`)
# starts by `actBy`, and some moment of the video shows the consequence (`"harm": true`). Two optional keys, for Kaise
# Chalta Hai (style-study/2026-12-27-what-breaks.md): `harmBy`, the second the consequence must be on screen by, and
# `turn` [from, to], the window a second problem (`"turn": true`) must start in. Its hits all had both; its stuck
# explainers had none, or turned after 26 s.
OPENING_SLACK = 0.5             # seconds, for the difference between the estimated and the real voice
OPENING_JUMPS = ("whip", "zoom-through")


def _opening_rule() -> dict:
    try:
        from generator import pack
        r = pack.load().get("opening")
    except Exception:
        return {}
    return r if isinstance(r, dict) and r.get("since") else {}


def _flagged(beats: list[dict], flag: str, fps: float) -> list[float]:
    """The seconds at which the video's moments marked `"<flag>": true` happen."""
    return [(b.get("from", 0) + (b.get("events") or {})[m["at"]]) / fps for b in beats for m in (b.get("params") or {}).get("moments") or []
            if isinstance(m, dict) and m.get(flag) is True and isinstance(m.get("at"), str) and m["at"] in (b.get("events") or {})]


def _has_flag(b: dict, flag: str) -> bool:
    return any(isinstance(m, dict) and m.get(flag) is True for m in (b.get("params") or {}).get("moments") or [])


def opening_problems(tl: dict, rule: dict | None = None, lived: dict | None = None) -> list[str]:
    """A Short's first seconds stay in one place, the action starts early, and a consequence is shown.
    `lived` (the channel's "room first" rule, see lived_problems): on a Short it covers, the beat where the wall opens
    may name the room and what is behind it, and cut in any way; the one `params.stage` still holds."""
    rule = _opening_rule() if rule is None else rule
    made = re.search(r"-(\d{8})-", str(tl.get("id") or ""))
    if not rule or tl.get("format", "short") != "short" or not made or made.group(1) < str(rule["since"]):
        return []
    fps, sec, act_by = tl.get("fps", 30), float(rule.get("sec", 10)), float(rule.get("actBy", 5))
    beats = [b for b in tl.get("beats") or [] if b.get("scene") in PLACED]
    first = [b for b in beats if b.get("from", 0) / fps < sec - OPENING_SLACK]
    if not first:
        return []
    see = "the channel's prompts/director.md \"One place\""
    out: list[str] = []
    stage = {b["id"]: str((b.get("params") or {}).get("stage") or "").strip().lower() for b in first}
    if missing := [i for i, s in stage.items() if not s]:
        out.append(f"{', '.join(missing)}: no `params.stage`; every beat starting in the first {sec:g} s names the one place it "
                   f"happens in (a short name such as \"artery\", the same on each; {see})")
    if len(names := list(dict.fromkeys(s for s in stage.values() if s))) > 1:
        out.append(f"the first {sec:g} s move between {len(names)} places ({', '.join(f'{i}: {s}' for i, s in stage.items() if s)}): "
                   f"stay in {names[0]!r}, the hook's, and let the camera push in or swing round it; show the other place later ({see})")
    # the room first (lived_problems): the reveal opens the wall of the same stage, so the beat that holds it, and a beat
    # whose view differs from the one before, is the same place seen another way: two names and any transition are fine
    opens: set[str] = set()
    if lived_on(tl, lived):
        opens = {b["id"] for a, b in zip([None, *first], first)
                 if _has_flag(b, "reveal") or (a is not None and _view(a) in VIEWS and _view(b) in VIEWS and _view(a) != _view(b))}
    # frame 0's flash-forward ("flash: ...") is a look ahead, not a second place
    if cuts := [b["id"] for b in first if len([p for p in places(b) if not p.startswith("flash")]) > (2 if b["id"] in opens else 1)]:
        out.append(f"{', '.join(cuts)}: `params.place` lists several places; a beat in the first {sec:g} s stays in one ({see})")
    if jumps := [f"{b['id']} ({b['transition']})" for b in first[1:] if b.get("transition") in OPENING_JUMPS and b["id"] not in opens]:
        out.append(f"{', '.join(jumps)}: no jump inside the first {sec:g} s: use \"match\", the camera carrying on in the same place")

    def flagged(flag: str) -> list[float]:
        return _flagged(beats, flag, fps)
    acts = flagged("acts")
    if not acts or min(acts) > act_by + OPENING_SLACK:
        got = f"it starts at {min(acts):.1f} s" if acts else "no moment is marked"
        out.append(f"the main action must start by {act_by:g} s ({got}): the tool goes in, the acid eats, the water rises. Mark that "
                   f"moment `\"acts\": true`, and bring it forward if it comes later ({see})")
    harm, harm_by = flagged("harm"), rule.get("harmBy")
    if harm and harm_by and min(harm) > float(harm_by) + OPENING_SLACK:
        out.append(f"the consequence is first shown at {min(harm):.1f} s: by {float(harm_by):g} s the viewer sees what breaks, floods or "
                   f"falls if this fails (a what-if on the same thing counts); bring that moment forward ({see})")
    if (turn := rule.get("turn")) and not any(float(turn[0]) - OPENING_SLACK <= t <= float(turn[1]) + OPENING_SLACK for t in flagged("turn")):
        out.append(f"no second problem between {float(turn[0]):g} and {float(turn[1]):g} s: once the first answer is in, something new goes wrong or "
                   f"doesn't fit (\"but every ring has joints\"), said in the line and shown. Mark that moment `\"turn\": true` ({see})")
    if not harm:
        out.append("no moment shows the consequence: something is visibly damaged, blocked, flooded or lost (never gore). Show it "
                   f"happening and mark that moment `\"harm\": true` ({see})")
    return out


# ---------------- the question is the thing itself (owner, 2026-12-27) ----------------
# Most of the Shorts of 22-26 Dec on Kaise Chalta Hai hung a yellow "?" over the dam, temple or stadium, on a channel whose
# look allows no floating labels; its two best Reels (58K and 49K plays) had none. `opening.floatingMarks: false`
# fails a Short whose beat code draws one: the open question is a gap, a crack, a part still missing.
FLOATING_MARK = re.compile(r"<(?:QuestionMark|Query)\b|(?:fillText|strokeText)\(\s*[\"'`]\?[\"'`]|>\s*\?\s*</|\btext=(?:\{\s*)?[\"'`]\?[\"'`]")


def floating_mark_problems(tl: dict, rule: dict | None = None, folder: Path | None = None) -> list[str]:
    """A Short's beat code draws no floating "?" on a channel that bans it."""
    rule = _opening_rule() if rule is None else rule
    vid = str(tl.get("id") or "")
    made = re.search(r"-(\d{8})-", vid)
    if rule.get("floatingMarks") is not False or tl.get("format", "short") != "short" or not made or made.group(1) < str(rule["since"]):
        return []
    folder = folder or Path(__file__).resolve().parent.parent / "remotion" / "src" / "videos" / vid
    hit = sorted(f.name for f in folder.glob("*.tsx") if FLOATING_MARK.search(f.read_text(encoding="utf-8"))) if folder.is_dir() else []
    return [f"{', '.join(hit)}: a floating \"?\" is drawn over the scene; show the open question as the thing itself (the gap not closed, "
            f"the crack growing, the part still missing; the channel's prompts/director.md \"The question is the thing itself\")"] if hit else []


# ---------------- the room first, then the wall opens (owner, 2026-12-29) ----------------
# How Your House Works kept 96-99% of its viewers at 3 s and only 39-55% at 10 s. Its pictures were technical cutaways:
# frame 0 already inside a wall, the same cavity for 10 of 13 beats, "?" badges, X stamps, floating arrows and gauges, a
# strip of soil under every frame, the harm a small circle. A channel turns the rule on with `lived` in channel.json
# ({"since": "YYYYMMDD", "revealBy", "placesAfter10", "noPieces", "underOnly"}); with `since` null or absent nothing
# here runs. On its Shorts dated from `since`:
#   - every directed beat names its `params.view`: "lived" (the room as people live in it), "cut" (the wall, floor or
#     machine opened), "under" (below the ground) or "part" (one part, close). Beat 1 is "lived".
#   - a moment marked `"reveal": true` (the wall opens) happens by `revealBy` seconds;
#   - a beat that holds a `"harm": true` moment is "lived": the damage is shown in the room, where it costs something;
#   - the beats starting after 10 s name at least `placesAfter10` different places, and the video uses three views;
#   - the beat code draws none of `noPieces` (the kit's symbols; "?" is a question mark drawn as text), and the ground
#     (`underOnly`) only in a component used by "under" beats alone.
# The storyboard gate of the same rule is generator/storyboard.py.
VIEWS = ("lived", "cut", "under", "part")
LIVED_VIEWS = 3                 # different views a video uses
LIVED_AFTER = 10.0              # seconds: from here on the picture keeps moving to new places
LIVED_UNDER = ("Soil", "Underground")
_TSX_COMMENTS = re.compile(r"/\*.*?\*/|(?<![:\"'`])//[^\n]*", re.S)
_TOP_DECL = re.compile(r"^(?:export\s+)?(?:default\s+)?(?:const|function)\s+([A-Z]\w*)", re.M)


def _lived_rule() -> dict:
    try:
        from generator import pack
        r = pack.load().get("lived")
    except Exception:
        return {}
    return r if isinstance(r, dict) and r.get("since") else {}


def lived_on(tl: dict, rule: dict | None = None) -> bool:
    """Whether the channel's "room first" rule covers this video: a Short dated on or after `lived.since`."""
    rule = _lived_rule() if rule is None else rule
    made = re.search(r"-(\d{8})-", str(tl.get("id") or ""))
    return bool(rule and rule.get("since")) and tl.get("format", "short") == "short" and bool(made) and made.group(1) >= str(rule["since"])


def _view(b: dict) -> str:
    v = (b.get("params") or {}).get("view")
    return v.strip().lower() if isinstance(v, str) else ""


def lived_problems(tl: dict, rule: dict | None = None) -> list[str]:
    """A Short opens in the lived room, the wall opens early, the harm is shown in the room and the places keep changing."""
    rule = _lived_rule() if rule is None else rule
    if not lived_on(tl, rule):
        return []
    fps = tl.get("fps", 30)
    reveal_by, need = float(rule.get("revealBy", 5)), int(rule.get("placesAfter10", 4))
    beats = [b for b in tl.get("beats") or [] if b.get("scene") in PLACED]
    if not beats:
        return []
    see = "the channel's prompts/director.md \"The views\""
    out: list[str] = []
    if bad := [f"{b['id']} ({_view(b) or 'none'})" for b in beats if _view(b) not in VIEWS]:
        out.append(f"{', '.join(bad)}: every beat names its `params.view`, one of {', '.join(VIEWS)}: the room as people live in it, "
                   f"the wall cut open, under the ground, or one part close ({see})")
    if _view(beats[0]) in VIEWS and _view(beats[0]) != "lived":
        out.append(f"{beats[0]['id']} (beat 1) is view \"{_view(beats[0])}\": frame 0 is the room as people live in it (`\"view\": \"lived\"`), "
                   f"with the odd thing happening in it; the wall opens after ({see})")
    reveal = _flagged(beats, "reveal", fps)
    if not reveal or min(reveal) > reveal_by + OPENING_SLACK:
        got = f"it happens at {min(reveal):.1f} s" if reveal else "no moment is marked"
        out.append(f"the wall must open by {reveal_by:g} s ({got}): mark the moment the room is cut open `\"reveal\": true`, and bring "
                   f"it forward if it comes later ({see})")
    harm = [b for b in beats if _has_flag(b, "harm")]
    if harm and not any(_view(b) == "lived" for b in harm):
        out.append(f"{', '.join(b['id'] for b in harm)}: the consequence is shown in view "
                   f"{', '.join(sorted({_view(b) or 'none' for b in harm}))}: show the harm in the lived room (the ceiling stained, the floor "
                   f"flooded, the bill on the table), a beat with `\"view\": \"lived\"` ({see})")
    later = [b for b in beats if b.get("from", 0) / fps >= LIVED_AFTER - OPENING_SLACK]
    seen = list(dict.fromkeys(p for b in later for p in places(b) if not p.startswith("flash")))
    if later and len(seen) < need:
        out.append(f"the beats after {LIVED_AFTER:g} s show {len(seen)} place{'s' if len(seen) != 1 else ''} ({', '.join(seen) or 'none named'}); at "
                   f"least {need}: leave the one cavity (the room, the wall, the yard, under the floor, one part close), each beat's "
                   f"`params.place` naming where it is ({see})")
    views = sorted({_view(b) for b in beats if _view(b) in VIEWS})
    if len(views) < LIVED_VIEWS:
        out.append(f"the video uses {len(views)} view{'s' if len(views) != 1 else ''} ({', '.join(views) or 'none'}); at least {LIVED_VIEWS} of "
                   f"{', '.join(VIEWS)} ({see})")
    return out


def _tags(code: str) -> set[str]:
    return set(_JSX_TAG.findall(code))


def lived_code_problems(tl: dict, rule: dict | None = None, folder: Path | None = None) -> list[str]:
    """A Short's beat code draws none of the channel's banned symbols, and the ground only under an "under" beat."""
    rule = _lived_rule() if rule is None else rule
    if not lived_on(tl, rule):
        return []
    vid = str(tl.get("id") or "")
    folder = folder or Path(__file__).resolve().parent.parent / "remotion" / "src" / "videos" / vid
    if not folder.is_dir():
        return []
    see = "the channel's prompts/director.md \"The views\""
    code = {f: _TSX_COMMENTS.sub("", f.read_text(encoding="utf-8")) for f in sorted(folder.glob("*.tsx"))}
    out: list[str] = []
    banned = [p for p in rule.get("noPieces") or [] if isinstance(p, str) and p.strip()]
    names = {p for p in banned if p != "?"}
    hits = []
    for f, text in code.items():
        used = sorted(_tags(text) & names) + (["a drawn \"?\""] if "?" in banned and FLOATING_MARK.search(text) else [])
        if used:
            hits.append(f"{f.name} ({', '.join(used)})")
    if hits:
        out.append(f"{'; '.join(hits)}: this channel draws no question badge, stamp, floating arrow or gauge (channel.json "
                   f"`lived.noPieces`). Show it as the thing itself: the stain spreading, the water moving, the needle of a real "
                   f"meter that is in the house ({see})")
    # the ground: a piece of this folder that draws it, directly or through another piece, counts as the ground too
    under = {p for p in (rule.get("underOnly") or LIVED_UNDER) if isinstance(p, str)}
    defs: dict[str, str] = {}
    for text in code.values():
        cuts = [(m.start(), m.group(1)) for m in _TOP_DECL.finditer(text)]
        for (a, name), (b, _) in zip(cuts, [*cuts[1:], (len(text), "")]):
            defs[name] = defs.get(name, "") + text[a:b]
    comps = {str((b.get("params") or {}).get("component") or "") for b in tl.get("beats") or []}
    ground = set(under)
    grew = True
    while grew:
        grew = False
        for name, text in defs.items():
            if name not in ground and name not in comps and _tags(text) & ground:
                ground.add(name)
                grew = True
    wrong: dict[str, list[str]] = {}
    for b in tl.get("beats") or []:
        comp = str((b.get("params") or {}).get("component") or "")
        text = next((t for f, t in code.items() if f.stem == comp), None)
        if b.get("scene") in PLACED and text is not None and _view(b) != "under" and (used := sorted(_tags(text) & ground)):
            wrong.setdefault(f"{comp}.tsx ({', '.join(used)})", []).append(f"{b['id']}: {_view(b) or 'no view'}")
    if wrong:
        listed = "; ".join(k + " in " + ", ".join(v) for k, v in wrong.items())
        out.append(f"{listed}: the ground ({', '.join(sorted(under))}) is drawn "
                   f"only in a beat whose view is \"under\"; a room or a cut wall ends at its floor, so draw those from a piece without "
                   f"the soil ({see})")
    return out


# ---------------- one stage behind thin wrappers (owner, 2026-12-14) ----------------
# "Talking is more animation is less ... not even hook is engaging animation wise. Like nothing is happening"
# (L-20261214-11). It drew 41 of its 47 beats with six 35-line components that each render the same GameMap
# from props.tsx: every chapter the same world map, the action countries a few pixels wide. The Mexico
# (L-20261209-11) and Poland (L-20261211-11) long videos drew nearly every beat through one EraScene the same
# way, and drew the owner's notes of 9 and 11 Dec. Place names in params differ per beat, so the text checks
# pass; this reads the beat code itself. A long video made from ONE_STAGE_FROM fails when components that are
# only a thin wrapper around one shared stage of its own folder draw more than ONE_STAGE_SHARE of its time.
# Flat-kit channels only (no look.engine, or "flat"): a 3D reconstruction (Disaster Desk) or a one-set build-up
# (Kaise Chalta Hai) is one world on purpose, its camera moving through it.
ONE_STAGE_FROM = "20261215"     # long videos made from this day; older ones re-render unchanged
ONE_STAGE_SHARE = 0.5
WRAPPER_LINES = 60              # code lines (no blanks, no comments) under which a component only wraps a stage
_LOCAL_IMPORT = re.compile(r"import\s*\{([^}]*)\}\s*from\s*[\"']\./([\w-]+)[\"']")
_DEFAULT_IMPORT = re.compile(r"import\s+([A-Z]\w*)\s+from\s*[\"']\./([\w-]+)[\"']")
_JSX_TAG = re.compile(r"<([A-Z]\w*)")


def _flat_look() -> bool:
    """The channel draws on the flat kit (look.engine unset or "flat", not a one-set channel)."""
    try:
        from generator import pack
        look = pack.load().get("look") or {}
    except Exception:
        return True
    return look.get("engine") in (None, "flat") and not look.get("oneSet")


def wrapped_stage(code: str) -> str | None:
    """The shared stage a thin component wraps: its first JSX tag imported from its own video folder."""
    lines = [ln for ln in code.splitlines() if ln.strip() and not ln.strip().startswith(("//", "/*", "*", "{/*"))]
    if len(lines) >= WRAPPER_LINES:
        return None
    local: dict[str, str] = {}
    for names, mod in _LOCAL_IMPORT.findall(code):
        for n in names.split(","):
            n = n.strip().split(" as ")[-1].strip()
            if n and not n.startswith("type "):
                local[n] = mod
    for n, mod in _DEFAULT_IMPORT.findall(code):
        local[n] = mod
    tag = next((t for t in _JSX_TAG.findall(code) if t in local), None)
    return f"{local[tag]}.{tag}" if tag else None


def one_stage_problems(tl: dict, folder: Path | None = None) -> list[str]:
    """A long video is not one stage replayed behind thin wrappers (owner, 2026-12-14)."""
    vid = str(tl.get("id") or "")
    made = re.search(r"-(\d{8})-", vid)
    if tl.get("format", "short") != "long" or not made or made.group(1) < ONE_STAGE_FROM or not _flat_look():
        return []
    folder = folder or Path(__file__).resolve().parent.parent / "remotion" / "src" / "videos" / vid
    if not folder.is_dir():
        return []
    beats = [b for b in tl.get("beats") or [] if b.get("scene") in PLACED]
    total = sum(b.get("frames", 0) for b in beats)
    if not total:
        return []
    stages: dict[str, int] = {}
    comps: dict[str, set[str]] = {}
    cache: dict[str, str | None] = {}
    for b in beats:
        comp = str((b.get("params") or {}).get("component") or "")
        f = folder / f"{comp}.tsx"
        if not comp or not f.is_file():
            continue
        if comp not in cache:
            cache[comp] = wrapped_stage(f.read_text(encoding="utf-8"))
        st = cache[comp]
        if st:
            stages[st] = stages.get(st, 0) + b.get("frames", 0)
            comps.setdefault(st, set()).add(comp)
    if not stages:
        return []
    top = max(stages, key=stages.get)
    share = stages[top] / total
    if share <= ONE_STAGE_SHARE:
        return []
    return [f"{share:.0%} of the video (at most {ONE_STAGE_SHARE:.0%}) is one stage, {top}, behind thin components "
            f"({', '.join(sorted(comps[top]))}): every chapter looks the same and nothing big happens. Code the beats like a "
            f"Short's, each in its own place at street height with characters, vehicles and crowds acting out the line, "
            f"and bring the map back between them (generator/prompts/director.md \"Directed like a Short\")"]


# ---------------- chapters a long video carries (Scout, 2026-12-14: geo-long-chapters-in-render) ----------------
# L-20261209-11 and L-20261211-11 listed 7 chapters in their descriptions while render.json held only "0:00 Intro":
# no beat carried `params.chapter`, so per-chapter retention and the dashboard saw one chapter. A long video made
# from CHAPTERS_FROM names each chapter on its first beat; render.json's `chapters` (renderer/remotion.py
# `chapters`) then lists them and the description's CHAPTERS are copied from it.
CHAPTERS_FROM = "20261215"
CHAPTERS_MIN = 3


def chapter_problems(tl: dict) -> list[str]:
    """A long video names its chapters on their first beats (`params.chapter`, or a `chapter` scene)."""
    vid = str(tl.get("id") or "")
    made = re.search(r"-(\d{8})-", vid)
    if tl.get("format", "short") != "long" or not made or made.group(1) < CHAPTERS_FROM:
        return []
    named = [b for b in tl.get("beats") or [] if b.get("scene") == "chapter"
             or str((b.get("params") or {}).get("chapter") or "").strip()]
    if len(named) >= CHAPTERS_MIN:
        return []
    return [f"only {len(named)} beats name a chapter (at least {CHAPTERS_MIN}): set `params.chapter` (its title) on the first "
            f"beat of every chapter, so render.json's chapters match the description's CHAPTERS list"]
