"""CI guard for agent branches. Decides whether an agent's change may merge into main.

    python scripts/guard.py --agent improver --base origin/main --head HEAD [--json]

Exit 0 = allowed, 1 = blocked (reasons printed). The rules live here, not in the agents' prompts,
so no prompt can talk its way past them. This file, the workflows and agents/policy.md are
themselves off-limits to every agent.
"""
from __future__ import annotations

import argparse
import fnmatch
import json
import re
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

ALLOW: dict[str, list[str]] = {
    "research": ["improvement/research/*", "improvement/events/*", "improvement/activity/*-research.json", "improvement/notifications/research.json", "improvement/feedback-acks/research.json",
                 "improvement/cycle/backlog.json"],   # the weekly loop's challenger list: research adds candidates
    # the improver owns how the videos look and move too (owner, 2026-10-17): scenes, cast, camera, design
    "improver": ["generator/*", "renderer/*", "examples/*", "remotion/src/*", "remotion/test/*",
                 "config/experiments.json", "improvement/experiments.json",
                 "improvement/journal.md", "improvement/weekly/*", "improvement/template-decisions.json",
                 "improvement/research/proposals.json", "improvement/research/shapes.json", "improvement/longform/backlog.json",
                 # the category loop (owner, 2026-12-08): it applies verdicts (retire, mix) and keeps their tally
                 "improvement/research/formats.json", "improvement/analysis/categories.json",
                 "improvement/feedback-acks/improver.json", "improvement/cycle/*",
                 "improvement/activity/*-improver.json", "improvement/notifications/improver.json",
                 "channels/*/changes.json",   # each channel's default changes, one at a time (multi-channel step 4)
                 "channels/*/prompts/animation-calibration.json",   # owner's animation ratings vs the animator's (2026-12-16)
                 "improvement/study/built.json"],   # pieces it built for study rules (owner, 2026-12-04)
    "dashboard": ["apps/dashboard/src/*", "apps/dashboard/e2e/*", "apps/dashboard/package.json", "apps/dashboard/package-lock.json",
                  "apps/dashboard/playwright.config.ts", "improvement/dashboard/*", "improvement/activity/*-dashboard.json",
                  "improvement/notifications/dashboard.json", "improvement/feedback-acks/dashboard.json"],
    "auditor": ["generator/*", "renderer/*", "examples/*", "remotion/src/*", "remotion/test/*",
                "apps/dashboard/src/*", "apps/dashboard/e2e/*", "workers/*",
                "improvement/auditor/*", "improvement/analysis/*", "improvement/cycle/backlog.json", "improvement/activity/*-auditor.json", "improvement/notifications/auditor.json", "improvement/feedback-acks/auditor.json"],
    # long-form: scout researches and never touches code; studio pushes its videos straight to main
    # (like the Shorts video run) and uses its branch only for reports.
    "scout": ["improvement/longform/*", "improvement/activity/*-scout.json", "improvement/notifications/scout.json", "improvement/feedback-acks/scout.json",
              "improvement/research/thumbnails.json"],   # its Monday thumbnail examples (owner-approved 2026-11-03)
    "studio": ["improvement/longform/*", "improvement/activity/*-studio.json", "improvement/notifications/studio.json", "improvement/feedback-acks/studio.json"],
    # the monthly review writes its review, next month's focus and setting proposals; it never changes code or settings
    # watches our recent Shorts twice a week and writes lessons the writer follows (owner, 2026-11-12); never code
    "reviewer": ["generator/prompts/lessons.md", "channels/*/prompts/story-lessons.md", "improvement/review/*", "improvement/cycle/backlog.json",
                 "improvement/activity/*-reviewer.json", "improvement/notifications/reviewer.json", "improvement/feedback-acks/reviewer.json"],
    "monthly": ["improvement/monthly/*", "improvement/activity/*-monthly.json", "improvement/notifications/monthly.json", "improvement/feedback-acks/monthly.json"],
}
# protected files an agent may still change (its fixes for data bugs live there)
UNLOCK: dict[str, list[str]] = {
    "auditor": ["workers/*", "apps/dashboard/src/lib/live-stats.ts"],
    # the pieces it built for study rules (owner, 2026-12-04); the rest of study/ stays workers/study.ts's
    # (owner, 2026-12-13: FORBID was checked first, so built.json could never merge)
    "improver": ["improvement/study/built.json"],
}
# never, for any agent (checked before the allow-lists)
FORBID = [
    ".github/*", "workers/*", "scripts/*", "agents/*", "CLAUDE.md", "PLAN.md", "netlify.toml", "config/settings.json",
    "history/*", "videos/*", "metrics/*", "improvement/evaluate.py",
    "improvement/categories.py",   # the category verdicts' rules: the measuring stick, like the evaluator (2026-12-08)
    "channel/*", "channel/profile.md", "config/market.json",   # who the channel is for and what it watches: the owner's
    "improvement/tests/*", "improvement/merge-log.json",   # were inside the comment above until 2026-11-13
    # the Study page's results are written by workers/study.ts, never by hand (owner, 2026-11-13)
    "improvement/study/*", "generator/prompts/studied.md",
    # topic saturation counts come only from workers/saturation.ts; the crowded-topic gate with them (owner, 2026-11-28)
    "improvement/research/saturation.json", "generator/saturation.py", "generator/tests/test_saturation.py",
    # the Reel judge's rules (owner, 2026-12-25): the measuring stick; its numbers are metrics/*, written by Ingest
    "generator/reeljudge.py", "generator/tests/test_reeljudge.py",
    "generator/settings.py", "generator/variety.py", "generator/prompts/routine.md", "generator/tests/test_variety.py",
    "apps/dashboard/prisma/*", "apps/dashboard/src/lib/auth.ts", "apps/dashboard/src/middleware.ts",
    "apps/dashboard/src/app/api/login/*", "apps/dashboard/src/lib/prisma.ts", "apps/dashboard/src/lib/live-stats.ts",
    "assets/*", "reference/*",
    # Facebook posts (owner, 2026-12-18): the day files are what goes out, and these are their only review. Made by the
    # daily run straight on main (like the video runs), never by an agent branch
    "channels/*/social/*", "generator/social.py", "generator/tests/test_social.py", "generator/prompts/social_run.md",
    "generator/prompts/social_reviewer.md", "remotion/src/social/*", "remotion/scripts/social.ts",
]
# owner-only even where UNLOCK opens a folder: uploads, YouTube sign-in, settings defaults, and the
# data audit with its tests (the measuring stick never changes with the code it measures)
LOCKED = [
    "workers/publish.ts", "workers/auth.ts", "workers/reset-data.ts", "workers/data-audit.ts", "workers/lib/data-audit.ts",
    "workers/tests/data-audit.test.ts", "workers/lib/uploads.ts", "workers/lib/publishing.ts", "workers/lib/youtube.ts",
    "workers/lib/settings.ts", "workers/prisma/*", "workers/scripts/*", "workers/package.json", "workers/package-lock.json",
    # deleting a channel (owner, 2026-11-23): only the dashboard's button and delete-channel.yml, never an agent
    "workers/delete-channel.ts", "workers/lib/delete-channel.ts", "workers/tests/delete-channel.test.ts",
    # the database egress meter, its limits and the brake (owner, 2026-12-22: no day over 80 MB)
    "workers/lib/db.ts", "workers/lib/egress.ts", "workers/tests/egress-meter.test.ts", "apps/dashboard/src/lib/egress.ts",
    # the layout gate measures the rendered text with this probe: it never changes with the scenes it measures
    "remotion/src/fx/probe.tsx",
    # the variant system (2026-11-04): its options, rules and verdicts change only by the owner or its own
    # judging in the ingest workflow; an agent proposes a new option in a notification instead
    "config/arms.json", "improvement/arms.py", "improvement/arms-state.json", "improvement/arms-log.json",
]
FORBID += LOCKED


def _channel_patterns(patterns: list[str]) -> list[str]:
    """Each per-channel pattern also as it reads inside any channel folder (channels/<slug>/, the
    multi-channel layout in config/channel-layout.json), so a rule covers every channel's copy."""
    sys.path.insert(0, str(ROOT))
    from generator.channels import _mapped   # noqa: E402  (the same map the pipeline uses)
    out = list(patterns)
    for pat in patterns:
        head, star, _ = pat.partition("*")
        mapped = _mapped(head) if head else None
        if mapped is None and head.endswith("/"):
            mapped = _mapped(head.rstrip("/"))
            mapped = mapped + "/" if mapped is not None else None
        if mapped is not None:
            out.append(f"channels/*/{mapped}{pat[len(head):]}")
    return out


ALLOW = {agent: _channel_patterns(pats) for agent, pats in ALLOW.items()}
FORBID = _channel_patterns(FORBID)
UNLOCK = {agent: _channel_patterns(pats) for agent, pats in UNLOCK.items()}
LOCKED = _channel_patterns(LOCKED)
TEST_FILE = re.compile(r"(^|/)(tests?|e2e)/|(^|/)test_[^/]*\.py$|\.(test|spec)\.ts$")
# the upload schedule is the owner's: no agent diff may add or remove a line that sets it
UPLOAD_SETTING = re.compile(r"\b(uploadTimes|trendUploadTimes|uploadsPaused|backlogCap)\b")
MEDIA_EXT = (".mp3", ".wav", ".ogg", ".m4a", ".flac", ".aac", ".mp4", ".mov", ".webm")
MODEL_EXT = (".onnx", ".bin", ".pt", ".pth", ".safetensors", ".ckpt", ".gguf")   # voice/AI model weights
# raised 2026-10-19 (owner): agents ship several small changes a night instead of one
MAX_LINES = {"research": 4000, "improver": 10000, "dashboard": 1500, "auditor": 1200, "scout": 4000, "studio": 4000, "monthly": 4000, "reviewer": 600}   # code lines changed (reports excluded)
MAX_MERGES_PER_DAY = 2
SECRET = re.compile(r"(ghp_[A-Za-z0-9]{20,}|github_pat_|sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|postgres(ql)?://\S+:\S+@|BEGIN (RSA|OPENSSH) PRIVATE KEY)")
NETWORK = re.compile(r"^\+\s*(import|from)\s+(requests|urllib|http\.client|socket|aiohttp|httpx)\b")
DOWNLOAD = re.compile(r"^\+.*(urlopen|requests\.get|curl |wget )")


def git(*args: str) -> str:
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, check=True).stdout


def match(path: str, patterns: list[str]) -> bool:
    return any(fnmatch.fnmatch(path, p) for p in patterns)


def show(head: str, path: str) -> str | None:
    try:
        return git("show", f"{head}:{path}")
    except subprocess.CalledProcessError:
        return None


def invariants(head: str) -> list[str]:
    """The hard rules from CLAUDE.md that code can check, on the proposed tree."""
    out = []
    rules = show(head, "remotion/src/design/rules.ts") or ""
    if 'DISCLAIMER = "Illustrative only. Not financial advice."' not in rules:
        out.append("remotion/src/design/rules.ts must keep DISCLAIMER = \"Illustrative only. Not financial advice.\"")
    frame = show(head, "remotion/src/design/frame.ts") or ""
    short = re.search(r"SHORT: Frame = \{.*?minText: (\d+).*?bottomSafe: (\d+)", frame)
    if not short or int(short.group(1)) < 44:
        out.append("the Shorts frame's minText must stay at least 44 px")
    if not short or int(short.group(2)) < 120:
        out.append("the Shorts frame's bottomSafe must stay at least 120 px")
    timeline = show(head, "renderer/timeline/build.py") or ""
    if 'DISCLAIMER = "Illustrative only. Not financial advice."' not in timeline or "must be the end card" not in timeline:
        out.append("renderer/timeline/build.py must keep the disclaimer and require long videos to end on the end card")
    # the disclaimer is not drawn in the video since 2026-11-20 (owner: "remove disclaimer from video, keep in
    # description"); the invariant that stays is the description check below
    run_py = show(head, "generator/run.py") or ""
    if 'description must include the disclaimer' not in run_py:
        out.append("generator/run.py check-plan must still require the disclaimer in every description")
    gates = show(head, "renderer/gates.py") or ""
    for name, floor in (("LIVELY_MEDIAN", 1.2), ("STILL", 0.5)):
        m = re.search(rf"^{name} = ([\d.]+)", gates, re.M)
        if not m or float(m.group(1)) < floor:
            out.append(f"renderer/gates.py: {name} must stay at least {floor}")
    for name, ceiling in (("LIVELY_STILL_SHARE", 0.15), ("LIVELY_STILL_SEC", 4.0)):
        m = re.search(rf"^{name} = ([\d.]+)", gates, re.M)
        if not m or float(m.group(1)) > ceiling:
            out.append(f"renderer/gates.py: {name} must stay at most {ceiling}")
    run = show(head, "generator/run.py") or ""
    if 'CHECKERS = ("number_check", "fact_review", "qa_review")' not in run or "has not passed" not in run:
        out.append("generator/run.py must keep shipping blocked until number check, fact review and QA review pass")
    numbers = show(head, "generator/numbers.py") or ""
    if "def number_check(" not in numbers:
        out.append("generator/numbers.py must keep number_check()")
    # a long video never needs one of our Shorts (owner, 2026-11-22): the from_short views gate (1K+, then 100+)
    # stopped every new channel's Studio runs; no agent may bring back a gate on a Short's views or on from_short
    topics_py = show(head, "generator/topics.py") or ""
    block = re.search(r"^def blocked_reason\(.*?(?=^def |\Z)", topics_py, re.M | re.S)
    code = block.group(0).split('"""')[-1] if block else ""     # the function's code, after its docstring
    if (not block or "from_short" in code or "views" in code or "metrics" in code
            or re.search(r"^(def winning_short|WIN_MIN_VIEWS)", topics_py, re.M)):
        out.append("generator/topics.py: a long topic must never be blocked by from_short or a Short's views "
                   "(owner, 2026-11-22: that gate stopped every new channel's long videos)")
    # a weekly loop's `running` is the test's id or null: on 21 Nov the improver wrote the whole entry there and the
    # dashboard's All channels page failed to load (owner, 2026-11-22)
    for bl_file in ["improvement/cycle/backlog.json", *sorted(f for f in git("ls-tree", "-r", "--name-only", head, "--", "channels").splitlines()
                                                            if re.fullmatch(r"channels/[^/]+/cycle/backlog\.json", f))]:
        try:
            running = json.loads(show(head, bl_file) or "{}").get("running")
        except ValueError:
            out.append(f"{bl_file} is not valid JSON")
            continue
        if running is not None and not isinstance(running, str):
            out.append(f"{bl_file}: `running` must be the test's id (a string) or null, not a {type(running).__name__}; "
                       "the entry itself belongs in `history`")
    # the weekly loop (owner, 2026-11-12): one Shorts challenger at a time, so a verdict is never two changes blurred
    # per channel: each channel's own experiments file once it has a folder (multi-channel layout)
    listed = git("ls-tree", "-r", "--name-only", head, "--", "channels").splitlines()
    for exp_file in ["config/experiments.json", *sorted(f for f in listed if re.fullmatch(r"channels/[^/]+/experiments\.json", f))]:
        try:
            exps = json.loads(show(head, exp_file) or "{}").get("experiments", [])
        except ValueError:
            exps = []
        running = [e.get("id") for e in exps if e.get("status", "running") == "running" and e.get("format", "short") == "short"]
        if len(running) > 1:
            out.append(f"{exp_file} runs {len(running)} Shorts experiments ({', '.join(map(str, running))}); "
                       f"the weekly loop allows one challenger at a time")
        strict = re.fullmatch(r"channels/([^/]+)/experiments\.json", exp_file)
        if running and strict and _strict(head, strict.group(1)):
            out.append(f"{exp_file} runs a Shorts experiment ({', '.join(map(str, running))}) on a strict channel: "
                       f"experiments are off there (owner, 2026-12-18; research/formats.json `strict`)")
    for slug in sorted({m.group(1) for f in listed if (m := re.fullmatch(r"channels/([^/]+)/cycle/backlog\.json", f))}):
        if _strict(head, slug):
            try:
                running = json.loads(show(head, f"channels/{slug}/cycle/backlog.json") or "{}").get("running")
            except ValueError:
                running = None
            if running:
                out.append(f"channels/{slug}/cycle/backlog.json runs {running!r} on a strict channel: the weekly loop "
                           f"is off there (owner, 2026-12-18)")
    out += war_cap_problems(head, listed)
    out += long_stop_code_problems(head)
    return out


# the long stop rule (owner, 2026-12-08): its floors in code never loosen (generator/formats.py LONG_STOP)
LONG_STOP_FLOORS = {"minImpressions": (1000, "min"), "minCtr": (0.03, "min"), "minViews7d": (2000, "min"),
                    "days": (7, "max"), "first": (4, "max")}


STRICT_KEYS = ("mix", "lanes", "fame", "rules", "retired")


def _strict(head: str, slug: str) -> bool:
    """Whether a channel's formats.json is strict (owner, 2026-12-18): experiments off, the mix locked."""
    try:
        data = json.loads(show(head, f"channels/{slug}/research/formats.json") or "{}")
    except ValueError:
        return False
    return isinstance(data, dict) and bool(data.get("strict"))


def long_stop_code_problems(head: str) -> list[str]:
    code = show(head, "generator/formats.py")
    if code is None:
        return []
    m = re.search(r"^LONG_STOP = \{([^}]*)\}", code, re.M)
    if m is None:
        return ["generator/formats.py must keep LONG_STOP (the long stop rule's floors, owner 2026-12-08)"]
    out = []
    for key, (bound, kind) in LONG_STOP_FLOORS.items():
        v = re.search(rf"[\"']{key}[\"']\s*:\s*([\d.]+)", m.group(1))
        if v is None or (float(v.group(1)) < bound if kind == "min" else float(v.group(1)) > bound):
            out.append(f"generator/formats.py: LONG_STOP {key} must stay {'at least' if kind == 'min' else 'at most'} {bound:g}")
    return out


# the owner's stop rules in a channel's formats file (owner, 2026-12-08): `earlyStop`, `longStop` and a format's
# `earlyStopOverride` (and since 2026-12-18 `mixSince` and `strict`) are his to set; an agent's branch may not change them (the improver may still edit the file)
STOP_KEYS = ("earlyStop", "longStop", "mixSince", "strict")   # strict: owner, 2026-12-18


def stop_rule_changes(base: str, head: str, files: list[tuple[str, str]]) -> list[str]:
    out = []
    for _, path in files:
        if not re.fullmatch(r"(improvement|channels/[^/]+)/research/formats\.json", path):
            continue

        def rules(rev: str) -> tuple[dict, dict]:
            try:
                data = json.loads(show(rev, path) or "{}")
            except ValueError:
                return {}, {}
            if not isinstance(data, dict):
                return {}, {}
            return ({k: data.get(k) for k in STOP_KEYS},
                    {f.get("id"): f.get("earlyStopOverride") for f in data.get("formats", []) if isinstance(f, dict)})
        (top_b, ov_b), (top_h, ov_h) = rules(base), rules(head)
        # a strict channel (owner, 2026-12-18, Kaise Chalta Hai: "push video that is working, I don't want to keep
        # experimenting"): its formats' shares and subject locks are the owner's, and no format is added
        if top_b.get("strict") or top_h.get("strict"):
            def locks(rev: str) -> dict:
                try:
                    data = json.loads(show(rev, path) or "{}")
                except ValueError:
                    return {}
                return {f.get("id"): {k: f.get(k) for k in STRICT_KEYS}
                        for f in (data.get("formats", []) if isinstance(data, dict) else []) if isinstance(f, dict)}
            lb, lh = locks(base), locks(head)
            for fid in lh.keys() - lb.keys():
                out.append(f"{path}: adds format {fid!r}; this channel is strict (owner, 2026-12-18), no new formats")
            for fid, v in lh.items():
                if fid in lb and v != lb[fid]:
                    out.append(f"{path}: changes {fid!r}'s mix, lanes, fame or rules; this channel is strict (owner only)")
        for k in STOP_KEYS:
            if top_b.get(k) != top_h.get(k):
                out.append(f"{path}: `{k}` is the owner's stop rule; an agent may not change it")
        for fid, v in ov_h.items():
            if v != ov_b.get(fid) and v:
                out.append(f"{path}: `earlyStopOverride` on {fid!r} is the owner's call; an agent may not set it")
    return out


WAR_CAP = 3   # war-told Shorts in every 14 at most (owner, 2026-12-08: the biggest tails, the lowest median)


def war_cap_problems(head: str, listed: list[str]) -> list[str]:
    """No change raises the war group above WAR_CAP in 14: neither the code's cap (generator/formats.py GROUP_CAPS) nor
    a channel's live war formats' summed `mix` (research/formats.json)."""
    out = []
    code = show(head, "generator/formats.py")
    if code is not None:
        m = re.search(r"^GROUP_CAPS = \{[^}]*[\"']war[\"']\s*:\s*([\d.]+)", code, re.M)
        if m is None or float(m.group(1)) > WAR_CAP:
            out.append(f"generator/formats.py: GROUP_CAPS must keep the war group at most {WAR_CAP} in 14")
    for f in ["improvement/research/formats.json", *sorted(x for x in listed if re.fullmatch(r"channels/[^/]+/research/formats\.json", x))]:
        text = show(head, f)
        if text is None:
            continue
        try:
            entries = json.loads(text).get("formats", [])
        except (ValueError, AttributeError):
            out.append(f"{f} is not valid JSON")
            continue
        war = sum(float(e.get("mix") or 0) for e in entries if isinstance(e, dict) and e.get("group") == "war"
                  and not e.get("retired") and isinstance(e.get("mix") or 0, (int, float)))
        if war > WAR_CAP:
            out.append(f"{f}: the war formats' mix adds up to {war:g} in 14; at most {WAR_CAP}")
    return out


def _branch_channel(branch: str) -> str:
    """The channel a per-channel agent's branch names (agent/<name>/<date>/<slug>); "" for a branch without one
    (the guard rejects such a branch: it never stands for the default channel)."""
    parts = (branch or "").split("/")
    return parts[3] if len(parts) > 3 and parts[3] else ""


def channel_folders(rev: str) -> set[str]:
    """The channel folders (channels/<slug>/) that exist at `rev`."""
    try:
        out = git("ls-tree", "-d", "--name-only", f"{rev}:channels")
    except subprocess.CalledProcessError:
        return set()
    return {line.strip() for line in out.splitlines() if line.strip()}


def merges_today(agent: str, now: datetime, channel: str | None = None) -> int:
    """Today's merges for this agent; a per-channel agent's are counted per channel (owner, 2026-11-20: the
    research agent runs for four channels, and a shared count blocked the third channel's research)."""
    path = ROOT / "improvement" / "merge-log.json"
    if not path.is_file():
        return 0
    day = (now + timedelta(hours=5, minutes=30)).date().isoformat()   # IST day
    log = json.loads(path.read_text(encoding="utf-8"))
    mine = [e for e in log.get("merges", []) if e.get("agent") == agent and e.get("result") == "merged" and e.get("dayIst") == day]
    if agent in PER_CHANNEL_AGENTS:
        mine = [e for e in mine if _branch_channel(e.get("branch", "")) == (channel or "")]
    return len(mine)


# agents that work for one channel at a time (the routine names it; branch agent/<name>/<date>/<slug>):
# they may change only their own channel's folder. The shared agents (auditor, improver, dashboard,
# monthly) work across channels.
# A per-channel agent's branch must name its channel, and that channel must have a folder on the base: an old
# routine of a deleted channel (its prompt names none) never lands in another channel, nor recreates its own.
PER_CHANNEL_AGENTS = {"research", "reviewer", "scout", "studio"}
# agents' data (reports, feeds, metrics) is not code: it doesn't count toward the line limit or need tests
DATA_PREFIXES = ("improvement/", "channels/")


def changes_added(base: str, head: str, files: list[tuple[str, str]]) -> list[str]:
    """One default change at a time per channel: at most one new entry in a channel's changes.json a merge."""
    out = []
    for _, path in files:
        if not re.fullmatch(r"channels/[^/]+/changes\.json", path):
            continue
        def count(rev: str) -> int:
            try:
                return len(json.loads(show(rev, path) or "{}").get("changes", []))
            except ValueError:
                return 0
        added = count(head) - count(base)
        if added > 1:
            out.append(f"{path}: {added} default changes in one merge; one change at a time per channel")
    return out


def calibration_rewrites(base: str, head: str, files: list[tuple[str, str]]) -> list[str]:
    """The owner's animation ratings are append-only (owner, 2026-12-16): an agent may add a row to a channel's
    prompts/animation-calibration.json, each tied to an owner note in metrics/feedback.json, but never edit or drop a
    row, which would shrink the animator's correction (generator/animation.py `offset`)."""
    out = []
    for status, path in files:
        m = re.fullmatch(r"channels/([^/]+)/prompts/animation-calibration\.json", path)
        if not m:
            continue
        def rows(rev: str) -> list:
            try:
                return json.loads(show(rev, path) or "{}").get("ratings", [])
            except ValueError:
                return []
        old, new = rows(base), rows(head)
        if status == "D" or new[:len(old)] != old:
            out.append(f"{path}: the owner's ratings are append-only; an earlier row was changed or removed")
            continue
        try:
            notes = {n.get("id") for n in json.loads(show(head, f"channels/{m.group(1)}/metrics/feedback.json") or "{}").get("notes", [])}
        except ValueError:
            notes = set()
        for r in new[len(old):]:
            if not isinstance(r, dict) or r.get("feedback") not in notes:
                out.append(f"{path}: a new rating must name an owner note (feedback id) in metrics/feedback.json")
    return out


def check(agent: str, base: str, head: str, now: datetime | None = None, channel: str | None = None) -> dict:
    now = now or datetime.now(timezone.utc)
    reasons: list[str] = []
    if agent not in ALLOW:
        return {"ok": False, "reasons": [f"unknown agent {agent!r}"], "files": [], "needsTests": False}
    files = []
    for line in git("diff", "--name-status", "--no-renames", f"{base}...{head}").splitlines():
        status, path = line.split("\t", 1)
        files.append((status, path))
    if not files:
        return {"ok": False, "reasons": ["the branch changes nothing"], "files": [], "needsTests": False}
    folders = channel_folders(base)
    if agent in PER_CHANNEL_AGENTS:
        if not channel:
            reasons.append(f"the branch names no channel; a {agent} branch is agent/{agent}/<date>/<slug> "
                           f"(a routine whose prompt names no channel belongs to a deleted channel and should disable itself)")
        elif channel not in folders:
            reasons.append(f"channels/{channel}/ does not exist on {base}: the {agent} agent works only for a live channel")
    for status, path in files:
        unlocked = match(path, UNLOCK.get(agent, [])) and not match(path, LOCKED)
        if match(path, FORBID) and not unlocked:
            reasons.append(f"{path}: protected file; no agent may change it")
        elif not match(path, ALLOW[agent]):
            reasons.append(f"{path}: outside what the {agent} agent may change")
        if agent in PER_CHANNEL_AGENTS and channel and path.startswith("channels/") and not path.startswith(f"channels/{channel}/"):
            reasons.append(f"{path}: another channel's folder; the {agent} agent works for channels/{channel}/ only")
        m = re.match(r"channels/([^/]+)/", path)
        if m and m.group(1) not in folders and status != "D":
            reasons.append(f"{path}: channels/{m.group(1)}/ does not exist on {base} (a deleted channel is never recreated by an agent)")
        if status == "D" and TEST_FILE.search(path):
            reasons.append(f"{path}: deleting a test file is not allowed (rewrite or move tests instead)")
        if path.lower().endswith(MEDIA_EXT) and status != "D":
            reasons.append(f"{path}: audio/video files are not allowed (all audio is synthesized in code)")
        if path.lower().endswith(MODEL_EXT) and status != "D":
            reasons.append(f"{path}: model weights are never committed (scripts/setup-voice.sh and scripts/setup-parler.sh install them)")
    code_lines = 0
    for line in git("diff", "--numstat", "--no-renames", f"{base}...{head}").splitlines():
        added, removed, path = line.split("\t", 2)
        if not path.startswith(DATA_PREFIXES) and added != "-":
            code_lines += int(added) + int(removed)
    if code_lines > MAX_LINES[agent]:
        reasons.append(f"{code_lines} changed lines of code; the {agent} agent may change at most {MAX_LINES[agent]} per merge")
    diff = git("diff", "--unified=0", "--no-renames", f"{base}...{head}")
    current = ""
    for line in diff.splitlines():
        if line.startswith("+++ b/"):
            current = line[6:]
        elif line[:1] in "+-" and not line.startswith(("+++", "---")) and UPLOAD_SETTING.search(line):
            reasons.append(f"{current}: changes the upload schedule settings (owner only)")
        if line.startswith("+") and not line.startswith("+++"):
            if SECRET.search(line):
                reasons.append(f"{current}: looks like a secret or credential")
            if current.startswith("renderer/") and (NETWORK.search(line) or DOWNLOAD.search(line)):
                reasons.append(f"{current}: the renderer may not use the network or download anything")
    reasons += invariants(head)
    reasons += changes_added(base, head, files)
    reasons += calibration_rewrites(base, head, files)
    reasons += stop_rule_changes(base, head, files)
    if merges_today(agent, now, channel) >= MAX_MERGES_PER_DAY:
        where = f" for channels/{channel}/" if agent in PER_CHANNEL_AGENTS and channel else ""
        reasons.append(f"the {agent} agent already merged {MAX_MERGES_PER_DAY} changes today{where}")
    needs_tests = any(not p.startswith(DATA_PREFIXES) for _, p in files)
    return {"ok": not reasons, "reasons": sorted(set(reasons)), "files": [p for _, p in files], "codeLines": code_lines,
            "needsTests": needs_tests, "areas": areas([p for _, p in files])}


def areas(paths: list[str]) -> list[str]:
    """Which test suites a change needs: python (generator, renderer, evaluator), workers, dashboard, remotion."""
    out = set()
    for p in paths:
        if p.startswith("workers/"):
            out.add("workers")
        elif p.startswith("remotion/"):
            out.add("remotion")
        elif p.startswith("apps/dashboard/"):
            out.add("dashboard")
        elif p.startswith(("generator/", "renderer/", "examples/", "scripts/")) or (p.startswith("improvement/") and p.endswith(".py")):
            out.add("python")
    return sorted(out)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--agent", required=True)
    ap.add_argument("--base", default="origin/main")
    ap.add_argument("--head", default="HEAD")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--channel", default=None, help="the channel a per-channel agent's branch names (agent/<name>/<date>/<slug>)")
    a = ap.parse_args()
    r = check(a.agent, a.base, a.head, channel=a.channel)
    if a.json:
        print(json.dumps(r))
    else:
        print("ALLOWED" if r["ok"] else "BLOCKED")
        for x in r["reasons"]:
            print(f"  - {x}")
    return 0 if r["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
