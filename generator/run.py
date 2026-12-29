"""Code steps of a generation run. The agent steps (planner, writer, fact review, QA review) are
done by the Claude session following generator/prompts/*.md; this tool does everything else and
records every step in videos/<id>/run.json.

    python -m generator.run state [--format long]         what to do this run, and what the planner may pick
    python -m generator.run check-plan <id>               variety rules on videos/<id>/plan.json
    python -m generator.run number-check <id>             number check on videos/<id>/script.json
    python -m generator.run figures <id>                  every computed figure and on-screen line (for reviewers)
    python -m generator.run record <id> <agent> --passed|--failed --note "..."
    python -m generator.run voice <id>                  speaks the lines early (in the background) and checks the length
    python -m generator.run render <id> [--preview]       video.mp4, thumbnail.png, preview.png, render.json
    python -m generator.run models <id> [--only ModelA]   each model of a 3D Short from 6 sides, for the model reviewer
    python -m generator.run storyboard <id>           check storyboard.json and record it (a "room first" channel)
    python -m generator.run strips <id> [--beats b1,b4] [--fps 4]   each beat's frame strip + motion measures (the animator)
    python -m generator.run ship <id> [--commit] [--push] [--media-branch | --release]
    python -m generator.run media <id>                    push the mp4 as branch media/<id> (retry)
    python -m generator.run release <id> [--commit] [--push]   upload a video shipped without --release
    python -m generator.run fail <id> --reason "..."
    python -m generator.run template-work <template> <action> [--enabled]
    python -m generator.run prompt <name>                 generator/prompts/<name>.md + the channel's prompts/<name>.md

Every command needs the channel: `--channel <slug>` or the `CHANNEL` environment variable. Without one,
`state` answers `{"stop": "no channel"}` and every other command exits 2 (the CLI never falls back to the
layout's default channel). A deleted channel's `state` answers `{"stop": "channel deleted"}`, other commands exit 2.

Exit code 0 means the step passed; 1 means it failed and the reasons are printed.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timedelta
from pathlib import Path

from renderer import advice, craft, life, remotion, thumbs
from renderer.engine.formatting import CURRENCIES
from improvement import arms
from renderer.timeline.build import CAST_VOICES, NARRATOR_VOICES, check_script, event_gaps, repeated_event_words

from . import animation, credits, editor, experiments, failures, feedback, formats, history, images, looks, models, numbers, reach, shapes, story, story_review, storyboard, topics, variety
from .numbers import number_check
from .settings import ROOT, load as load_settings
from . import channels, crosschannel, pack, planrules, promo, reeljudge, saturation, sendable, topicfit, turns
from .channels import cpath

CHECKERS = ("number_check", "fact_review", "qa_review")
MIN_VOICE_FILL = 0.55   # a long section left more than ~half silent is a thin script
TEMPLATES = {"long_story": "long", "short_story": "short"}   # every template, with its format; drawn by Remotion
TREND_EXTRA_PER_DAY = 1  # extra Shorts a day for a breaking or trending topic, past the daily target
# the story editor scores and rewrites a Short's script after the writer and the number check, before the fact
# review (generator/prompts/story_editor.md, owner 2026-12-16)
# "storyboard": six panels scored before a beat is coded, on a channel with `lived.since` (generator/storyboard.py, owner 2026-12-29)
AGENTS = ("planner", "writer", "story_editor", *CHECKERS, "storyboard", "models", "animator", "render", "ship")
# the animator reworks a Short's weakest beats before QA (generator/prompts/animator.md); Shorts planned before it
# existed are exempt, so their re-renders still pass QA
ANIMATOR_SINCE = "2026-12-11"
PLAN_KEYS = ("template", "topic", "story", "hook_style", "cta", "title", "description", "hashtags", "seed", "style")


def _dir(vid: str, root: Path) -> Path:
    return cpath(root, "videos") / vid


def _read_script(vid: str, root: Path = ROOT) -> dict:
    f = cpath(root, "videos") / vid / "script.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}


def _read(path: Path) -> dict:
    if not path.is_file():
        raise ValueError(f"{path.relative_to(path.parents[2])} does not exist")
    return json.loads(path.read_text(encoding="utf-8"))


def _write(path: Path, data: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")


def media_problems(script: dict, vid: str, root: Path = ROOT, stage: bool = True) -> list[str]:
    """The licence gate (business documentaries, 2026-11-19): a script that names licensed media
    (`media:`/`clip:`/`doc:` ids, or `src` paths under media/) passes the media `check` for its channel
    (every asset in the licence log, a licence the channel may use, the file in the cache) and, with
    `stage`, has its files copied into remotion/public/media/<slug>/ for the render. A script with no
    media returns [] without touching anything, so channels without media are untouched."""
    from .media import library
    from .media.store import MediaError
    if not library.script_assets(script, vid, root):
        return []
    slug = channels.current()
    try:
        if bad := library.check(slug, script, vid, root):
            return [f"licence: {p}" for p in bad]
        if stage:
            library.stage(slug, script, vid, root)
    except (MediaError, OSError) as e:
        return [f"licence: {p}" for p in str(e).splitlines() if p.strip()]
    return []


def media_credit_lines(script: dict, vid: str, root: Path = ROOT) -> list[str]:
    """The credit lines of the licensed media the video uses (none: empty)."""
    from .media import library
    if not library.script_assets(script, vid, root):
        return []
    return library.credit_lines(channels.current(), script, vid, root)


def media_credits(description: str, script: dict, vid: str, root: Path = ROOT) -> str:
    """The description with the credit lines of the licensed media the video uses (none: unchanged)."""
    from .media import library
    if not library.script_assets(script, vid, root):
        return description
    return library.with_credits(channels.current(), description, script, vid, root)


DOC_SCENES = ("doc", "end")   # a doc channel's beats: documentary beats, and a long video's end card


def engine_problems(script: dict, root: Path = ROOT) -> list[str]:
    """Which beats the channel's engine draws (channel.json `look.engine`). A `doc` channel (the
    business documentaries, remotion/src/doc) tells every beat as `"scene": "doc"` (a long video ends
    on its `end` card); every other channel is unchanged (directed beats, generator/prompts/director.md)."""
    if (pack.load(root=root).get("look") or {}).get("engine") != "doc":
        return []
    bad = [str(b.get("id")) for b in script.get("beats") or [] if b.get("scene") not in DOC_SCENES]
    return [f"this channel's engine is doc (channel.json look.engine): every beat is \"scene\": \"doc\" "
            f"(a long video's last beat the end card); not {', '.join(bad)} "
            f"(python -m generator.run prompt director --channel {channels.current()})"] if bad else []


def log_step(vid: str, agent: str, passed: bool, notes: list[str], root: Path = ROOT, started: str | None = None) -> None:
    """Append one AgentRun entry to videos/<id>/run.json."""
    path = _dir(vid, root) / "run.json"
    steps = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else []
    at = history.now().isoformat()
    steps.append({"agent": agent, "status": "ok" if passed else "failed", "startedAt": started or at, "finishedAt": at, "notes": notes})
    _write(path, steps)


def enabled_templates(settings: dict, fmt: str | None = None, root: Path = ROOT) -> list[str]:
    """Templates a plan may use: those of the format that the dashboard hasn't disabled."""
    return [t for t, f in TEMPLATES.items() if fmt in (None, f) and settings["templates"].get(t, {}).get("enabled", True)]


def plan_format(plan_or_script: dict) -> str:
    """'short' or 'long', from the template the plan or script names."""
    name = plan_or_script.get("template")
    return TEMPLATES.get(name, "short")


def sample_settings(settings: dict, script: dict) -> dict:
    """A new channel's sample may set its own length (`sample_length`: [min, max] s; owner, 2026-11-19: "the long
    sample only needs to be about 1 minute ... the making is the same at any length"). Honoured only while the
    channel is in setup, so a channel's real videos always keep its length settings."""
    want = script.get("sample_length")
    if settings.get("channelStatus") != "setup" or not (isinstance(want, list) and len(want) == 2):
        return settings
    keys = ("longLengthMinSec", "longLengthMaxSec") if plan_format(script) == "long" else ("lengthMinSec", "lengthMaxSec")
    return {**settings, keys[0]: int(want[0]), keys[1]: int(want[1])}


def length_settings(settings: dict, script: dict, root: Path = ROOT) -> dict:
    """The settings a video's length is held to: a Short whose `story` is a format with its own `length` (formats.json,
    owner 2026-12-08) uses that range instead of the channel's lengthMinSec/lengthMaxSec; a setup channel's sample
    length (sample_settings) still wins. Long videos keep the channel's long length."""
    if plan_format(script) == "short" and (own := formats.length_of(script.get("story"), root)):
        settings = {**settings, "lengthMinSec": own[0], "lengthMaxSec": own[1]}
    return sample_settings(settings, script)


def length_range(settings: dict, fmt: str) -> tuple[int, int]:
    if fmt == "long":
        return settings["longLengthMinSec"], settings["longLengthMaxSec"]
    return settings["lengthMinSec"], settings["lengthMaxSec"]


# ---------------- state ----------------

SAMPLES = {"short": 2, "long": 1}   # two Shorts are enough to judge a new channel (owner, 2026-11-18; was 3)


def sample_long(root: Path = ROOT) -> bool:
    """Whether a channel in setup makes a sample long video: its research advises long videos."""
    f = channels.channel_root(root=root) / "research" / "counts.json"
    try:
        return int(json.loads(f.read_text(encoding="utf-8")).get("longPerWeek", 0)) > 0
    except (OSError, ValueError, TypeError):
        return False


RUN_HOURS = 16   # a run's marker older than this belongs to an earlier run (the longest run so far took 13 h)


def run_started(slug: str) -> str:
    """When this machine's video run began (ISO): written by its first `state`, read by the later ones.

    Every routine run gets a fresh cloud machine, so a new run always starts from zero."""
    f = Path(tempfile.gettempdir()) / f"video-run-{slug}.txt"
    now = history.now()
    try:
        at = datetime.fromisoformat(f.read_text(encoding="utf-8").strip())
        if timedelta(0) <= now - at < timedelta(hours=RUN_HOURS):
            return at.isoformat()
    except (OSError, ValueError, TypeError):
        pass
    f.write_text(now.isoformat(), encoding="utf-8")
    return now.isoformat()


def state(root: Path = ROOT, fmt: str = "short", since: str | None = None) -> dict:
    """What this run should do, plus everything the planner needs to pick a passing plan.

    `fmt` picks the pipeline: "short" is the nightly Shorts run, "long" is the Studio agent's
    weekly long-form run. Each format has its own history, templates, backlog and target."""
    settings = load_settings(root)
    everything = history.load(root)
    entries = history.of_format(everything, fmt)
    enabled = enabled_templates(settings, fmt, root)
    backlog = history.ready_count(everything, settings, fmt)
    tw = settings["templateWork"]
    today = history.ist_day(history.now().isoformat())
    work_today = sum(1 for w in history.load_template_work(root) if history.ist_day(w["at"]) == today)
    may_build = work_today < tw["maxPerDay"]
    full = backlog >= settings["backlogCap"]
    # video runs only make videos; building and improving templates is the improver agent's job
    # (agents/improver.md), which reads the template_work block below
    target = settings["dailyVideoTarget"]
    # Shorts count toward the day of the upload slot they feed (history.slot_day; owner, 2026-12-08): an evening
    # run that fills the next morning's slots makes the whole day's target
    slots = (settings.get("slotDays") or settings.get("uploadTimes")) if fmt == "short" else None
    slot_today = history.slot_day(history.now().isoformat(), slots)
    made_today = sum(1 for e in entries if history.slot_day(e["created_at"], slots) == slot_today)
    # a video run makes its full number of Shorts every time it starts, whatever the day already has (owner, 2026-12-26):
    # `since` is the run's start, and only Shorts shipped after it count. Without it (spare and trend runs) the day counts
    by_run = since is not None and fmt == "short"
    made_run = sum(1 for e in entries if datetime.fromisoformat(e["created_at"]) >= datetime.fromisoformat(since)) if by_run else 0
    n_templates = len(TEMPLATES)
    room = n_templates < tw["maxTemplates"]

    # long videos count toward the week they go out in (history.upload_week), Shorts' weekly figure as before
    upload_days = settings.get("longUploadDays") if fmt == "long" else None
    week = history.upload_week(history.now().isoformat(), upload_days)
    made_week = sum(1 for e in entries if history.upload_week(e["created_at"], upload_days) == week)
    per_week, long_cap = settings["longPerWeek"], settings["longBacklogCap"]
    sample = settings.get("channelStatus") == "setup"
    if sample:
        # a new channel's samples (multi-channel plan, step 3d): made only in its samples stage, two
        # Shorts and one long video (long only when its research advises long videos), never uploaded
        # before the owner's Launch
        want = SAMPLES.get(fmt, 0) if fmt == "short" or sample_long(root) else 0
        # a channel may need fewer (channel.json `samples`: {"short": 1, "long": 0}; owner, 2026-11-18, tech
        # channel: "for this niche only 1 sample is enough")
        own = pack.load(root=root).get("samples") or {}
        if isinstance(own.get(fmt), int):
            want = own[fmt]
        if settings.get("channelStage") != "samples":
            mode, why = "paused", f"this channel is in setup ({settings.get('channelStage') or 'not started'}): samples come after the build"
        elif len(entries) < want:
            mode, why = "video", f"sample {len(entries) + 1} of {want} ({fmt}) for the Launch review"
        else:
            mode, why = "idle", f"all {want} {fmt} samples are made: waiting for the owner's review"
    elif settings["generationPaused"]:
        mode, why = "paused", "generation is paused in settings"
    elif fmt == "short" and target <= 0:
        # Shorts switched off, long videos go on (owner, 2026-12-28, The Why Atlas): no spare, trend or empty-slot run makes one
        mode, why = "paused", "dailyVideoTarget is 0: Shorts are switched off in settings"
    elif fmt == "long":
        if per_week <= 0:
            mode, why = "paused", "longPerWeek is 0: long-form is switched off in settings"
        elif backlog >= long_cap:
            mode, why = "idle", f"{backlog} long videos are already waiting (cap {long_cap})"
        elif made_week < per_week:
            mode, why = "video", f"{made_week} of {per_week} long videos made for the upload week {week}; backlog {backlog}"
        elif backlog == 0:
            # never a gap (CLAUDE.md): nothing is waiting for the next long slot, so make one even when the
            # week's count is reached (Studio runs only the day before an upload day, so this can't run away)
            mode, why = "video", f"no long video is waiting for the next slot (the {per_week} of {week} are made): never a gap"
        else:
            mode, why = "idle", f"this week's {per_week} long videos are made"
    elif full:
        mode, why = "idle", f"backlog {backlog} has reached the cap of {settings['backlogCap']}"
    elif by_run:
        mode = "video" if made_run < target else "idle"
        why = f"this run has made {made_run} of its {target} Shorts; backlog {backlog} of {settings['backlogCap']}"
    elif made_today < target:
        mode, why = "video", f"{made_today} of {target} videos made today; backlog {backlog} of {settings['backlogCap']}"
    elif fmt == "short" and backlog < (floor := len(settings.get("uploadTimes") or []) // max(1, settings.get("shortEveryDays", 1))):
        # never leave a publish slot empty (12 Nov 2026: the target was 2 while 3 slots ran, the
        # spare run went idle, and the 19:07 slot had no Short): keep a full day of slots ready
        mode, why = "video", f"today's {target} videos are made, but only {backlog} Shorts are ready for {floor} daily slots"
    elif fmt == "short" and (pack.load(root=root).get("cadence") or {}).get("videoEveryRun"):
        # owner, 2026-12-25 (Body Opened Up): "your job is to make one video every time you run": every run makes a
        # Short past the day's target, up to the backlog cap; the run's own limit (daily_target shipped) stops it at one
        mode, why = "video", f"today's {target} videos are made, but this channel makes one video every run (cadence.videoEveryRun); backlog {backlog} of {settings['backlogCap']}"
    else:
        mode, why = "idle", f"today's {target} videos are made"

    # the Shorts this run is already making count as told for everything the planner reads below (2026-12-23: a run
    # works on two at once), never for what is made, the backlog or the mode above
    ahead = in_work(root, fmt)
    entries = entries + ahead
    last = entries[-1] if entries else None
    allowed = variety.allowed_templates(entries, enabled)
    blocked = variety.blocked_categories(entries)
    feed = topics.for_state(entries, today, blocked, allowed, root, fmt)
    # the long stop rule (owner, 2026-12-08; formats.json `longStop`): a flop kills its topic and angle, and the first
    # long videos all under the views floor pause long videos with one owner notification
    long_stop = formats.long_stop(entries, root, history.now()) if fmt == "long" else None
    if long_stop:
        for t in feed["topics"]:
            if (k := formats.killed_like(t, long_stop["killed"], root)):
                t["usable_now"] = False
                t["blocked_by"] = f"killed by the long stop rule: {k['video']} ({k['title']}) {k['why']}; same format and angle"
        if long_stop["paused"] and not sample and mode in ("video", "idle"):
            mode, why = "paused", f"long stop rule: {long_stop['why']}"
            long_stop["notified_now"] = formats.notify_long_pause(long_stop, root)
    long_due = (formats.long_due(entries, root, {s for t in feed["topics"] if t.get("usable_now") for s in t.get("stories") or []})
                if fmt == "long" else [])
    # a channel whose Shorts only promote its long videos (generator/promo.py; owner, 2026-11-25): no Shorts feed,
    # the long videos that still need a promo instead, and nothing to make when none does
    promos = promo.for_state(everything, history.now(), root) if fmt == "short" and not sample else None
    if promos is not None:
        feed = {"topics": [], "open_total": 0, "required": None, "urgent": None,
                "note": "this channel's Shorts are promos of its long videos: see promo.targets"}
        if mode == "video" and not promos["targets"]:
            mode, why = "idle", "no long video needs a promo Short (every recent one has its promos)"
    if fmt == "short" and mode == "idle" and feed["urgent"] and made_today < target + TREND_EXTRA_PER_DAY:
        level = (topics.get(feed["urgent"], root, fmt) or {}).get("priority", "breaking")
        mode, why = "video", f"{why}, but a {level} topic is waiting: one extra video for it"
    return {
        "format": fmt,
        "mode": mode, "reason": why, "backlog": backlog,
        # making a new channel's samples for its Launch review (same pipeline; ship marks the manifest)
        **({"sample": True} if sample else {}),
        "backlog_cap": long_cap if fmt == "long" else settings["backlogCap"],
        **({"videos_this_run": made_run} if by_run else {"videos_today": made_today}), "daily_target": target,
        "to_make": max(1, target - (made_run if by_run else made_today)) if mode == "video" else 0,
        # Shorts planned in this run and not shipped yet: start a second one only while made + in work < target
        "in_work": [e["id"] for e in ahead],
        "videos_this_week": made_week, "weekly_target": per_week,
        "next_id": (next_id := history.next_id(everything, root=root, fmt=fmt)),
        "experiments": experiments.prompt_notes(next_id, root),
        # the owner's notes from the dashboard (metrics/feedback.json): right after the hard rules
        "owner_feedback": feedback.for_state(root, fmt),
        "template_work": {"runs_today": work_today, "max_per_day": tw["maxPerDay"],
                          "may_add_template": room, "templates": n_templates, "max_templates": tw["maxTemplates"]},
        "templates": {t: {"weight": settings["templates"].get(t, {}).get("weight", 1.0)} for t in enabled},
        "allowed_templates": allowed,
        "template_window": variety.template_window(variety.rotation_size(enabled)),
        "allowed_stories": variety.allowed_stories(entries, allowed),
        "recent_stories": [variety.story_of(e) for e in entries[-variety.STORY_WINDOW:]],
        "blocked_categories": blocked,
        "topic_feed": feed,
        **({"promo": promos} if promos is not None else {}),
        # global first (owner, 2026-10-23): about two in three videos anyone in the world can relate to
        "reach": reach.for_state(entries, today, fmt, pack.load(root=root).get("homeCountry")),
        # what to make: formats people already watch in the millions (improvement/research/formats.json)
        "formats": formats.for_state(root, fmt),
        # big money first (owner, 2026-10-30): core formats fill at least 2 of every 3 Shorts
        "core_formats": formats.core_ids(root, fmt), "core_needed": formats.core_needed(entries, root, fmt),
        # the mix (owner, 2026-12-08): a channel whose formats carry `mix` fills the most-behind format first
        **({"formats_due": formats.due(entries, root, fmt, open_short_stories(entries, root, fmt))}
           if formats.has_mix(root, fmt) else {}),
        # the next videos the feed can really make, and the gap to fill when it runs dry (2026-12-23, never a gap)
        **({"next_up": (coming := next_up(entries, root, fmt))} if promos is None else {}),
        # the Page's Reel judge (owner, 2026-12-25; generator/reeljudge.py): what to make next there, and why
        **({"reel_judge": rj} if fmt == "short" and promos is None and (rj := reeljudge.for_state(entries, coming["picks"], root)) else {}),
        # long formats in turn (formats.json `longRotation`): the first `due` row is the next long video's format
        **({"long_formats_due": long_due} if long_due else {}),
        **({"long_stop": long_stop} if long_stop else {}),
        # the weekly loop's category verdicts (improvement/categories.py), when it has written them
        **({"categories": cats} if fmt == "short" and (cats := categories_for_state(root)) else {}),
        # how the beats are arranged: a growing library, least used first (improvement/research/shapes.json)
        "shapes": shapes.for_state(entries, root),
        # the board's look for this video (generator/looks.py): options and what the last videos used
        "looks": looks.for_state(entries),
        # the variant system (improvement/arms.py, 2026-11-04): each Short's options come from
        # `python -m improvement.arms assign --video <id>`; here the defaults and what was dropped
        "arms": ({d: {"default": s["default"], "dropped": s["dropped"]} for d, s in arms.state(root).items()} if fmt == "short" else None),
        "previous": last and {"palette": last["style"]["palette"], "genre": last["style"]["genre"], "key": last["style"]["key"],
                              "bpm": last["style"]["bpm"], "hook_style": last["hook_style"], "cta": last["cta"]},
        "hook_styles": list(variety.HOOK_STYLES),
        "recent_topics": [e["topic"]["title"] for e in entries[-40:]],
        "recent_openings": sorted({variety.opening(e[f]) for e in entries[-variety.OPENING_WINDOW:] for f in ("title", "description")}),
        "length_range_sec": list(length_range(settings, fmt)),
        **({"length_note": "a format with its own `length` (formats[].length) uses that range instead"}
           if fmt == "short" and any("length" in f for f in formats.for_state(root, fmt)) else {}),
        "disclaimer": pack.load(root=root)["disclaimer"],   # the channel's own (generator/pack.py)
    }


def categories_for_state(root: Path = ROOT) -> dict | None:
    """A compact view of analysis/categories.json (improvement/categories.py): each judged format's n, medians and
    verdict. None when the file is missing or unreadable."""
    f = cpath(root, "improvement/analysis/categories.json")
    try:
        data = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else None
    except (OSError, ValueError):
        return None
    if not isinstance(data, dict):
        return None
    keep = ("n", "medianViews", "medianStayed", "medianVsSimilar", "sharesPer1k", "breakouts", "verdict", "why")
    return {"generatedAt": data.get("generatedAt"), "baseline": data.get("baseline"),
            "formats": {k: {x: v.get(x) for x in keep if x in v} for k, v in (data.get("formats") or {}).items() if isinstance(v, dict)}}


# ---------------- steps ----------------

def cast_voices(script: dict) -> set[str]:
    """The voices of the cast members who speak in this script."""
    return {CAST_VOICES[b["speaker"]] for b in script.get("beats") or [] if b.get("speaker") in CAST_VOICES}


def heard(script: dict, narrator: str | None) -> dict:
    """What viewers hear: the voice of the first spoken line and the narrator's share of all words (%).
    The style's `voice` names only the narrator, though the cast may speak most of a video (research, 2026-10-27)."""
    lines = [(b.get("speaker") or "narrator", len((b.get("say") or "").split())) for b in script.get("beats") or []]
    lines = [(who, n) for who, n in lines if n]
    if not lines:
        return {}
    total = sum(n for _, n in lines)
    return {"hookVoice": CAST_VOICES.get(lines[0][0], narrator),
            "narratorShare": round(100 * sum(n for who, n in lines if who not in CAST_VOICES) / total)}


SHORTS_NARRATOR = "am_michael"   # the voice of "Why billionaires never sell their stock"; no cast member uses it


def shorts_narrators(voices: dict, root: Path = ROOT) -> list[str]:
    """The voices a channel's Shorts rotate through (none: the one shortsNarrator): channel.json
    voices.shortsNarrators, else the channel's cycle/voices.json `shortsNarrators`. Only Kokoro voices
    in the channel's language count."""
    pool = voices.get("shortsNarrators")
    if not pool:
        f = cpath(root, "improvement/cycle/voices.json")
        pool = (json.loads(f.read_text(encoding="utf-8")).get("shortsNarrators") if f.exists() else None) or []
    lang = str(pack.load(root=root).get("language") or "").split("-")[0]
    return [v for v in pool if isinstance(v, str) and pack.voice_ok(v)
            and pack.voice_lang(v).split("-")[0] == lang]


def _voiced_narrator(d: Path) -> str | None:
    """The narrator this video was already voiced with (its timeline.json from the stills or an earlier render)."""
    f = d / "timeline.json"
    try:
        return ((json.loads(f.read_text(encoding="utf-8")).get("voices") or {}).get("narrator")) if f.exists() else None
    except (ValueError, OSError, AttributeError):
        return None


def next_narrator(entries: list[dict], taken: set[str] = frozenset(), pool: list[str] | None = None) -> str:
    """The narrator voice these videos used longest ago (a never-used one first), never one in `taken`.
    `pool`: the voices to rotate through (default every narrator voice)."""
    voices = list(pool or NARRATOR_VOICES)
    last = {v: -1 for v in voices if v not in taken} or {v: -1 for v in voices}
    for i, e in enumerate(entries):
        voice = (e.get("style") or {}).get("voice")
        if voice in last:
            last[voice] = i
    return min(last, key=lambda v: last[v])


def long_narrator(current: str | None, previous: str | None, earlier: list[dict], taken: set[str], root: Path = ROOT) -> str:
    """A long video's narrator, only from the channel's channel.json voices.longNarrators (Disaster Desk, 3 Dec:
    L-20261203-41 was written for bm_lewis, its only long voice, and voiced af_bella, because the rotation picked from
    every narrator voice). One listed voice: always it. Several: the script's is kept unless it repeats the previous
    long video's or a cast member's, then the one used longest ago."""
    pool = [v for v in (pack.load(root=root)["voices"].get("longNarrators") or []) if isinstance(v, str) and pack.voice_ok(v)]
    free = [v for v in pool if v not in taken] or pool
    if not free:   # no usable list: the old rotation over every narrator voice
        return current if current and current != previous and current not in taken else next_narrator(earlier, taken)
    if len(free) == 1:
        return free[0]
    if current in free and current != previous:
        return current
    return next_narrator(earlier, taken, free)


def long_plan_problems(plan: dict, entries: list[dict], root: Path = ROOT) -> list[str]:
    """A long plan on a channel with `longRotation` / `longStop` (formats.json): its format is due in the rotation, its
    topic and angle weren't killed by the stop rule, and long videos aren't paused."""
    stop = formats.long_stop(entries, root, history.now())
    killed = stop["killed"] if stop else []
    open_stories = {s for t in open_topics(entries, root, "long") for s in stories_now(t, entries, root, "long")}
    out = formats.long_rotation_problems(plan, entries, root, open_stories)
    if stop:
        feed_id = (plan.get("topic") or {}).get("feed_id")
        topic = topics.get(feed_id, root, "long") if feed_id else None
        if (k := formats.killed_like(topic or {"title": (plan.get("topic") or {}).get("title"), "stories": [plan.get("story")],
                                                  "angle": (plan.get("topic") or {}).get("angle")}, killed, root)):
            out.append(f"this topic repeats {k['video']} ({k['title']}), killed by the long stop rule ({k['why']}): pick another "
                       f"topic or angle")
        if stop["paused"]:
            out.append(f"long videos are paused by the long stop rule: {stop['why']}")
    return out


def open_topics(entries: list[dict], root: Path = ROOT, fmt: str = "short") -> list[dict]:
    """The feed's topics that are open apart from today's variety rules, best first (the order `state` shows)."""
    today = history.ist_day(history.now().isoformat())
    everything = topics._all_entries(root)
    ctx = topics.context(entries, root)
    stop = formats.long_stop(entries, root, history.now()) if fmt == "long" else None
    out = [t for t in topics.of_format(topics.load(root, fmt), fmt)
           if topics.why_unavailable(t, entries, today) is None and topics.too_close(t, everything, today) is None
           and topics.blocked_reason(t, today, fmt, root) is None and formats.topic_open(t, root, fmt)
           and not (stop and formats.killed_like(t, stop["killed"], root))]
    return sorted(out, key=lambda t: (not topics.is_urgent(t, today), topics.pin_of(t), -topics.score(t, today, ctx)))


def _told_rules(story: str, entries: list[dict], root: Path = ROOT, fmt: str = "short") -> bool:
    """variety's story rules refuse it now: told in the last video(s), or over the projection share. A long format that is
    the channel's only one is never refused for being told last (owner, 2026-12-28)."""
    if fmt == "long" and formats.only_long(story, root):
        return False
    return (story in [variety.story_of(e) for e in entries[-variety.STORY_WINDOW:]]
            or (story in variety.PROJECTION and bool(variety.story_problems(story, entries))))


def stories_now(topic: dict, entries: list[dict], root: Path = ROOT, fmt: str = "short") -> set[str]:
    """The formats an open topic can be told in **right now**: check-plan's variety rules on the topic itself (its
    category in the last videos, its format told last, its reach's quota, a format's lanes). The mix rule reads this, so
    it never holds a slot for a format that another rule refuses (2026-12-23, Naksha Bharat: the two formats under quota
    had only topics in a category of the last 3 videos, the over-quota ones had eight usable topics, and the second
    Short was never made)."""
    if topic.get("category") in variety.blocked_categories(entries):
        return set()
    if topic.get("reach") == "local" and not reach.for_state(
            entries, history.ist_day(history.now().isoformat()), fmt, pack.load(root=root).get("homeCountry"))["local_allowed"]:
        return set()
    return {s for s in topic.get("stories") or []
            if not _told_rules(s, entries, root, fmt) and formats.topic_open({**topic, "stories": [s]}, root, fmt)}


def open_short_stories(entries: list[dict], root: Path = ROOT, fmt: str = "short") -> set[str]:
    """The formats the Shorts feed has a topic for that every other rule lets through now, so the mix rule never waits on
    a format nobody can tell (2026-12-21 an empty feed; 2026-12-23 a blocked category or a repeated format)."""
    return {s for t in open_topics(entries, root, fmt) for s in stories_now(t, entries, root, fmt)}


LOOK_AHEAD = 6     # Shorts planned ahead on paper: three days at two a day, so research has nights to fill a gap


def next_up(entries: list[dict], root: Path = ROOT, fmt: str = "short", n: int = LOOK_AHEAD) -> dict:
    """The next `n` videos the feed can really make, in order, by the rules check-plan uses (a dry run: each pick joins a
    copy of the history before the next one). `picks[0]` is a story and topic that no mix, category or repeat rule refuses.
    Fewer than `n` picks: `gap` says which formats need a topic and which categories it can't be in, so research fills it
    the night before, and a video run fills it on the spot instead of skipping its slot."""
    entries = list(entries)
    left = open_topics(entries, root, fmt)
    mixed = formats.has_mix(root, fmt)
    picks: list[dict] = []
    gap = None
    judge = reeljudge.context(root) if fmt == "short" else None
    score = reeljudge.scorer(entries, root) if judge else None
    while len(picks) < n:
        told = [(t, stories_now(t, entries, root, fmt)) for t in left]
        can = {s for _, ss in told for s in ss}
        if mixed:
            rows = [r for r in formats.due(entries, root, fmt, can) if not r["blocked"]]
            order = [r["id"] for r in rows]
        elif rows := formats.long_due(entries, root, can) if fmt == "long" else []:
            due = [r["id"] for r in rows if r["due"]]
            order = due if can & set(due) else [r["id"] for r in rows]
        else:
            order = formats.ids(root, fmt)
        if judge:   # the Reel judge's order, among topics whose format has a share and may be told
            by = {t["id"]: ss & set(order) for t, ss in told}
            best = reeljudge.order([t for t, _ in told if by[t["id"]]], entries, judge, score)
            pick = next(((t, next(s for s in t["stories"] if s in by[t["id"]])) for t in best), None)
        elif mixed or rows:
            pick = next(((t, s) for s in order for t, ss in told if s in ss), None)
        else:       # no mix and no rotation: the best topic whose format may be told
            pick = next(((t, next(s for s in t["stories"] if s in ss)) for t, ss in told if ss), None)
        if pick is None:
            if mixed and not order:      # every quota is full: any format with a share may take a new topic
                order = [r["id"] for r in formats.due(entries, root, fmt) if r["mix"] and r["why"].startswith("told ")]
            gap = {"after": len(picks), "formats": [s for s in order if not _told_rules(s, entries, root, fmt)] or order,
                   "not_categories": variety.blocked_categories(entries),
                   "why": f"after {len(picks)} more the feed has no topic that every rule lets through"}
            break
        topic, story = pick
        picks.append({"story": story, "feed_id": topic["id"], "title": topic.get("title"), "category": topic.get("category")})
        left = [t for t in left if t["id"] != topic["id"]
                and variety.similarity(t.get("title", ""), topic.get("title", "")) <= variety.DUPLICATE_SIMILARITY]
        entries.append({"id": f"next-{len(picks)}", "format": fmt, "story": story, "created_at": history.now().isoformat(),
                        "topic": {**{k: topic.get(k) for k in ("title", "category", "reach")}, "feed_id": topic["id"]}})
    return {"picks": picks, "gap": gap}


IN_WORK_HOURS = 12   # a plan older than this is a run that died, not a video being made


def in_work(root: Path = ROOT, fmt: str = "short", before: str | None = None) -> list[dict]:
    """The Shorts this run is making now, as history entries: a plan that passed check-plan, not shipped and not
    failed, at most IN_WORK_HOURS old. A run works on two Shorts at once (2026-12-23), so the second plan must count
    the first as told: its format, category, title and look. `before`: only ids under it, so the first video's own
    checks never count the second."""
    if fmt != "short":
        return []
    told = {e["id"] for e in history.load(root)}
    out = []
    for d in sorted(cpath(root, "videos").glob("v-*")):
        f = d / "plan.json"
        if not f.is_file() or (d / "manifest.json").exists() or d.name in told or (before and d.name >= before):
            continue
        made = datetime.fromtimestamp(f.stat().st_mtime, tz=history.now().tzinfo)
        if (history.now() - made).total_seconds() > IN_WORK_HOURS * 3600:
            continue
        try:
            plan = _read(f)
        except ValueError:
            continue
        if any(k not in plan for k in PLAN_KEYS) or plan_format(plan) != fmt:
            continue
        if not any(s["agent"] == "planner" and s["status"] == "ok" for s in _steps(d.name, root)):
            continue
        out.append({"id": d.name, "created_at": made.isoformat(), "template": plan["template"], "topic": plan["topic"],
                    "title": plan["title"], "description": plan["description"], "hook_style": plan["hook_style"],
                    "cta": plan["cta"], "style": plan["style"], "format": fmt, "story": plan.get("story"),
                    "shape": shapes.shape_id(plan.get("shape")), "in_work": True})
    return out


def check_plan(vid: str, root: Path = ROOT) -> list[str]:
    plan = _read(_dir(vid, root) / "plan.json")
    missing = [k for k in PLAN_KEYS if k not in plan]
    if missing:
        problems = [f"plan.json is missing {', '.join(missing)}"]
    else:
        fmt = plan_format(plan)
        entries = history.of_format(history.load(root), fmt) + in_work(root, fmt, before=vid)
        enabled = enabled_templates(load_settings(root), fmt, root)
        problems = variety.check_plan(plan, entries, enabled)
        if fmt == "long" and formats.only_long(plan.get("story"), root):   # its only long format repeats by design
            problems = [p for p in problems if not (p.startswith("story ") and "was told in the last" in p)]
        problems += looks.palette_problems(plan.get("style"))
        problems += formats.check_plan(plan, root, fmt)
        problems += formats.mix_problems(plan, entries, root, fmt,
                                         open_short_stories(entries, root, fmt) if fmt == "short" else None)
        problems += formats.lane_problems(plan, root, fmt)
        if fmt == "short":
            problems += reeljudge.plan_problems(plan, entries, root)
        if fmt == "short" and plan.get("template") == "short_story":
            problems += shapes.check_plan(plan, entries, root)
        problems += reach.check_plan(plan, entries, history.ist_day(history.now().isoformat()), fmt,
                                     pack.load(root=root).get("homeCountry"))
        problems += topics.check_plan(plan, entries, history.ist_day(history.now().isoformat()),
                                      variety.blocked_categories(entries), variety.allowed_templates(entries, enabled), root, fmt)
        if not 20 <= len(plan["title"]) <= 90:
            problems.append("title must be 20–90 characters")
        if fmt == "short":
            problems += sendable.plan_problems(plan, vid)     # no asking for shares or comments (owner, 2026-12-25)
            # a channel on the category mix (formats.json `mix`, owner 2026-12-08) titles by its formats' own
            # patterns: "What year was your country strongest?" names no place and is still the format
            if not formats.has_mix(root):
                problems += formats.title_problems(plan["title"], plan.get("arms"))
            problems += formats.subject_problems(plan)
            problems += arms.plan_problems(plan, root)
        if fmt == "long":
            # owner, 2026-11-23: a long title says the story's common name as people search it, then the curiosity
            problems += thumbs.long_title_problems(plan["title"], thumbs.topic_search(vid, root))
            problems += long_plan_problems(plan, entries, root)
        if fmt == "short" and "#shorts" not in [h.lower() for h in plan["hashtags"]]:
            problems.append("hashtags must include #Shorts")
        # every plan names its money, from the channel's own currencies (generator/pack.py; channel #1: USD
        # unless the story is about one country, global since 2026-10-18)
        ch = pack.load(root=root)
        currencies = [c for c in ch["currencies"] if c in CURRENCIES]
        if ch["numbers"] != "none" and plan.get("currency") not in currencies:
            problems.append(f"currency must be one of {', '.join(currencies)}: {ch['currency']} unless the story is about one country")
        # channels must not look alike (multi-channel plan, step 4): too close to another channel's recent video fails
        problems += crosschannel.problems(plan, root)
        # the channel's own plan rules (cycle/plan-rules.json; geography: the answer is on the map)
        problems += planrules.check_plan(plan, root)
        # a running topic test's side picks its kind of topic (owner, 2026-12-05: tech-topic-everyone-used)
        problems += experiments.plan_problems(vid, plan, root)
        # a promo channel's Short names the long video it promotes (generator/promo.py)
        problems += promo.check_plan(plan, history.load(root), history.now(), fmt, root)
        # a Short has no end card any more, so the description always carries the channel's disclaimer
        if ch["disclaimer"] not in plan["description"]:
            problems.append(f"description must include the disclaimer: {ch['disclaimer']}")
    # topic fit (owner, 2026-12-04: "this should not be hard check"): notes only, logged and printed, never a failure
    notes: list[str] = []
    if not missing and plan_format(plan) == "short":
        try:
            notes = topicfit.plan_notes(plan, history.of_format(history.load(root), "short"), root)
        except Exception as e:   # advice must never stop a run
            notes = [f"note: topic fit unavailable: {e}"]
        for n in notes:
            print(n)
    log_step(vid, "planner", not problems, (problems or ["Plan passes the variety rules."]) + notes, root)
    return problems


def run_number_check(vid: str, root: Path = ROOT) -> list[str]:
    d = _dir(vid, root)
    script, plan = _read(d / "script.json"), _read(d / "plan.json")
    passed, notes = number_check(script, plan, topics.source_topic(plan, root))
    # a channel whose videos show no computed figures (generator/pack.py numbers: none) has no maths
    if pack.load(root=root)["numbers"] == "none" and script.get("maths"):
        passed, notes = False, [*notes, "this channel shows no computed numbers (channel.json numbers: none): drop script.maths"]
    if passed:   # pacing warnings never fail the check, but the writer sees them and they are logged
        for w in check_script(script).get("warnings", []):
            print(f"WARN: {w}")
            notes.append(f"warning: {w}")
    # the story spine (generator/story.py): fixed before anything is voiced or drawn
    entries = [e for e in history.of_format(history.load(root), plan_format(script)) if e["id"] != vid]
    spine = story.script_problems(script, [_read_script(e["id"], root) for e in entries[-10:]])
    if script.get("arms"):   # the title asks, the payoff answers (owner, 2026-11-16)
        spine += story.title_reveal_problems(script, plan.get("title"))
    # the channel's plan rules, said in the script (geography: stakes and how, not only size; owner 2026-12-15)
    spine += planrules.check_script(vid, plan, script, root)
    # a line people pass on, never a request to share or comment (owner, 2026-12-25)
    if sendable.applies(vid):
        spine += sendable.script_problems(script, vid, [_read_script(e["id"], root) for e in entries[-sendable.REPEAT:]])
    if plan.get("shape") is not None and script.get("shape") != shapes.shape_id(plan["shape"]):
        spine.append(f"script.shape must be the plan's shape ({shapes.shape_id(plan['shape'])!r}): the spine is checked by it")
    # the variant system's style and length checks (generator/story.py) read script.arms
    if plan.get("arms") and script.get("arms") != plan["arms"]:
        spine.append(f"script.arms must be the plan's arms ({json.dumps(plan['arms'])}): copy them unchanged; the style and "
                     f"length checks read them")
    spine, advice_ = advice.split(spine)     # a note never fails the check (renderer/advice.py)
    for n in advice_:
        print(n.upper()[:5] + n[5:])
    if spine:
        passed, notes = False, [*notes, *spine]
    log_step(vid, "number_check", passed, [*notes, *advice_], root)
    return [] if passed else notes


def figures(vid: str, root: Path = ROOT) -> dict:
    """Computed figures and the final on-screen lines, as a reviewer needs to see them."""
    return check_script(_read(_dir(vid, root) / "script.json"))


def record(vid: str, agent: str, passed: bool, notes: list[str], root: Path = ROOT) -> None:
    if agent not in AGENTS:
        raise ValueError(f"agent must be one of {', '.join(AGENTS)}")
    _read(_dir(vid, root) / "plan.json")
    if agent == "story_editor" and passed and (bad := story_problems(vid, root)):
        raise ValueError(f"the story editor can't pass {vid}: " + "; ".join(bad))
    if agent == "fact_review" and passed and needs_story(vid, root) and not any(
            s["agent"] == "story_editor" and s["status"] == "ok" for s in _steps(vid, root)):
        raise ValueError(f"the story editor must pass before the fact review: see generator/prompts/story_editor.md "
                         f"(angles.json, story.json, then `record {vid} story_editor --passed`)")
    if agent == "storyboard" and passed and (bad := storyboard.problems(vid, root)):
        raise ValueError(f"the storyboard of {vid} can't pass: " + "; ".join(bad))
    if agent == "models" and passed and (bad := models.problems(vid, root)):
        raise ValueError(f"the models of {vid} can't pass: " + "; ".join(bad))
    if agent == "animator" and passed and (bad := animator_problems(vid, root)):
        raise ValueError(f"the animator can't pass {vid}: " + "; ".join(bad))
    if agent == "qa_review" and passed and needs_animator(vid, root) and not any(
            s["agent"] == "animator" and s["status"] == "ok" for s in _steps(vid, root)):
        raise ValueError(f"the animator must pass before QA: see generator/prompts/animator.md "
                         f"(`python -m generator.run strips {vid}`, animation.json, then `record {vid} animator --passed`)")
    if agent == "qa_review" and passed:
        # QA passes the stills it saw, of this exact script and beat code (owner, 2026-11-25): the full render
        # and ship check the video still matches them
        stills = _stills_fp(vid, root)
        if stills is None:
            raise ValueError(f"QA can't pass {vid} before its stills: run `python -m generator.run render {vid} --preview` first")
        if stills != fingerprint(vid, root):
            raise ValueError(f"the script or beat code of {vid} changed after its stills: render the stills again, then QA them")
        notes = [*notes, f"{FP_NOTE}{stills}"]
    log_step(vid, agent, passed, notes, root)


# ---------------- the animator (2026-12-11) ----------------

def _short_since(vid: str, since: str, root: Path, id_decides: bool = False) -> bool:
    """A Short planned on or after `since` (YYYY-MM-DD): by the date in its id, or else its run log's first step
    (`id_decides`: a dated id alone decides). Long videos are never one."""
    d = _dir(vid, root)
    plan = _read(d / "plan.json") if (d / "plan.json").is_file() else _read_script(vid, root)
    if vid.startswith("L-") or plan_format(plan) != "short":
        return False
    if m := re.match(r"v-(\d{8})-", vid):
        if m.group(1) < since.replace("-", ""):
            return False
        if id_decides:
            return True
    steps = _steps(vid, root)
    first = steps[0].get("startedAt") if steps else None
    return not (first and history.ist_day(first) < since)


def needs_animator(vid: str, root: Path = ROOT) -> bool:
    """Whether QA waits for the animator: a Short planned since ANIMATOR_SINCE. Long videos, and Shorts made before
    the animator existed (by the date in their id, or their run log's first step), are exempt."""
    return _short_since(vid, ANIMATOR_SINCE, root)


# ---------------- the story editor (2026-12-16) ----------------

def needs_story(vid: str, root: Path = ROOT) -> bool:
    """Whether the fact review waits for the story editor: a Short whose id is dated on or after
    story_review.STORY_SINCE, or (an id without a date) whose run log starts on or after it. Long videos (exempt for
    now) and Shorts made before it existed are exempt."""
    s = story_review.STORY_SINCE
    return _short_since(vid, f"{s[:4]}-{s[4:6]}-{s[6:]}", root, id_decides=True)


def story_problems(vid: str, root: Path = ROOT) -> list[str]:
    """Why `record <id> story_editor --passed` must refuse: no valid story.json or angles.json, the score under
    TARGET with rounds left, or a "fail" verdict."""
    out = story_review.problems(vid, root)
    if out:
        return out
    data = story_review.load(vid, root) or {}
    v, o = story_review.verdict(data), story_review.overall(data)
    if v == "continue" and o >= story_review.TARGET and not story_review.beat2_weak(data):
        out.append(f"flow scores {data['flow']['score']}, under {story_review.FLOW_TARGET}: it still sounds like one-liners; "
                   f"re-tell the middle as one chain (round {story_review.rounds_done(data) + 1} of at most "
                   f"{story_review.MAX_ROUNDS}; generator/prompts/story_editor.md \"Told as one story\")")
    elif v == "continue" and o >= story_review.TARGET:
        out.append(f"beat 2 scores {story_review.beat2_score(data)}, under {story_review.BEAT2_TARGET}: rewrite it first "
                   f"(round {story_review.rounds_done(data) + 1} of at most {story_review.MAX_ROUNDS}; "
                   f"generator/prompts/story_editor.md \"The first ten seconds\")")
    elif v == "continue":
        out.append(f"the overall score is {o:.1f}, under {story_review.TARGET}: rewrite the weakest beats again "
                   f"(round {story_review.rounds_done(data) + 1} of at most {story_review.MAX_ROUNDS}, "
                   f"generator/prompts/story_editor.md)")
    elif v == "fail":
        out.append(f"the overall score is {o:.1f} after {story_review.MAX_ROUNDS} rounds, under {story_review.FLOOR}: "
                   f"record the story editor failed, then fail the video with `python -m generator.run fail {vid} "
                   f"--reason \"story score {o:.1f}\"`; its topic goes back to the feed")
    return out


def record_storyboard(vid: str, root: Path = ROOT) -> list[str]:
    """`storyboard <id>`: check videos/<id>/storyboard.json and record the step (generator/storyboard.py). Returns what
    is wrong (empty: passed and recorded). A storyboard still short after its last round is recorded as failed."""
    _read(_dir(vid, root) / "plan.json")
    bad = storyboard.problems(vid, root)
    try:
        data = storyboard.load(vid, root)
    except (OSError, ValueError):
        data = None
    if not bad:
        log_step(vid, storyboard.AGENT, True, [storyboard.note(data)], root)
    elif storyboard.failed(data):
        log_step(vid, storyboard.AGENT, False, bad, root)
    return bad


def storyboard_gate(vid: str, root: Path = ROOT) -> list[str]:
    """Why no beat of this video may be coded or drawn yet: its channel is "room first" (channel.json `lived.since`)
    and its storyboard has not passed. Empty for every other channel and for Shorts dated before the switch."""
    return storyboard.gate(vid, _steps(vid, root), root)


def strips_dir(vid: str, root: Path = ROOT) -> Path:
    return _dir(vid, root) / "strips"


def animator_problems(vid: str, root: Path = ROOT) -> list[str]:
    """Why `record <id> animator --passed` must refuse: no valid animation.json, or no strips to have read."""
    out = animation.problems(vid, root)
    if not out:
        data = animation.load(vid, root) or {}
        above = animation.must_beat(vid, root)
        # a channel without a round limit (owner, 2026-12-22) keeps going until it is above its bar; the others until
        # the mean is at least 7.5 or six rounds are done (owner, 2026-12-12)
        if more := animation.short_of_target(data, root) if above is None else animation.below(data, above, root):
            out.append(more)
    s = strips_dir(vid, root)
    if not (s / "metrics.json").is_file():
        out.append(f"no strips: run `python -m generator.run strips {vid}` and read them first")
    else:
        beats = [str(b.get("id") or f"b{i + 1}") for i, b in enumerate(_read_script(vid, root).get("beats") or [])]
        if missing := [b for b in beats if not (s / f"{b}.png").is_file()]:
            out.append(f"no strip for {', '.join(missing)}: run `python -m generator.run strips {vid}`")
    return out


def unapproved_models(vid: str, root: Path = ROOT) -> list[str]:
    """Why no picture of this video may be drawn yet: its models are not approved (generator/models.py)."""
    if not models.needed(vid, root):
        return []
    if bad := models.problems(vid, root):
        return [f"models: {b}" for b in bad]
    if not any(s["agent"] == "models" and s["status"] == "ok" for s in _steps(vid, root)):
        return [f"models: not approved yet: the model reviewer records them (generator/prompts/model_reviewer.md, "
                f"`record {vid} models --passed`)"]
    return []


def model_sheets(vid: str, only: list[str] | None = None, root: Path = ROOT) -> list[Path]:
    """Each model of videos/<id>/models.json from every side: videos/<id>/models/<component>.jpg."""
    if bad := models.shape_problems(vid, root):
        raise ValueError("; ".join(bad))
    if bad := remotion.custom_problems(vid, beats=False):
        raise ValueError("; ".join(bad))
    comps = [m["component"] for m in models.entries(vid, root)]
    if only:
        if unknown := [c for c in only if c not in comps]:
            raise ValueError(f"no model {', '.join(unknown)} in models.json ({', '.join(comps)})")
        comps = only
    out = _dir(vid, root) / models.SHEETS
    out.mkdir(parents=True, exist_ok=True)
    done = [remotion.model_sheet(vid, c, models.VIEWS, out / f"{c}.jpg") for c in comps]
    models.save_sheets(vid, comps, root)
    return done


def strips(vid: str, beats: list[str] | None = None, fps: float | None = None, root: Path = ROOT) -> dict:
    """Each chosen beat's frames, about `fps` a second (2 on a 3D channel, at most strips.MAX_FRAMES), from the
    timeline `render --preview` built: strips/<beat>.png (a labelled grid) and strips/metrics.json (motion
    measures, renderer/strips.py). Returns {beat: measures}; prints a line per beat and per flag."""
    import time
    from PIL import Image
    from renderer import strips as st
    t0 = time.monotonic()
    d = _dir(vid, root)
    tl_file = d / "timeline.json"
    if not tl_file.is_file():
        raise ValueError(f"{vid} has no timeline.json: run `python -m generator.run render {vid} --preview` first "
                         f"(it builds the voice and timeline the strips are drawn from)")
    if (d / "script.json").is_file() and (d / "script.json").stat().st_mtime > tl_file.stat().st_mtime + 1:
        print(f"warning: script.json changed after the timeline was built: run `render {vid} --preview` again "
              f"if the lines or params changed (beat code changes need nothing)", file=sys.stderr)
    tl = _read(tl_file)
    fps_tl = int(tl["fps"])
    ids = [str(b["id"]) for b in tl["beats"]]
    if beats:
        if unknown := [b for b in beats if b not in ids]:
            raise ValueError(f"no beat {', '.join(unknown)} in {vid} (beats: {', '.join(ids)})")
    chosen = [b for b in tl["beats"] if not beats or str(b["id"]) in beats]
    if fps is None:
        look = pack.load(root=root).get("look") or {}
        three = look.get("engine") == "three" or (look.get("kits") or []) == ["three"] or remotion.uses_three(vid)
        fps = st.STRIP_FPS_3D if three else st.STRIP_FPS
    if fps <= 0:
        raise ValueError("--fps must be above 0")
    per_beat = {str(b["id"]): st.beat_frames(b, fps_tl, fps) for b in chosen}
    frames = sorted({f for fs in per_beat.values() for f in fs})
    work = remotion.WORK_ROOT / f"strips-{channels.current()}-{vid}"
    remotion._use_gl(vid)
    b = remotion.bundle()
    print(f"strips: {len(frames)} frames of {len(chosen)} beats at {fps:g}/s", flush=True)
    t1 = time.monotonic()
    remotion.frames(tl_file.resolve(), remotion.fresh(work), frames, scale=st.RENDER_SCALE, bundle_dir=b)
    t2 = time.monotonic()
    out = strips_dir(vid, root)
    out.mkdir(parents=True, exist_ok=True)
    mfile = out / "metrics.json"
    saved = _read(mfile) if mfile.is_file() else {}
    result: dict[str, dict] = {}
    lines: list[str] = []
    for bt in chosen:
        bid = str(bt["id"])
        tiles, greys, times = [], [], []
        for f in per_beat[bid]:
            img = Image.open(work / f"f{f:05d}.jpg").convert("RGB")
            t = (f - bt["from"]) / fps_tl
            tiles.append((t, st.word_at(bt, t, fps_tl), img))
            greys.append(st.grey(img))
            times.append(t)
        st.strip_sheet(bt, tiles, out / f"{bid}.png")
        first, rows = animation.strip_rows(vid, root)   # one-row strips: the first look kept, the latest replaced
        st.strip_row(tiles, rows / f"{bid}.jpg")
        if not (first / f"{bid}.jpg").is_file():
            first.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(rows / f"{bid}.jpg", first / f"{bid}.jpg")
        m = st.measure(greys, times)
        m["flags"] = st.flags(bid, m)
        if tl.get("format", "short") == "short" and ids and bid == ids[0] and (o := st.opening_flag(bid, m)):
            m["flags"].append(o)
        result[bid] = m
        lines += [st.summary(bid, m), *[f"  FLAG {x}" for x in m["flags"]]]
    order = {b: i for i, b in enumerate(ids)}
    merged = {**(saved.get("beats") or {}), **result}
    _write(mfile, {"id": vid, "fps": fps, "fingerprint": fingerprint(vid, root), "at": history.now().isoformat(),
                   "beats": dict(sorted(merged.items(), key=lambda kv: order.get(kv[0], 1_000)))})
    if not os.environ.get("STRIPS_KEEP"):   # (kept for calibrating renderer/strips.py)
        shutil.rmtree(work, ignore_errors=True)
    print("\n".join(lines))
    if note := animation.calibration_note(root):   # how the owner rated past animation (2026-12-16)
        print(note)
    print(f"strips: {out} ({t2 - t1:.0f} s drawing, {time.monotonic() - t0:.0f} s in all)")
    return result


# ---------------- QA before the full render (owner, 2026-11-25) ----------------
# "QA should always run on the stills, and only after it passes should the full render happen, so time doesn't get
# wasted on full re-renders." It was only ever written in the prompts, and some prompts said render-then-QA. Now:
# a passing stills render logs the video's fingerprint, QA can only pass those stills, the full render refuses
# unless QA passed this exact fingerprint, and ship refuses a video whose script changed after QA.
FP_NOTE = "fingerprint: "
_FP_SKIP = ("narrator", "experiments")   # render writes these itself
# A long video's chapter timestamps are only known after the full render, so Studio adds the description's
# CHAPTERS block then (agents/studio.md step 7); it says nothing new and must not count as a change after QA.
_CHAPTERS = re.compile(r"(?ims)^[ \t]*chapters[ \t]*:?[ \t]*\n(?:[ \t]*\d{1,2}(?::\d{2}){1,2}\b[^\n]*(?:\n|\Z))*")


def _fp_plan(plan: dict) -> dict:
    """The plan as the fingerprint sees it: the description without its chapter timestamps."""
    if not isinstance(plan.get("description"), str):
        return plan
    return {**plan, "description": re.sub(r"\n{3,}", "\n\n", _CHAPTERS.sub("", plan["description"])).strip()}


def fingerprint(vid: str, root: Path = ROOT) -> str:
    """'<words>.<code>': a hash of the script and plan (what is said and shown), and of the video's own beat code."""
    import hashlib
    d = _dir(vid, root)
    script = {k: v for k, v in (_read(d / "script.json") if (d / "script.json").is_file() else {}).items() if k not in _FP_SKIP}
    plan = _fp_plan(_read(d / "plan.json")) if (d / "plan.json").is_file() else {}
    words = hashlib.sha256(json.dumps([script, plan], sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]
    code = hashlib.sha256()
    src = root / "remotion" / "src" / "videos" / vid
    for f in sorted(src.rglob("*")) if src.is_dir() else []:
        if f.is_file():
            code.update(f.relative_to(src).as_posix().encode() + b"/" + f.read_bytes())
    return f"{words}.{code.hexdigest()[:16]}"


def _steps(vid: str, root: Path) -> list[dict]:
    f = _dir(vid, root) / "run.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.is_file() else []


def _fp_of(step: dict | None) -> str | None:
    return next((n[len(FP_NOTE):] for n in (step or {}).get("notes") or [] if isinstance(n, str) and n.startswith(FP_NOTE)), None)


def _stills_fp(vid: str, root: Path) -> str | None:
    """The fingerprint of the latest stills render (only stills renders log one)."""
    return next((fp for s in reversed(_steps(vid, root)) if s["agent"] == "render" and (fp := _fp_of(s))), None)


def full_render_problems(vid: str, root: Path = ROOT) -> list[str]:
    """Why the full render must not start yet (empty: go). It needs a QA pass on the stills of exactly this script
    and beat code. One exception: after a full render failed only on the motion gate (liveliness, which only the
    full video can measure), a fix to the beat code alone may be rendered again without another QA round."""
    steps = _steps(vid, root)
    qa = next((s for s in reversed(steps) if s["agent"] == "qa_review"), None)
    howto = f"render the stills (`python -m generator.run render {vid} --preview`), have QA pass them, then the full render"
    if qa is None or qa["status"] != "ok":
        return [f"full render refused: QA has not passed the stills yet; {howto}"]
    passed, now = _fp_of(qa), fingerprint(vid, root)
    if passed is None or passed == now:
        return []   # (a QA pass from before fingerprints: trusted)
    after = steps[steps.index(qa) + 1:]
    fulls = [s for s in after if s["agent"] == "render" and _fp_of(s) is None]
    motion_only = bool(fulls) and fulls[-1]["status"] == "failed" and all(n.startswith(("liveliness:", "note:", "warning:"))
                                                                         for n in fulls[-1]["notes"] if isinstance(n, str))
    if motion_only and passed.split(".")[0] == now.split(".")[0]:
        return []
    return [f"full render refused: the script, plan or beat code changed after QA passed the stills; {howto}"]


LIVELY_BAR = {"short": 3.0, "long": 2.0}   # the shot system moves far more than the old layouts (gates.py floor: 1.2)


WORDS_PER_MIN = {"short": 175, "long": 180}


def gate_problems(report: dict, settings: dict, fmt: str) -> list[str]:
    """The gates a render report can fail before or after the video: length, thin narration (long
    videos) and sound levels."""
    out = []
    lo, hi = length_range(settings, fmt)
    # half a second either way: a Short of 35.3 s took eight rewrites on 2026-11-05 for nothing a viewer notices
    slack = 0.5 if fmt == "short" else 0
    if not lo - slack <= report["duration_sec"] <= hi + slack:
        # how much to say, at the format's spoken pace (~175 words a minute in a Short at tempo 1.2, ~180 in a long video at 1.25)
        off = report["duration_sec"] - hi if report["duration_sec"] > hi else lo - report["duration_sec"]
        words = max(1, round(off * WORDS_PER_MIN[fmt] / 60))
        out.append(f"length {report['duration_sec']} s is outside {lo}–{hi} s: "
                   f"{'cut' if report['duration_sec'] > hi else 'add'} about {words} spoken words")
    voice = report.get("voice")
    if voice and fmt == "long":
        for l in [l for l in voice.get("lines", []) if l["fill"] < MIN_VOICE_FILL]:
            out.append(f"section {l['scene']}: the narration fills only {l['fill']*100:.0f}% of its "
                       f"{l['window']:.0f} s ({l['seconds']:.0f} s spoken). Write more, or shorten the section.")
    lively = report.get("liveliness")
    bar = LIVELY_BAR[fmt]
    if lively and lively.get("median", 99) < bar:
        out.append(f"motion median {lively['median']:.2f} is under {bar} for a {fmt} video in the shot system: "
                   f"more camera moves, money in motion, set changes (the showcase scored 9.3)")
    audio = report.get("audio")
    if audio and not (-1.6 <= audio["peak_db"] <= -0.4 and -21 <= audio["mean_db"] <= -15):
        out.append(f"audio levels off target: peak {audio['peak_db']} dB, mean {audio['mean_db']} dB")
    return out


LUFS_RANGE = (-16.0, -13.0)     # YouTube plays back against about -14 LUFS (research, 2026-11-03)
MIN_MUSIC_UNDER_VOICE = 18.0    # dB the bed sits under the voice in a Short (The Curious Plot ~29)


def loudness_warnings(audio: dict | None, fmt: str) -> list[str]:
    """Warnings, never failures: integrated loudness off YouTube's reference, or a Short's music
    too close under the voice (research loudness-in-render-json, adopted 2026-11-03)."""
    out: list[str] = []
    if not audio:
        return out
    lufs = audio.get("lufs")
    if isinstance(lufs, (int, float)) and not LUFS_RANGE[0] <= lufs <= LUFS_RANGE[1]:
        out.append(f"integrated loudness {lufs} LUFS is outside {LUFS_RANGE[0]:g} to {LUFS_RANGE[1]:g} "
                   f"(YouTube turns loud audio down but never quiet audio up)")
    gap = audio.get("music_under_voice_db")
    if fmt == "short" and isinstance(gap, (int, float)) and gap < MIN_MUSIC_UNDER_VOICE:
        out.append(f"the music sits only {gap} dB under the voice (at least {MIN_MUSIC_UNDER_VOICE:g} in a Short)")
    return out


def load_study_rules(root: Path = ROOT, slug: str | None = None) -> list | None:
    """The channel's studied rules (`channels/<slug>/study/rules.json`, written by the Study feature), or None
    when it has none (old channels and videos are unaffected)."""
    f = channels.channel_root(slug, root) / "study" / "rules.json"
    if not f.is_file():
        return None
    try:
        data = json.loads(f.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    return data if isinstance(data, list) else None


def _rule_id(v: object) -> str:
    s = str(v or "").strip()
    return s[2:] if s.startswith("R-") else s


def studied_problems(script: dict, rules: list | None, require: bool = True) -> list[str]:
    """A studied rule the director can build (non-empty kit.have) is used on some beat (`params.studied`),
    or the script says why none fits (`studied_skip`); every `params.studied` names a rule that exists."""
    rules = [r for r in (rules or []) if isinstance(r, dict)]
    ids = {_rule_id(r.get("id")) for r in rules if r.get("id")}
    buildable = [r for r in rules if ((r.get("kit") or {}).get("have") or [])]
    out: list[str] = []
    used = False
    for i, b in enumerate(script.get("beats") or []):
        p = (b or {}).get("params") if isinstance(b, dict) else None
        sid = p.get("studied") if isinstance(p, dict) else None
        if not sid:
            continue
        used = True
        if rules is None or not ids:
            out.append(f"beat {i + 1}: params.studied \"{sid}\" names a studied rule, but the channel has no study/rules.json")
        elif _rule_id(sid) not in ids:
            out.append(f"beat {i + 1}: params.studied \"{sid}\" is not a rule in study/rules.json "
                       f"(one of: {', '.join(sorted(ids))})")
    skip = script.get("studied_skip")
    if require and buildable and not used and not (isinstance(skip, str) and skip.strip()):
        out.append(f"no beat uses a studied rule: give the beat whose line fits a rule's `when` params.studied "
                   f"(buildable: {', '.join(sorted(_rule_id(r.get('id')) for r in buildable))}), or set a top-level "
                   f"\"studied_skip\" with the reason none fits (generator/prompts/director.md \"Studied rules\")")
    return out


def lint(vid: str, root: Path = ROOT) -> list[str]:
    """Every check that needs neither the voice nor a single frame, in seconds (2026-10-29: the last
    33 videos needed up to twelve failed steps each, most of them found only after a render). Builds
    the timeline on an estimated voice in a scratch folder and runs the craft, picture, device, props,
    story, thumbnail and own-code checks. Writes nothing and logs no step: run it after every edit,
    before `render --preview`. Timing-based findings are on the estimated voice, so a beat that is
    close to a limit may still differ after the real one."""
    from renderer.timeline.build import build as build_timeline
    d = _dir(vid, root)
    script = _read(d / "script.json")
    plan_ = numbers.fill_plan(_read(d / "plan.json"), script) if (d / "plan.json").is_file() else {}
    earlier = [e for e in history.of_format(history.load(root), plan_format(script)) if e["id"] != vid]
    script = {**script, "experiments": experiments.for_video(vid, script.get("template"), root)}
    try:
        with tempfile.TemporaryDirectory() as tmp:
            tl = build_timeline(script, Path(tmp), voice="estimate")
    except (ValueError, RuntimeError) as e:
        return [str(e)]
    problems = craft.shot_problems(tl) + craft.camera_problems(tl) + [f"{p} (on the estimated voice)" for p in craft.picture_problems(tl)] + craft.mark_problems(tl) + craft.stage_problems(tl) + craft.device_problems(tl) + craft.second_beat_problems(tl) + craft.opening_problems(tl) + craft.lived_problems(tl) + craft.lived_code_problems(tl) + craft.floating_mark_problems(tl) + craft.one_stage_problems(tl) + craft.chapter_problems(tl)

    def _tl(e: dict) -> dict:
        f = cpath(root, "videos") / e["id"] / "timeline.json"
        return json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {"beats": []}
    problems += storyboard_gate(vid, root)   # the room first (owner, 2026-12-29): six scored panels before any beat is coded
    problems += craft.prop_problems(tl, [(e["id"], _tl(e)) for e in earlier[-craft.PROP_WINDOW:]])
    problems += story.timeline_problems(script, tl, [_read_script(e["id"], root) for e in earlier[-10:]])
    problems += images.script_problems(script, vid, root)
    problems += story.people_problems(script)   # people in the place, not only a count (owner, 2026-11-22)
    if ((pack.load(root=root).get("look") or {}).get("engine")) == "three":   # explainers show it working (owner, 2026-11-27)
        problems += story.mechanism_problems(script)
    problems += experiments.adherence_problems(vid, script, root)   # the video follows its arm of each test
    problems += repeated_event_words(script.get("beats") or [])   # an event on a repeated word lands on the first (doc-event-nth-word)
    if plan_format(script) == "long" and script.get("thumbnail"):
        for k, th in thumbs.specs(script):   # A, B and C (owner, 2026-11-11: three to pick from)
            problems += [f"thumbnail {k.upper()}: {p}" for p in thumbs.spec_problems(th, plan_.get("title", script.get("title", "")), script.get("story") or plan_.get("story"))]
            problems += thumbs.code_problems(vid, th, root)
        problems += [f"thumbnails: {p}" for p in thumbs.pick_problems(script)]
        # the channel's own thumbnail rules (channel.json `thumbs`, from its thumbnail playbook, 2026-11-20)
        problems += [f"thumbnails: {p}" for p in thumbs.channel_problems(thumbs.specs(script), pack.load(root=root).get("thumbs"), script.get("thumbnail_pick"))]
        problems += [f"thumbnails: {p}" for p in thumbs.realism_problems(vid, thumbs.specs(script), pack.load(root=root).get("thumbs"), root)]
    lo, hi = length_range(length_settings(load_settings(root), script, root), plan_format(script))
    sec_ = tl["durationInFrames"] / tl["fps"]
    if not lo * 0.95 <= sec_ <= hi * 1.05:
        problems.append(f"length about {sec_:.0f} s on the estimated voice; it must land in {lo}–{hi} s")
    problems += remotion.custom_problems(vid)
    # every thing animated its best way (owner, 2026-12-04): the line's event drawn, something acting on a word
    problems += life.video_problems(vid, d)
    problems += engine_problems(script, root) + media_problems(script, vid, root, stage=False)
    # studied techniques reach the video (2026-12-04); videos made before then are only checked for bad ids
    made = re.search(r"-(\d{8})-", vid)
    problems += studied_problems(script, load_study_rules(root), require=not made or made.group(1) >= "20261205")
    problems, advice_ = advice.split(problems)
    for n in advice_:
        print(n.upper()[:5] + n[5:])
    return problems


def pick_narrator(script: dict, vid: str, d: Path, root: Path, earlier: list[dict]) -> None:
    """Give the script its narrator and save it when it changes."""
    # voices rotate per video (CLAUDE.md): a missing narrator, or the previous video's, gives way to the
    # one used longest ago; it is saved in the script so a re-render keeps the same voice. The narrator
    # never shares a voice with a cast member who speaks in the same video (Sharma, Sikka)
    previous = (earlier[-1].get("style") or {}).get("voice") if earlier else None
    taken = cast_voices(script)
    if plan_format(script) == "short":
        # one narrator for every Short (owner review, 2026-11-11): the growing channels in this niche keep
        # one voice, and ours changed every video. Long videos still rotate.
        voices = pack.load(root=root)["voices"]
        narrator = voices["shortsNarrator"]   # the channel's own Shorts voice
        # a channel whose owner wants to hear several voices (geography, owner 2026-11-20: "use more voice
        # type so that I can know which sound better") lists them in channel.json voices.shortsNarrators or
        # its weekly loop's cycle/voices.json: its Shorts rotate through them, the one used longest ago
        # first, kept on a re-render
        if pool := [v for v in shorts_narrators(voices, root) if v not in taken]:
            # the script's narrator is kept only once this video has been voiced with it (a re-render, or the
            # full render after the stills); a narrator a new script arrives with (copied from an earlier one)
            # is not a choice: from 21 to 30 Nov every geography Short came in as bm_george and never rotated
            kept = script.get("narrator") in pool and script["narrator"] == _voiced_narrator(d)
            narrator = script["narrator"] if kept else next_narrator(earlier, taken, pool)
        if script.get("narrator") != narrator:
            script["narrator"] = narrator
            _write(d / "script.json", script)
    else:
        narrator = long_narrator(script.get("narrator"), previous, earlier, taken, root)
        if script.get("narrator") != narrator:
            script["narrator"] = narrator
            _write(d / "script.json", script)


def voice(vid: str, root: Path = ROOT) -> list[str]:
    """Speak every line into the voice cache before the beats are coded, and check the real length. The stills then
    only draw. Nothing is recorded: the render is still the gate."""
    d = _dir(vid, root)
    script = _read(d / "script.json")
    fmt = plan_format(script)
    pick_narrator(script, vid, d, root, [e for e in history.of_format(history.load(root), fmt) if e["id"] != vid])
    script["experiments"] = experiments.for_video(vid, script.get("template"), root)
    from renderer.timeline.build import speak_lines
    sec = round(speak_lines(script))
    print(f"voice: {len(script['beats'])} beats spoken, about {sec} s")
    lo, hi = length_range(length_settings(load_settings(root), script, root), fmt)
    return [] if lo - 0.5 <= sec <= hi + 0.5 else [
        f"length about {sec} s is outside {lo}–{hi} s: {'cut' if sec > hi else 'add'} about "
        f"{max(1, round((sec - hi if sec > hi else lo - sec) * WORDS_PER_MIN[fmt] / 60))} spoken words before coding the beats"]


def render(vid: str, preview: bool = False, root: Path = ROOT, force: bool = False) -> list[str]:
    """Render into videos/<id>/ and apply the mechanical QA gates (layout, length, audio levels)."""
    d = _dir(vid, root)
    settings = load_settings(root)
    started = history.now().isoformat()
    if not preview and not force and (blocked := full_render_problems(vid, root)):
        log_step(vid, "render", False, blocked, root, started)
        return blocked
    try:
        script = _read(d / "script.json")
        if script.get("template") not in TEMPLATES:
            raise ValueError(f"template must be one of {', '.join(TEMPLATES)}")
        # a format's own length (formats.json `length`); a setup channel's sample may set its own
        settings = length_settings(settings, script, root)
        # the things the video is about are built well and approved before any beat is drawn (owner, 2026-12-22)
        if bad := unapproved_models(vid, root) or storyboard_gate(vid, root):
            log_step(vid, "render", False, bad, root, started)
            return bad
        earlier = [e for e in history.of_format(history.load(root), plan_format(script)) if e["id"] != vid]
        pick_narrator(script, vid, d, root, earlier)
        # the video's A/B variants travel in the timeline, so scenes can read them and ship records them
        script["experiments"] = experiments.for_video(vid, script.get("template"), root)
        # the channel's engine and the licence gate, before anything is drawn: every asset logged and
        # allowed, then staged into remotion/public/media/<slug>/ (no media: nothing happens)
        if bad := engine_problems(script, root) + media_problems(script, vid, root):
            log_step(vid, "render", False, bad, root, started)
            return bad
        # length, narration and sound are known before the video is drawn: a render that would fail
        # on them stops after the stills instead of after the whole video
        def gate(r: dict) -> list[str]:
            out = gate_problems(r, settings, plan_format(script))
            if preview:   # the script and timing checks below too, before the first picture is drawn (2026-12-22)
                tl_ = _read(d / "timeline.json")
                out += advice.split(story.timeline_problems(script, tl_, [_read_script(e["id"], root) for e in earlier[-10:]])
                                    + images.script_problems(script, vid, root))[0]
            return out
        report = remotion.render_story(script, d, preview=preview, stop_if=gate)
    except (ValueError, RuntimeError) as e:
        log_step(vid, "render", False, [str(e)], root, started)
        return [str(e)]
    problems = (list(report["layout_problems"]) + list(report.get("craft_problems", [])) + [f"liveliness: {x}" for x in report.get("liveliness_problems", [])]
                + gate_problems(report, settings, plan_format(script)))
    # a Short's cover is designed, never a frame grabbed from the middle of the video (owner, 2026-10-21:
    # the first two new-style Shorts got a half-cut caption as their cover)
    if plan_format(script) == "short" and not script.get("thumbnail"):
        problems.append("a Short needs a `thumbnail` (its cover): `scene` (a frame of the video under the words: the default), "
                        "`versus`, `secret` or `story` (renderer/templates/short_story/README.md)")
    cover_notes: list[str] = []
    if plan_format(script) == "short":   # modelled on this topic's hits' covers when there are some: a note, never a failure (owner, 2026-11-23)
        plan_s = _read(d / "plan.json") if (d / "plan.json").is_file() else {}
        cover_notes = [f"note: cover: {p}" for p in thumbs.short_cover_problems(script.get("thumbnail"), plan_s.get("demand") or (plan_s.get("topic") or {}).get("demand"))]
    # a long video's thumbnails sell the whole promise, in words that add to the title (renderer/thumbs.py)
    plan_ = numbers.fill_plan(_read(d / "plan.json"), script) if (d / "plan.json").is_file() else {}
    drawn = not report.get("stopped_early")     # stopped at a gate before the cover: the one on disk is an older render's
    problems += [] if not drawn else thumbs.problems({**script, "title": plan_.get("title", script.get("title", "")), "story": script.get("story") or plan_.get("story")}, d)
    if plan_format(script) == "long" and script.get("thumbnail"):
        try:   # every reference is one of this topic's own hits (owner, 2026-11-11), not another topic's
            refs = thumbs.topic_refs(vid)
            for k, th in thumbs.specs(script):
                problems += [f"thumbnail {k.upper()}: {p}" for p in thumbs.reference_problems(th, refs)] if refs else []
        except (OSError, RuntimeError, ValueError) as e:
            print(f"note: topic references not checked ({e})", file=sys.stderr)
    if drawn and plan_format(script) == "long" and (d / "thumbnail.png").is_file():
        try:   # ours among the topic's hits, for QA (other channels' pictures: git-ignored, never shipped)
            thumbs.feed(vid, title=plan_.get("title"))
        except (OSError, RuntimeError, ValueError) as e:
            print(f"note: no feed preview ({e})", file=sys.stderr)
    # the story's own things, not the last videos' (build beats; 2026-10-26)
    tl_now = _read(d / "timeline.json") if (d / "timeline.json").is_file() else {"beats": []}
    def _tl(e: dict) -> dict:
        f = cpath(root, "videos") / e["id"] / "timeline.json"
        return json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {"beats": []}
    problems += craft.prop_problems(tl_now, [(e["id"], _tl(e)) for e in earlier[-craft.PROP_WINDOW:]])
    problems += story.timeline_problems(script, tl_now, [_read_script(e["id"], root) for e in earlier[-10:]])
    problems += images.script_problems(script, vid, root)
    # every cover a different picture: not like the last covers of this format
    problems += [] if not drawn else craft.cover_problems(d / "thumbnail.png", [(e["id"], cpath(root, "videos") / e["id"] / "thumbnail.png") for e in earlier])
    audio = report.get("audio")
    rendered = "liveliness" in report
    ok_note = f"{report['duration_sec']} s, {report['style']['palette']}/{report['style']['genre']}" + (f", peak {audio['peak_db']} dB, mean {audio['mean_db']} dB" if audio and rendered else " (preview only)")
    warnings = []
    if plan_format(script) == "short" and (d / "timeline.json").exists():   # measured on the real voice timing
        warnings = [f"warning: {w}" for w in event_gaps(_read(d / "timeline.json")["beats"])]
    warnings += [f"warning: {w}" for w in loudness_warnings(audio, plan_format(script))] if rendered else []
    warnings += cover_notes
    problems = list(dict.fromkeys(problems))
    problems, advice_ = advice.split(problems)     # notes are logged and shown, and never fail the render
    for n in advice_:
        print(n.upper()[:5] + n[5:])
    fp = [f"{FP_NOTE}{fingerprint(vid, root)}"] if preview else []   # the stills QA looks at (record)
    log_step(vid, "render", not problems, fp + (problems or [ok_note]) + advice_ + warnings + (["note: full render forced (--force)"] if force else []), root, started)
    return problems


def _latest_checks(steps: list[dict]) -> dict[str, dict]:
    return {s["agent"]: s for s in steps if s["agent"] in CHECKERS}


SHARED_CODE = ("renderer", "generator", "remotion/src")


def shared_code_left_behind(root: Path = ROOT) -> list[str]:
    """Changed or new shared code files that are not committed (owner, 2026-12-24: the first elimination long video
    shipped on 14 Dec while its `elimination` maths stayed on a session branch, so main could not make another one
    for ten days and a long slot was lost). A video's own folder under remotion/src/videos/ ships with it and is
    not counted. Empty outside a git checkout."""
    r = subprocess.run(["git", "status", "--porcelain", "--untracked-files=all", "--", *SHARED_CODE],
                       cwd=root, capture_output=True, text=True)
    if r.returncode != 0:
        return []
    files = [line[3:].split(" -> ")[-1].strip('"') for line in r.stdout.splitlines() if len(line) > 3]
    return sorted(f for f in files if not f.startswith("remotion/src/videos/") and "__pycache__" not in f)


def ship(vid: str, commit: bool = False, release: bool = False, root: Path = ROOT, push: bool = False, media_branch: bool = False) -> dict:
    """Write manifest.json and append to history. Refuses unless all three checks passed and the
    video is rendered. `release` uploads the mp4 with gh, then `commit` makes a git commit (so the
    commit records the upload) and `push` pushes it."""
    d = _dir(vid, root)
    plan, script, report = _read(d / "plan.json"), _read(d / "script.json"), _read(d / "render.json")
    plan = numbers.fill_plan(plan, script)     # {placeholders} in the title and description become Python's figures
    # real photos (CC BY/BY-SA), licensed footage, photos and filings are credited, fitted to YouTube's 5000 bytes
    lines = images.credit_lines(script, vid, root) + media_credit_lines(script, vid, root)
    base = credits.fix_sources(plan["description"], script.get("facts"), credited=bool(lines))   # the Sources line from the facts
    plan["description"] = credits.fit(base, list(dict.fromkeys(lines)))
    steps = json.loads((d / "run.json").read_text(encoding="utf-8"))
    checks = _latest_checks(steps)
    blockers = [f"{c} has not passed" for c in CHECKERS if checks.get(c, {}).get("status") != "ok"]
    # the video QA passed is the one shipped: no script or plan change after it (owner, 2026-11-25)
    if (qa_fp := _fp_of(checks.get("qa_review"))) and qa_fp.split(".")[0] != fingerprint(vid, root).split(".")[0]:
        blockers.append("the script or plan changed after QA passed: render the stills, QA them, then render the video again")
    if (above := animation.must_beat(vid, root)) is not None:   # never below the owner's bar (2026-12-22)
        blockers += animation.problems(vid, root) or [x for x in [animation.below(animation.load(vid, root) or {}, above, root)] if x]
    blockers += unapproved_models(vid, root) + storyboard_gate(vid, root)
    if not (d / "video.mp4").is_file():
        blockers.append("video.mp4 is missing (render without --preview)")
    if (d / "manifest.json").is_file():
        blockers.append("already shipped (manifest.json exists)")
    if commit and (left := shared_code_left_behind(root)):
        blockers.append("shared code this video was made with is not committed, so main could never compute or re-render "
                        f"it ({', '.join(left[:6])}): commit it first (ship pushes it to main with the video)")
    if blockers:
        raise ValueError("cannot ship: " + "; ".join(blockers))
    # another run (another channel's, or this one's) may have shipped this id while we made the video:
    # the database and the release tag key videos by id alone, so a second video under it is lost
    if (holder := history.taken_elsewhere(vid, root)):
        raise ValueError(f"cannot ship: {vid} is already used by {holder} on origin/main; run "
                         f"`python -m generator.run reid {vid}` to move this video to a free id, then ship again")

    created = history.now().isoformat()
    fmt = plan_format(plan)
    tag = f"video-{vid}"
    voice = report.get("voice")
    style = {**report["style"], "voice": voice["name"] if voice else None}
    if plan.get("arms"):
        style["arms"] = plan["arms"]     # the variant system's options: the publisher reads the upload category
    log_step(vid, "ship", True, [f"Manifest written; release asset {'uploaded' if release else 'not uploaded (dry run)'}."], root)
    manifest = {
        "id": vid, "createdAt": created, "status": "qa_passed", "format": fmt,
        "template": plan["template"], "topic": plan["topic"], "title": plan["title"], "description": plan["description"],
        "hashtags": plan["hashtags"], "hookStyle": plan["hook_style"], "cta": plan["cta"],
        "seed": script["seed"], "style": style, "voice": voice, "durationSec": report["duration_sec"], "audio": report.get("audio"),
        "experiments": report.get("experiments", {}),
        # a new channel's sample (step 3d): queued like any video, but its channel uploads nothing before Launch
        **({"sample": True} if load_settings(root).get("channelStatus") == "setup" else {}),
        # who speaks, for the evaluator's voice ranking: the hook's voice and the narrator's share of the words
        "heard": heard(script, voice["name"] if voice else script.get("narrator")),
        "checks": [{"checker": c, "passed": True, "notes": checks[c]["notes"]} for c in CHECKERS],
        "agentRuns": json.loads((d / "run.json").read_text(encoding="utf-8")),
        "files": {"thumbnail": "thumbnail.png", "preview": "preview.png", "script": "script.json"},
        "release": {"tag": tag, "asset": "video.mp4", "uploaded": False},
    }
    if media_branch:
        manifest["release"]["mediaBranch"] = f"media/{vid}"
    if (urgent := topics.urgency(plan, root)) is not None:
        manifest["priority"] = urgent   # ingest puts it at the front of the upload queue
    if promo.kin(plan):
        manifest["promoOf"] = plan["promo_of"]   # the publisher sends it once its long video is up (generator/promo.py)
    if animation.path(vid, root).is_file() and not animation.problems(vid, root):   # the animator's scores (2026-12-11)
        manifest["animation"] = animation.manifest_entry(animation.load(vid, root), vid, root)
    if story_review.path(vid, root).is_file() and not story_review.problems(vid, root):   # the story editor's scores (2026-12-16)
        manifest["story"] = story_review.manifest_entry(story_review.load(vid, root), story_review.load_angles(vid, root))
    if (th := script.get("thumbnail")) and fmt == "long":   # three thumbnails, Studio's scores and pick (owner, 2026-11-11)
        manifest["thumbnails"] = thumbs.manifest_entries(script)
        manifest["thumbnailModel"] = {"pattern": th.get("pattern"), "references": [r.get("id") for r in th.get("references") or [] if isinstance(r, dict)]}
    _write(d / "manifest.json", manifest)
    history.append({
        "id": vid, "created_at": created, "template": plan["template"], "topic": plan["topic"], "title": plan["title"],
        "description": plan["description"], "hook_style": plan["hook_style"], "cta": plan["cta"], "style": style, "format": fmt,
        "story": plan.get("story"), "shape": shapes.shape_id(plan.get("shape")),
        **({"promo_of": plan["promo_of"]} if promo.kin(plan) else {}),
        # how crowded its story was, so our results can be read by crowd (generator/saturation.py)
        **({"crowd": snap} if (snap := saturation.snapshot((plan.get("topic") or {}).get("feed_id"),
                                                          history.ist_day(created), fmt, root)) else {}),
    }, root)

    if release:
        manifest = upload_release(vid, root)
    if commit:
        commit_video(vid, f"Add video {vid}: {plan['title']}", push, root)
    if media_branch:   # after the push to main, so the workflow can read the manifest
        try:
            push_media_branch(vid, root)
        except subprocess.CalledProcessError as e:
            raise ValueError(f"manifest and history are saved, but pushing media/{vid} failed: {(e.stderr or b'').decode(errors='replace').strip() or e}") from e
    return manifest


_IMPORT = re.compile(r"""from\s+["']\./([A-Za-z0-9_.-]+)["']""")


def _own_code(vid: str, script: dict, root: Path) -> list[Path]:
    """This video's files in remotion/src/videos/<vid>/: the components its beats name and what they
    import from the folder (the folder can also hold another channel's video of the same id)."""
    code = root / "remotion" / "src" / "videos" / vid
    if not code.is_dir():
        return []
    todo = [str((b.get("params") or {}).get("component")) for b in script.get("beats", []) if (b.get("params") or {}).get("component")]
    th = script.get("thumbnail") or {}
    if th.get("component"):
        todo.append(str(th["component"]))
    seen: dict[str, Path] = {}
    while todo:
        name = todo.pop().removesuffix(".tsx").removesuffix(".ts")
        f = next((code / f"{name}{ext}" for ext in (".tsx", ".ts") if (code / f"{name}{ext}").is_file()), None)
        if f is None or f.name in seen:
            continue
        seen[f.name] = f
        todo.extend(_IMPORT.findall(f.read_text(encoding="utf-8")))
    return sorted(seen.values())


def reid(old: str, new: str | None = None, root: Path = ROOT) -> str:
    """Move a video (made or shipped) to a free id: its folder, its own code, its history entry and every
    mention of the old id in its files. For a video whose id another run took first."""
    d = _dir(old, root)
    if not d.is_dir():
        raise ValueError(f"no video folder for {old}")
    history.fetch_main(root)
    entries = history.load(root)
    fmt = "long" if old.startswith("L-") else "short"
    if new is None:
        day = datetime.strptime(old.split("-")[1], "%Y%m%d").replace(hour=12, tzinfo=history.IST)
        new = history.next_id([e for e in entries if e["id"] != old], at=day, root=root, fmt=fmt)
    if new in history.used_ids([], new.split("-")[0], root):
        raise ValueError(f"{new} is already used")
    script = _read(d / "script.json") if (d / "script.json").is_file() else {}
    own = _own_code(old, script, root)
    tracked = lambda p: subprocess.run(["git", "ls-files", "--error-unmatch", str(p)], cwd=root, capture_output=True).returncode == 0
    nd = d.parent / new
    if tracked(d / "plan.json") or tracked(d / "manifest.json"):
        subprocess.run(["git", "mv", str(d), str(nd)], cwd=root, check=True)
    else:
        d.rename(nd)
    if own:
        ncode = root / "remotion" / "src" / "videos" / new
        ncode.mkdir(parents=True, exist_ok=True)
        for f in own:
            if tracked(f):
                subprocess.run(["git", "mv", str(f), str(ncode / f.name)], cwd=root, check=True)
            else:
                f.rename(ncode / f.name)
        oc = root / "remotion" / "src" / "videos" / old
        if oc.is_dir() and not any(oc.iterdir()):
            oc.rmdir()
    quoted = (f'"{old}"', f'"{new}"')
    for f in [*nd.glob("*.json"), cpath(root, "history/history.json"), cpath(root, shapes.FILE), cpath(root, "improvement/editor/ranking.json")]:
        if f.is_file():
            t = f.read_text(encoding="utf-8")
            u = t.replace(old, new) if f.parent == nd else t.replace(*quoted)
            if u != t:
                f.write_text(u, encoding="utf-8", newline="\n")
    return new


def gh_exe() -> str:
    """Path to the GitHub CLI (PATH first, then the default Windows install location)."""
    found = shutil.which("gh") or next((str(p) for p in (Path(r"C:\Program Files\GitHub CLI\gh.exe"),) if p.is_file()), None)
    if not found:
        raise ValueError("gh CLI is not installed")
    return found


def commit_video(vid: str, message: str, push: bool = False, root: Path = ROOT) -> None:
    paths = [channels.rel(root, f"videos/{vid}"), channels.rel(root, "history/history.json")]
    plan_f = cpath(root, "videos") / vid / "plan.json"
    if plan_f.is_file() and shapes.record_new(json.loads(plan_f.read_text(encoding="utf-8")), vid, root):
        paths.append(channels.rel(root, shapes.FILE))   # a new story shape joins the library as `trial`
    if (root / "remotion" / "src" / "videos" / vid).is_dir():   # the video's own code (hook, beats, props, thumbnail) ships with it
        paths.append(f"remotion/src/videos/{vid}")
    if images.REAL.is_dir():   # real photos it fetched, with their credits
        paths.append(images.REAL.relative_to(ROOT).as_posix())
    licences = channels.channel_root(None, root) / "media" / "licences.json"
    if licences.is_file():   # the licence log of the media it used (the files stay in the cache)
        paths.append(licences.relative_to(root).as_posix())
    # the story editor's sourced facts ("added_by": "story_editor <id>") and its lessons (2026-12-16); `git add` of
    # an unchanged file adds nothing
    for f in (cpath(root, topics.FILES["short"]), channels.channel_root(None, root) / "prompts" / "story-lessons.md"):
        if f.is_file():
            paths.append(f.resolve().relative_to(root.resolve()).as_posix())
    subprocess.run(["git", "add", *paths], cwd=root, check=True)
    subprocess.run(["git", "commit", "-q", "-m", message], cwd=root, check=True)
    if push:
        subprocess.run(["git", "push", "-q", "origin", "HEAD:main"], cwd=root, check=True)


MEDIA_PART_BYTES = 90 * 1024 * 1024   # under GitHub's 100 MB limit for one file in a push


def push_media_branch(vid: str, root: Path = ROOT) -> str:
    """Push a branch media/<id> that is the current commit plus video.mp4 at the repo root.

    Cloud sessions are not allowed to create GitHub Releases, but they can push branches. The
    release-video workflow turns this branch into Release video-<id> and deletes the branch.
    The branch is built on HEAD (not as an orphan) because GitHub only runs a workflow if its
    file is in the pushed commit. A throwaway index is used, so the working tree and the real
    index are untouched. HEAD should already be pushed, so the push carries only the mp4."""
    mp4 = _dir(vid, root) / "video.mp4"
    if not mp4.is_file():
        raise ValueError("video.mp4 is missing")
    with tempfile.TemporaryDirectory() as tmp:
        env = {**os.environ, "GIT_INDEX_FILE": str(Path(tmp) / "index")}

        def git(*args: str) -> str:
            return subprocess.run(["git", *args], cwd=root, check=True, capture_output=True, env=env).stdout.decode().strip()

        git("read-tree", "HEAD")
        # GitHub refuses a file over 100 MB in a push, and a long video is 200 MB+: it goes in parts
        # (video.mp4.part-000, -001, ...), which release-video.yml joins back byte for byte
        data = mp4.read_bytes()
        if len(data) <= MEDIA_PART_BYTES:
            parts = [("video.mp4", mp4)]
        else:
            parts = []
            for i in range(0, len(data), MEDIA_PART_BYTES):
                part = Path(tmp) / f"video.mp4.part-{i // MEDIA_PART_BYTES:03d}"
                part.write_bytes(data[i:i + MEDIA_PART_BYTES])
                parts.append((part.name, part))
        for name, path in parts:
            git("update-index", "--add", "--cacheinfo", f"100644,{git('hash-object', '-w', str(path))},{name}")
        commit = git("commit-tree", git("write-tree"), "-p", "HEAD", "-m", f"Video {vid}")
        branch = f"media/{vid}"
        git("push", "-q", "origin", f"{commit}:refs/heads/{branch}")
    return branch

def file_slug(title: str, fallback: str) -> str:
    """A file name from a title: "How the casino wins 🎰" -> "how-the-casino-wins" (80 characters at most)."""
    import re
    import unicodedata
    ascii_ = unicodedata.normalize("NFKD", title).encode("ascii", "ignore").decode()
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_.lower()).strip("-")[:80].rstrip("-")
    return slug or fallback


def upload_release(vid: str, root: Path = ROOT) -> dict:
    """Upload videos/<id>/video.mp4 as the asset of GitHub Release video-<id> and record it in the
    manifest. Works on a video shipped earlier without --release."""
    d = _dir(vid, root)
    manifest = _read(d / "manifest.json")
    if manifest.get("status") != "qa_passed":
        raise ValueError(f"{vid} has status {manifest.get('status')!r}; only qa_passed videos are released")
    if manifest["release"]["uploaded"]:
        raise ValueError(f"{vid} is already uploaded as {manifest['release']['tag']}")
    if not (d / "video.mp4").is_file():
        raise ValueError("video.mp4 is missing")
    # named after its title, so a download is "how-the-casino-wins.mp4", not "video (16).mp4"
    with tempfile.TemporaryDirectory() as tmp:
        named = Path(tmp) / f"{file_slug(manifest['title'], vid)}.mp4"
        shutil.copyfile(d / "video.mp4", named)
        subprocess.run([gh_exe(), "release", "create", manifest["release"]["tag"], str(named),
                        "--title", manifest["title"], "--notes", f"Video {vid}"], cwd=root, check=True)
    manifest["release"].update(uploaded=True, uploadedAt=history.now().isoformat())
    _write(d / "manifest.json", manifest)
    return manifest

def fail(vid: str, reason: str, root: Path = ROOT) -> dict:
    """Mark a video failed. It is not added to history, so its topic can be tried again."""
    d = _dir(vid, root)
    plan = _read(d / "plan.json")
    run = d / "run.json"
    manifest = {"id": vid, "createdAt": history.now().isoformat(), "status": "failed", "failReason": reason,
                "template": plan["template"], "topic": plan["topic"], "title": plan["title"],
                "agentRuns": json.loads(run.read_text(encoding="utf-8")) if run.is_file() else []}
    _write(d / "manifest.json", manifest)
    return manifest


NO_CHANNEL = {"stop": "no channel",
              "why": "this run names no channel (--channel <slug> or CHANNEL): a per-channel routine stops and disables itself"}


def _pop_channel(argv: list[str]) -> tuple[list[str], str | None]:
    """`--channel <slug>` (or `--channel=<slug>`) anywhere on the command line: the channel to work on."""
    out, slug, i = [], None, 0
    while i < len(argv):
        if argv[i] == "--channel" and i + 1 < len(argv):
            slug, i = argv[i + 1], i + 2
            continue
        if argv[i].startswith("--channel="):
            slug = argv[i].split("=", 1)[1]
        else:
            out.append(argv[i])
        i += 1
    return out, slug


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="generator.run", description=__doc__.split("\n\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("state")
    p.add_argument("--format", choices=("short", "long"), default="short")
    p.add_argument("--day", action="store_true", help="count the day's Shorts, not this run's (the spare and trend runs)")
    for name in ("check-plan", "number-check", "figures", "lint", "voice", "storyboard"):
        sub.add_parser(name).add_argument("id")
    p = sub.add_parser("record")
    p.add_argument("id")
    p.add_argument("agent", choices=AGENTS)
    g = p.add_mutually_exclusive_group(required=True)
    g.add_argument("--passed", action="store_true")
    g.add_argument("--failed", action="store_true")
    p.add_argument("--note", action="append", default=[])
    p = sub.add_parser("render")
    p.add_argument("id")
    p.add_argument("--preview", action="store_true")
    p.add_argument("--force", action="store_true", help="full render without a QA pass on these stills (owner only: an old video's re-render)")
    p = sub.add_parser("strips")            # each beat's frame strip and motion measures, for the animator
    p.add_argument("id")
    p.add_argument("--beats", default=None, help="comma-separated beat ids (default: every beat)")
    p.add_argument("--fps", type=float, default=None, help="frames per second of beat (default 4; 2 on a 3D channel)")
    p = sub.add_parser("models")            # a 3D Short's models from every side, for the model reviewer
    p.add_argument("id")
    p.add_argument("--only", default=None, help="comma-separated Model<Name> components (default: all)")
    p = sub.add_parser("ship")
    p.add_argument("id")
    p.add_argument("--commit", action="store_true")
    p.add_argument("--release", action="store_true")
    p.add_argument("--push", action="store_true")
    p.add_argument("--media-branch", action="store_true")
    sub.add_parser("media").add_argument("id")
    p = sub.add_parser("reid")              # move a video to a free id (another run shipped its id first)
    p.add_argument("id")
    p.add_argument("--to", default=None)
    p = sub.add_parser("release")
    p.add_argument("id")
    p.add_argument("--commit", action="store_true")
    p.add_argument("--push", action="store_true")
    p = sub.add_parser("fail")
    p.add_argument("id")
    p.add_argument("--reason", required=True)
    sub.add_parser("rank").add_argument("--format", choices=("short", "long"), default="short")   # the editor's scores
    p = sub.add_parser("failures")          # what failed lately, grouped: the writer reads it before writing
    p.add_argument("--days", type=int, default=14)
    p.add_argument("--format", choices=("short", "long"), default=None)
    # research and Scout run this before writing new topics: stale, expired and weak unused topics go
    sub.add_parser("prune-feed").add_argument("--format", choices=("short", "long"), default="short")
    sub.add_parser("prompt").add_argument("name")   # a shared prompt with the channel's own addition appended
    p = sub.add_parser("template-work")
    p.add_argument("template")
    p.add_argument("action")
    p.add_argument("--enabled", action="store_true")
    argv, slug = _pop_channel(sys.argv[1:] if argv is None else list(argv))
    a = ap.parse_args(argv)
    # every command is per-channel: the CLI never falls back to the layout's default channel, so a routine
    # whose prompt names no channel (an old routine of a deleted channel) can't run for another one.
    # `state` tells it to stop (generator/prompts/routine.md, agents/policy.md); every other command refuses
    if not (slug or os.environ.get("CHANNEL")):
        if a.cmd == "state":
            print(json.dumps({**NO_CHANNEL, "format": a.format}, indent=2))
            return 0
        print(f"error: no channel: pass --channel <slug> or set CHANNEL (python -m generator.run {a.cmd} --channel <slug>)",
              file=sys.stderr)
        return 2
    channels.use(slug)
    # a deleted channel (generator/channels.py deleted): `state` tells the routine to disable itself
    # (generator/prompts/routine.md, agents/policy.md), and nothing else runs, so no file is written for it
    if channels.deleted():
        if a.cmd == "state":
            print(json.dumps({**channels.STOP, "channel": channels.current()}, indent=2))
            return 0
        print(f"error: channel {channels.current()!r} was deleted: nothing to do", file=sys.stderr)
        return 2

    if a.cmd in turns.HEAVY:   # one heavy job at a time on this machine: a run works on two Shorts at once (2026-12-23)
        with turns.turn(f"{a.cmd} {a.id}" + (" --preview" if getattr(a, "preview", False) else "")):
            return _run(a)
    return _run(a)


def _run(a: argparse.Namespace) -> int:
    try:
        if a.cmd == "state":
            print(json.dumps(state(fmt=a.format, since=None if a.day or a.format == "long" else run_started(channels.current())), indent=2, ensure_ascii=False))
            return 0
        if a.cmd == "figures":
            print(json.dumps(figures(a.id), indent=2, ensure_ascii=False))
            return 0
        if a.cmd == "record":
            record(a.id, a.agent, a.passed, a.note)
            print(f"recorded {a.agent}: {'passed' if a.passed else 'failed'}")
            return 0
        if a.cmd == "storyboard":
            if bad := record_storyboard(a.id):
                print("storyboard not passed:\n- " + "\n- ".join(bad))
                return 1
            print(f"recorded storyboard: passed ({storyboard.note(storyboard.load(a.id))})")
            return 0
        if a.cmd == "strips":
            strips(a.id, [b.strip() for b in a.beats.split(",") if b.strip()] if a.beats else None, a.fps)
            return 0
        if a.cmd == "models":
            for f in model_sheets(a.id, [c.strip() for c in a.only.split(",") if c.strip()] if a.only else None):
                print(f"model sheet: {f}")
            return 0
        if a.cmd == "ship":
            m = ship(a.id, a.commit, a.release, push=a.push, media_branch=a.media_branch)
            print(f"shipped {m['id']}: {m['title']} (release uploaded: {m['release']['uploaded']}, media branch: {m['release'].get('mediaBranch', 'none')})")
            return 0
        if a.cmd == "reid":
            print(f"moved {a.id} to {reid(a.id, a.to)}")
            return 0
        if a.cmd == "media":
            print(f"pushed {push_media_branch(a.id)}")
            return 0
        if a.cmd == "release":
            m = upload_release(a.id)
            if a.commit:
                commit_video(a.id, f"Release video {a.id}", a.push)
            print(f"uploaded {m['release']['tag']}")
            return 0
        if a.cmd == "fail":
            fail(a.id, a.reason)
            print(f"marked {a.id} failed")
            return 0
        if a.cmd == "failures":
            owner = feedback.report(ROOT, a.format or "short")
            print((owner + "\n\n" if owner else "") + failures.report(ROOT, a.days, a.format))
            return 0
        if a.cmd == "rank":
            print(json.dumps(editor.rank(ROOT, a.format), indent=2, ensure_ascii=False))
            return 0
        if a.cmd == "prune-feed":
            gone = topics.prune_file(history.of_format(history.load(), a.format), history.ist_day(history.now().isoformat()), fmt=a.format)
            print("\n".join(f"dropped {g}" for g in gone) or "nothing to drop")
            return 0
        if a.cmd == "prompt":
            print(channels.prompt(a.name))
            return 0
        if a.cmd == "template-work":
            print(json.dumps(history.append_template_work(a.template, a.action, a.enabled)))
            return 0
        problems = {"check-plan": check_plan, "number-check": run_number_check, "lint": lint, "voice": voice}[a.cmd](a.id) if a.cmd != "render" else render(a.id, a.preview, force=a.force)
    except (ValueError, subprocess.CalledProcessError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    for p in problems:
        print(f"FAIL: {p}")
    if not problems:
        print("ok")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
