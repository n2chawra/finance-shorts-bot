"""Formats with proven demand: what people already watch in the millions (owner reset, 2026-10-21).

`improvement/research/formats.json` lists them per format (written by research, seeded by hand):
each has an `id` (a plan's `story`), a hook pattern, a beat outline and reference videos with their
views. Every plan tells one of its format's stories and names the video that shows the demand:

    plan["story"]  = "rich_vs_poor"
    plan["demand"] = {"title": "rich vs poor parents buying you a car", "views": 8800000, "url": "https://..."}

News stopped deciding what we make: before the reset the feed was news first, and 17 videos got
1-60 views each while viewers watched 20-35% of every Short.
"""
import json
import math
import re
from pathlib import Path

from .settings import ROOT
from .channels import cpath, rel
from .history import ist_day

FILE = Path("improvement") / "research" / "formats.json"
MIN_VIEWS = 100_000      # a reference video below this doesn't show demand


def load(root: Path = ROOT, fmt: str = "short", plannable: bool = True) -> list[dict]:
    """The format's live entries; `plannable` leaves out one with no reference video at MIN_VIEWS,
    since check_plan would reject any plan in it (it comes back once research adds one)."""
    path = cpath(root, FILE)
    if not path.is_file():
        return []
    return [f for f in json.loads(path.read_text(encoding="utf-8")).get("formats", [])
            if isinstance(f, dict) and f.get("id") and f.get("format") == fmt and not f.get("retired")
            and (not plannable or best_views(f) >= MIN_VIEWS)]


def _all(root: Path = ROOT) -> list[dict]:
    """Every entry in the file, retired ones too (a video made in a format keeps its length after it retires)."""
    path = cpath(root, FILE)
    try:
        data = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}
    except ValueError:
        return []
    return [f for f in data.get("formats", []) if isinstance(f, dict) and f.get("id")]


def length_of(story: str | None, root: Path = ROOT, fmt: str = "short") -> tuple[int, int] | None:
    """A Short format's own length (`"length": [min, max]` s, owner 2026-12-08: a shape-play Short is 15-30 s, a
    what-if 45-65 s), or None: the channel's lengthMinSec/lengthMaxSec then apply. Long videos never use it."""
    if fmt != "short" or not story:
        return None
    f = next((f for f in _all(root) if f["id"] == story and f.get("format") == "short"), None)
    rng = (f or {}).get("length")
    if (isinstance(rng, list) and len(rng) == 2 and all(isinstance(x, (int, float)) and not isinstance(x, bool) for x in rng)
            and 0 < rng[0] <= rng[1]):
        return int(rng[0]), int(math.ceil(rng[1]))
    return None


def best_views(f: dict) -> int:
    return max([e.get("views", 0) for e in f.get("examples") or [] if isinstance(e, dict) and isinstance(e.get("views"), int)] or [0])


def ids(root: Path = ROOT, fmt: str = "short") -> list[str]:
    return [f["id"] for f in load(root, fmt)]


CORE_MIN = (2, 3)        # at least 2 of every 3 Shorts are big-money stories (owner, 2026-10-30)


def tiers(root: Path = ROOT, fmt: str = "short") -> dict[str, str]:
    """`core` (big money: what got every 1K+ Short and every subscriber) or `low` (personal budgeting)."""
    return {f["id"]: f["tier"] for f in load(root, fmt, plannable=False) if f.get("tier")}


def core_ids(root: Path = ROOT, fmt: str = "short") -> list[str]:
    return [i for i, t in tiers(root, fmt).items() if t == "core"]


def core_needed(entries: list[dict], root: Path = ROOT, fmt: str = "short") -> bool:
    """Must the next Short be a core format? (the last ones already used the window's other slots)"""
    if fmt != "short" or has_mix(root, fmt):   # a channel with a mix uses its quotas instead (mix_due)
        return False
    core = set(core_ids(root, fmt))
    if not core:
        return False
    need, window = CORE_MIN
    last = [e.get("story") for e in entries[-(window - 1):]]
    return sum(1 for s in last if s not in core) >= window - need


# The mix rule (owner, 2026-12-08, geography): a channel whose formats carry `mix` (target Shorts per MIX_WINDOW)
# fills each format to its share instead of the 2-of-3 core rule. A format is over quota once it was told
# max(1, ceil(mix)) times in the last MIX_WINDOW Shorts; a group (`group`: war, trial) has its own cap over the same
# window. A mix-0 format only comes in through its group (the trial group's one in 14).
MIX_WINDOW = 14
GROUP_CAPS = {"war": 3, "trial": 1}


def has_mix(root: Path = ROOT, fmt: str = "short") -> bool:
    """Whether the channel's live formats carry `mix` (only then the mix rule replaces the 2-of-3 core rule)."""
    return fmt == "short" and any("mix" in f for f in load(root, fmt, plannable=False))


def _mix(f: dict) -> float:
    m = f.get("mix")
    return float(m) if isinstance(m, (int, float)) and not isinstance(m, bool) and m > 0 else 0.0


def _settings(root: Path = ROOT) -> dict:
    """The file's top-level mix settings: `mixSince` (a date: only Shorts made from it count toward the mix) and
    `earlyStop` ({first, minViews48h}: a format whose first Shorts since `mixSince` all stay under the floor pauses)."""
    path = cpath(root, FILE)
    try:
        data = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}
    except ValueError:
        return {}
    return {k: data[k] for k in ("mixSince", "earlyStop", "longRotation", "longStop") if k in data}


def _since(e: dict, since: str | None) -> bool:
    """Whether a history entry was made on or after `since`, an IST date like every date the owner writes (a Short made
    at 05:19 IST on 9 Dec has a UTC `created_at` of 8 Dec 23:49 and its id says 20261209)."""
    if not since:
        return True
    made = str(e.get("created_at") or "")
    try:
        day = ist_day(made)
    except ValueError:
        day = made[:10]
    return day >= since


def _window(entries: list[dict], since: str | None = None) -> list[dict]:
    """The last MIX_WINDOW Shorts (promo Shorts, which tell their long video's story, left out), made on or after
    `since` when the channel sets `mixSince` (owner, 2026-12-08: Shorts from before the category plan don't block the
    proven formats)."""
    return [e for e in entries if e.get("format", "short") == "short" and not e.get("promo_of")
            and _since(e, since)][-MIX_WINDOW:]


EARLY_STOP = {"first": 3, "minViews48h": 700}


def early_stops(entries: list[dict], root: Path = ROOT) -> dict[str, str]:
    """Formats paused by the early-stop rule (owner, 2026-12-08: "I don't want my views to go down"): when a format's
    first `first` Shorts made since `mixSince` all have their 48-hour views in and every one is under `minViews48h`,
    it pauses without waiting for the category verdict. A format with `"earlyStopOverride": true` (the owner's call)
    is never paused. Reads metrics/videos.json (views48h, written by ingest) and the history's stories."""
    cfg = _settings(root)
    rule = {**EARLY_STOP, **(cfg.get("earlyStop") or {})}
    since = cfg.get("mixSince")
    if "earlyStop" not in cfg and not since:
        return {}
    from .variety import story_of
    try:
        stats = json.loads(cpath(root, "metrics/videos.json").read_text(encoding="utf-8")).get("videos", [])
    except (OSError, ValueError):
        return {}
    views = {v.get("id"): v.get("views48h") for v in stats if isinstance(v, dict)}
    from . import results   # a Short that did well as a Reel is not a reason to pause its format (generator/results.py)
    if (rb := results.channel_base(root, stats))["two"]:
        views = {v.get("id"): results.equivalent_views(v, rb) for v in stats if isinstance(v, dict)}
    override = {f["id"] for f in _all(root) if f.get("earlyStopOverride")}
    by: dict[str, list] = {}
    for e in entries:
        if e.get("format", "short") == "short" and not e.get("promo_of") and _since(e, since):
            by.setdefault(story_of(e) or "", []).append(e)
    out = {}
    n, floor = int(rule["first"]), float(rule["minViews48h"])
    for story, es in by.items():
        first = sorted(es, key=lambda e: str(e.get("created_at") or ""))[:n]
        got = [views.get(e.get("id")) for e in first]
        if story and story not in override and len(first) == n and all(isinstance(v, (int, float)) for v in got) \
                and all(v < floor for v in got):
            out[story] = (f"early stop: its first {n} Shorts since {since} all stayed under {floor:,.0f} views at 48 h "
                          f"({', '.join(f'{int(v):,}' for v in got)}); paused until the owner sets earlyStopOverride")
    return out


def due(entries: list[dict], root: Path = ROOT, fmt: str = "short",
        open_stories: set[str] | None = None) -> list[dict]:
    """Each plannable format with its share of the last MIX_WINDOW Shorts, most behind first, blocked ones last:
    [{id, name, mix, count, deficit, blocked, why}]. Empty for a channel without `mix`. With `open_stories` (the
    stories of the feed's usable topics), an unblocked format with none is marked `no_topic` and sorted after the
    unblocked ones that have a topic (2026-12-21: How Tech's machine_works came back with an empty feed)."""
    if not has_mix(root, fmt):
        return []
    from .variety import story_of
    told = [story_of(e) for e in _window(entries, _settings(root).get("mixSince"))]
    from . import reeljudge
    judged = reeljudge.on(root)      # the Reel judge orders the topics there: a format's quota no longer holds one back
    stopped = early_stops(entries, root)
    every = load(root, fmt, plannable=False)
    group_of = {f["id"]: f.get("group") for f in every}
    in_group: dict[str, int] = {}
    for s in told:
        if (g := group_of.get(s)) in GROUP_CAPS:
            in_group[g] = in_group.get(g, 0) + 1
    out = []
    for f in load(root, fmt):
        mix, count, group = _mix(f), told.count(f["id"]), f.get("group")
        why = []
        if not judged and mix > 0 and count >= (quota := max(1, math.ceil(mix))):
            why.append(f"told {count} of the last {MIX_WINDOW} Shorts (quota {quota})")
        if f["id"] in stopped:
            why.append(stopped[f["id"]])
        if mix <= 0 and group != "trial":
            why.append("no mix share (mix 0)")
        if group in GROUP_CAPS and in_group.get(group, 0) >= GROUP_CAPS[group]:
            why.append(f"the {group} group already has {in_group[group]} of the last {MIX_WINDOW} (cap {GROUP_CAPS[group]})")
        row = {"id": f["id"], "name": f.get("name"), "mix": f.get("mix", 0), "count": count,
               "deficit": round(mix - count, 2), "blocked": bool(why), "why": "; ".join(why)}
        if open_stories is not None and not why and f["id"] not in open_stories:
            row["no_topic"] = True
            row["why"] = ("no topic can be told in it now (none in the feed, its category is in the last videos, or it was "
                          "told last); tell the next format meanwhile")
        row["_quota_only"] = mix > 0 and len(why) == 1 and why[0].startswith("told ")
        out.append(row)
    # never a gap (2026-12-21): when no unblocked format has a usable topic, a format with a mix share that is only
    # over its quota (not mix 0, early stop or a group cap) and has a topic may fill the slot
    if open_stories is not None and not any(not r["blocked"] and not r.get("no_topic") for r in out):
        for r in out:
            if r["_quota_only"] and r["id"] in open_stories:
                r["blocked"] = False
                r["why"] += "; over quota, but the formats due have no usable topic, so it may fill the slot"
    for r in out:
        r.pop("_quota_only")
    return sorted(out, key=lambda r: (r["blocked"], bool(r.get("no_topic")), -r["deficit"]))


def mix_due_problems(plan: dict, entries: list[dict], root: Path = ROOT, fmt: str = "short",
                     open_stories: set[str] | None = None) -> list[str]:
    """The mix rule on a plan: its format is under quota and its group under its cap. Never deadlocks: when every
    format is blocked (a file mid-edit, odd shares) the rule steps aside. Never a gap (2026-12-21, `open_stories`):
    see due(); a mix-0 format stays refused."""
    rows = due(entries, root, fmt, open_stories)
    row = next((r for r in rows if r["id"] == plan.get("story")), None)
    if row is None or not row["blocked"] or all(r["blocked"] for r in rows):
        return []
    free = [r for r in rows if not r["blocked"]]
    most = [r["id"] for r in free if not r.get("no_topic")][:3] or [r["id"] for r in free][:3]
    return [f"story {row['id']!r} is over its share of the mix: {row['why']}. Tell the most-due format instead "
            f"({', '.join(most)}; state.formats_due)"]


# ---------------- long videos (owner, 2026-12-08, geography: research/long-2026-12-08.md) ----------------
# Long formats (`"format": "long"`) never enter the Shorts mix: load()/has_mix()/due() read one format at a time.
# A channel's formats file may set `longRotation` ({formats: [...]}: one of each in turn, so 3 a week are one of
# each) and `longStop` (the stop rule below). Without them nothing here applies (the other channels' long videos).

def long_rotation(root: Path = ROOT) -> list[str]:
    """The long formats that take turns (formats.json `longRotation.formats`, live ones only), or []."""
    cfg = _settings(root).get("longRotation")
    if not isinstance(cfg, dict):
        return []
    live = {f["id"] for f in load(root, "long")}
    return [i for i in cfg.get("formats") or [] if isinstance(i, str) and i in live]


def only_long(story: str | None, root: Path = ROOT) -> bool:
    """Whether `story` is the one long format the channel makes (`longRotation` with a single live format; owner,
    2026-12-28, The Why Atlas: "keep only 1 best category"): the never-twice-in-a-row rule can't hold for it."""
    return bool(story) and long_rotation(root) == [story]


def long_due(entries: list[dict], root: Path = ROOT, open_stories: set[str] | None = None) -> list[dict]:
    """Each rotating long format, the one told longest ago first: [{id, name, last_told, due, open_topic, why}]. A format
    told in the last len(rotation) - 1 long videos is not due. `open_stories`: the stories of the long feed's open topics
    (a due format without one is flagged so Scout fills it)."""
    rot = long_rotation(root)
    if not rot:
        return []
    from .variety import story_of
    told = [story_of(e) for e in entries if e.get("format", "long") == "long"]
    recent = told[-(len(rot) - 1):] if len(rot) > 1 else []
    names = {f["id"]: f.get("name") for f in load(root, "long")}
    out = []
    for i in rot:
        last = max((n for n, s in enumerate(told) if s == i), default=-1)
        why = f"told in the last {len(rot) - 1} long videos (one of each in turn)" if i in recent else ""
        row = {"id": i, "name": names.get(i), "last_told": (len(told) - last) if last >= 0 else None,
               "due": i not in recent, "why": why}
        if open_stories is not None:
            row["open_topic"] = i in open_stories
        out.append(row)
    return sorted(out, key=lambda r: (not r["due"], -(r["last_told"] or 10_000)))


def long_rotation_problems(plan: dict, entries: list[dict], root: Path = ROOT, open_stories: set[str] | None = None) -> list[str]:
    """A long plan tells a due rotating format. Steps aside when no due format has an open feed topic (never a gap)."""
    rows = long_due(entries, root, open_stories)
    row = next((r for r in rows if r["id"] == plan.get("story")), None)
    if row is None or row["due"]:
        return []
    due = [r for r in rows if r["due"]]
    if open_stories is not None and not any(r.get("open_topic") for r in due):
        return []
    return [f"story {row['id']!r} was {row['why']}: tell {' or '.join(r['id'] for r in due)} (state.long_formats_due)"]


LONG_STOP = {"days": 7, "minImpressions": 1000, "minCtr": 0.03, "first": 4, "minViews7d": 2000, "reachGraceDays": 7}


def _json(root: Path, rel_path: str) -> dict:
    try:
        d = json.loads(cpath(root, rel_path).read_text(encoding="utf-8"))
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def _num(v) -> float | None:
    return float(v) if isinstance(v, (int, float)) and not isinstance(v, bool) else None


def long_stop(entries: list[dict], root: Path = ROOT, now=None) -> dict | None:
    """The long stop rule (owner, 2026-12-08: "if I make a video and it gets no impressions they don't want it"), or None
    when the channel's formats file has no `longStop`.

    - **Topic kill**: a long video `days` (7) or more after it went out with under `minImpressions` (1,000) impressions or
      under `minCtr` (3%) click-through kills its topic: Scout never proposes that format's same angle again
      (`killed_like`), and check-plan refuses it. Impressions and CTR are metrics/analytics.json's totals (ingest, from
      the Reporting API's reach report); a video whose reach report still hasn't arrived `reachGraceDays` after day 7
      counts as 0 impressions (ingest leaves a video with none at null). With `minFacebookPlays` in `longStop` a video
      with that many Facebook plays is never killed (owner, 2026-12-28: The Why Atlas is judged on Facebook, where its
      border histories got 3-5K plays while YouTube showed them to nobody).
    - **Pause**: once the channel's first `first` (4) long videos made since `since` all have their 7-day views
      (metrics/videos.json `views7d`) and none reached `minViews7d` (2,000), long videos pause until the owner sets
      `override: true`."""
    cfg = _settings(root).get("longStop")
    if not isinstance(cfg, dict):
        return None
    from datetime import datetime, timedelta, timezone
    from .variety import story_of
    rule = {**LONG_STOP, **{k: v for k, v in cfg.items() if k in LONG_STOP and _num(v) is not None}}
    now = now or datetime.now(timezone.utc)
    since = cfg.get("since") if isinstance(cfg.get("since"), str) else None
    stats = {v.get("id"): v for v in _json(root, "metrics/videos.json").get("videos", []) if isinstance(v, dict)}
    reach = {v.get("id"): v for v in _json(root, "metrics/analytics.json").get("videos", []) if isinstance(v, dict)}
    longs = [e for e in entries if e.get("format") == "long" and _since(e, since)]
    killed, waiting = [], []
    for e in longs:
        s, r = stats.get(e.get("id")) or {}, reach.get(e.get("id")) or {}
        pub = s.get("publishAt") or r.get("publishAt")
        if not pub:
            continue    # not out yet
        try:
            age = (now - datetime.fromisoformat(str(pub).replace("Z", "+00:00"))).total_seconds() / 86400
        except ValueError:
            continue
        if age < rule["days"]:
            continue
        if (floor := _num(cfg.get("minFacebookPlays"))) and (_num(s.get("fbPlays")) or 0) >= floor:
            continue    # Facebook's viewers wanted it
        imp, ctr = _num(r.get("impressions")), _num(r.get("ctr"))
        if imp is None and age >= rule["days"] + rule["reachGraceDays"]:
            imp = 0.0
        if imp is None:
            waiting.append(e.get("id"))
            continue
        why = []
        if imp < rule["minImpressions"]:
            why.append(f"{int(imp):,} impressions (floor {int(rule['minImpressions']):,})")
        if imp > 0 and ctr is not None and ctr < rule["minCtr"]:
            why.append(f"{ctr:.1%} click-through (floor {rule['minCtr']:.0%})")
        if why:
            t = e.get("topic") if isinstance(e.get("topic"), dict) else {}
            killed.append({"video": e.get("id"), "feed_id": t.get("feed_id"), "story": story_of(e), "title": t.get("title") or e.get("title"),
                           "why": f"at {rule['days']:g}+ days: " + " and ".join(why)})
    first = sorted(longs, key=lambda e: str(e.get("created_at") or ""))[:int(rule["first"])]
    views = [_num((stats.get(e.get("id")) or {}).get("views7d")) for e in first]
    paused = (len(first) == int(rule["first"]) and all(v is not None for v in views)
              and all(v < rule["minViews7d"] for v in views) and cfg.get("override") is not True)
    why = (f"none of the first {int(rule['first'])} long videos reached {int(rule['minViews7d']):,} views at 7 days "
           f"({', '.join(str(e.get('id')) + ' ' + format(int(v), ',') for e, v in zip(first, views))}): long videos pause until the owner sets "
           f"longStop.override in research/formats.json") if paused else None
    return {"rule": rule, "killed": killed, "waiting_for_reach": waiting, "paused": paused, "why": why,
            "first": [{"video": e.get("id"), "views7d": v} for e, v in zip(first, views)],
            "override": cfg.get("override") is True}


def _words(v) -> set[str]:
    items = v if isinstance(v, list) else [v]
    return {w for x in items if isinstance(x, str) for w in re.findall(r"[a-z0-9]+", x.lower()) if len(w) > 2}


def killed_like(topic: dict, killed: list[dict], root: Path = ROOT) -> dict | None:
    """The killed long video this topic repeats: its own feed topic, or the same format with the same angle (a title or
    angle at word-overlap 0.5+, or the same `subject`)."""
    from .variety import similarity
    from . import topics as _topics
    stories = set(topic.get("stories") or ([topic["story"]] if topic.get("story") else []))
    for k in killed:
        if k.get("feed_id") and k["feed_id"] == topic.get("id"):
            return k
        if k.get("story") not in stories:
            continue
        old = _topics.get(k["feed_id"], root, "long") if k.get("feed_id") else None
        old = old or {"title": k.get("title")}
        if similarity(topic.get("title") or "", old.get("title") or "") >= 0.5 \
                or (topic.get("angle") and old.get("angle") and similarity(topic["angle"], old["angle"]) >= 0.5) \
                or (_words(topic.get("subject")) and _words(topic.get("subject")) == _words(old.get("subject"))):
            return k
    return None


LONG_STOP_NOTICE = "long-stop-paused"


def notify_long_pause(stop: dict, root: Path = ROOT) -> bool:
    """Write the one owner notification for a paused long side (notifications/studio.json, key long-stop-paused).
    Returns True when it was added now; never twice."""
    if not stop or not stop.get("paused"):
        return False
    f = cpath(root, "improvement/notifications/studio.json")
    try:
        data = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}
    except (OSError, ValueError):
        return False    # never overwrite a file we can't read
    items = data.get("notifications") if isinstance(data.get("notifications"), list) else []
    if any(isinstance(n, dict) and n.get("key") == LONG_STOP_NOTICE for n in items):
        return False
    items.append({"key": LONG_STOP_NOTICE, "severity": "warning",
                  "title": "Long videos paused: none of the first 4 reached 2,000 views in a week",
                  "detail": stop.get("why") or "",
                  "fix": "Decide: keep long videos off (nothing to do), or set longStop.override to true in "
                         "research/formats.json to resume them (owner rule, 2026-12-08)."})
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(json.dumps({**data, "notifications": items}, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return True


# Since 2026-11-04 every Short is big money unless the variant system (improvement/arms.py) assigns the
# personal-budget topic as a test: big-money titles had a median of 773 views (8 hits in 14), personal
# budget 118 (none in 6), and the decline began the days the planner let those back in.
BUDGET_ARM = "budget"


def lane_problems(plan: dict, root: Path = ROOT, fmt: str = "short") -> list[str]:
    """A format's subject lock (owner, 2026-12-18, Kaise Chalta Hai: "push video that is working, I don't want to keep
    experimenting"): a format with `lanes` (and optionally `fame`) in formats.json takes only feed topics whose
    `facets.lane` (and `facets.fame`) is one of them, so a strict mix can't drift back to subjects that flopped."""
    f = next((f for f in _all(root) if f.get("id") == plan.get("story") and f.get("format", "short") == fmt), None)
    if not f:
        return []
    facets = (plan.get("topic") or {}).get("facets") or {}
    out = []
    for key, field in (("lane", "lanes"), ("fame", "fame")):
        want = f.get(field)
        if isinstance(want, list) and want:
            have = str(facets.get(key) or "").strip().lower()
            if have not in [str(w).lower() for w in want]:
                out.append(f"story {f['id']!r} takes only topics with facets.{key} in {want} (it is {have or 'missing'!r}; "
                           f"formats.json `{field}`): pick a feed topic in that lane")
    return out


def topic_open(topic: dict, root: Path = ROOT, fmt: str = "short") -> bool:
    """Whether a feed topic has a story the plan could tell: on a mix channel a format with a share above 0, and inside
    that format's `lanes`/`fame` (so the planner is never offered a topic check-plan refuses; owner, 2026-12-18)."""
    stories = topic.get("stories") or []
    if not stories:
        return True
    mixed = has_mix(root, fmt)
    shares = {f["id"]: _mix(f) for f in load(root, fmt, plannable=False)}
    return any((not mixed or shares.get(s, 0) > 0)
               and not lane_problems({"story": s, "topic": {"facets": topic.get("facets") or {}}}, root, fmt)
               for s in stories)


def mix_problems(plan: dict, entries: list[dict], root: Path = ROOT, fmt: str = "short",
                 open_stories: set[str] | None = None) -> list[str]:
    from improvement import arms as _arms
    from . import pack as _pack
    if fmt == "short" and has_mix(root, fmt):
        return mix_due_problems(plan, entries, root, fmt, open_stories)
    if _pack.path(root=root).is_file():
        # the fixed run, the "personal budget" tiers and the variant system were channel #1's (2026-11-11);
        # another channel's low-tier formats are just less proven, not personal budget. Keep only the
        # 2-of-3 core rule, and never let it deadlock: with one core format, the no-repeat rule (variety
        # STORY_WINDOW) can forbid it, and the next Short must then be another format (2026-11-20: Craze &
        # Crash's first run failed with "no format can pass").
        core = core_ids(root, fmt)
        last = entries[-1].get("story") if entries else None
        if core_needed(entries, root, fmt) and plan.get("story") not in core and not (len(core) == 1 and last in core):
            need, window = CORE_MIN
            return [f"at least {need} of every {window} Shorts use a core format ({', '.join(core)}): this one must be core"]
        return []
    fixed_run = fmt == "short" and bool(_arms.frozen(root))
    if fixed_run and tiers(root, fmt).get(plan.get("story") or "") == "low":
        return [f"{plan.get('story')!r} is a personal-budget format: off during the fixed run (owner, 2026-11-11). Tell a "
                f"big-money story ({', '.join(core_ids(root, fmt))}), or a trap or which-one-are-you for one Short in three"]
    # the fixed run (2026-11-11) lets a trap or a which-one-are-you back in for one Short in three (they had
    # 721 and 793 views before the variant system's "budget" drop removed them); the 2-of-3 rule below holds
    if not fixed_run and fmt == "short" and core_ids(root, fmt) and plan.get("story") not in core_ids(root, fmt):
        if ((plan.get("arms") or {}).get("topic")) != BUDGET_ARM:
            return [f"Shorts tell big-money stories ({', '.join(core_ids(root, fmt))}): billionaires, money at scale, how a "
                    f"famous business makes money, the traps. A personal-budget story only when `arms.topic` is "
                    f"\"{BUDGET_ARM}\" (a test the variant system assigns)"]
        return []
    if not fixed_run and fmt == "short" and core_ids(root, fmt) and ((plan.get("arms") or {}).get("topic")) == BUDGET_ARM:
        # the variant system counts this video's views as the budget option's (improvement/arms.py)
        return [f"arms.topic is \"{BUDGET_ARM}\": tell a personal-budget story, not {plan.get('story')!r} (a big-money "
                f"format), or the variant system credits a big-money video to the budget test"]
    if core_needed(entries, root, fmt) and plan.get("story") not in core_ids(root, fmt):
        need, window = CORE_MIN
        return [f"at least {need} of every {window} Shorts tell a big-money story ({', '.join(core_ids(root, fmt))}): the last "
                f"ones already used the other slot, so this one must be big money (billionaires, money at scale, how a famous "
                f"business makes money)"]
    return []


# a placeholder ({bonus}) is a figure too: the title shows it filled in (2026-11-05)
MONEY_IN_TITLE = re.compile(r"[$£€₹]|\d|\{[a-z0-9_]+\}|\b(billion|million|trillion|crore|lakh)", re.I)
# a capitalised word that doesn't start a sentence: a person, company or place ("Google", "Coca-Cola")
NAME_IN_TITLE = re.compile(r"(?<![.!?:]\s)(?<!^)\b[A-Z][a-zA-Z]+")


def title_problems(title: str, arms: dict | None = None) -> list[str]:
    """A Short's title carries a money figure or a famous name (2026-11-03: titles with "$…" or "billion" got
    a median of 793 views in 48 h; the rest 39). The variant system may assign a plain title (`arms.title`
    "plain") to keep testing it: the casino and EMI-trap hits had neither."""
    t = (title or "").strip()
    if not t or ((arms or {}).get("title") == "plain") or MONEY_IN_TITLE.search(t):
        return []
    names = [w for w in NAME_IN_TITLE.findall(t) if w.lower() not in COMMON_WORDS]
    first = t.split()[0]
    if names or (first[:1].isupper() and first.lower().strip(".,!?") not in COMMON_STARTS):
        return []
    return [f"title {t!r} has no money figure and no famous name: put the biggest figure or the famous person or company "
            f"in it (\"Why Google pays Apple $20B…\"), unless `arms.title` is \"plain\""]


# owner, 2026-11-10 (v-20261110-01, "The biggest pay deal ever comes with a lock"): a plain title may keep the
# famous name back for curiosity, but YouTube still has to know who the video is about, so the plan names its
# `subject` and the description's first lines and a hashtag carry it whatever the title does.
def subject_problems(plan: dict) -> list[str]:
    """A Short's plan names `subject`: the famous person or company the story is about ("Elon Musk", "MrBeast"),
    or "" when it has none. A named subject appears in the description's first two lines and in a hashtag."""
    if "subject" not in plan:
        return ["plan needs `subject`: the famous person or company the story is about (\"Elon Musk\", \"Coca-Cola\"), "
                "or \"\" when there is none; the description and a hashtag then name it so YouTube knows who it is about"]
    subject = (plan.get("subject") or "").strip()
    if not subject:
        return []
    words = [w.lower() for w in re.findall(r"[A-Za-z0-9]+", subject) if len(w) >= 3] or [subject.lower()]
    head = " ".join((plan.get("description") or "").splitlines()[:2]).lower()
    out = []
    if not any(re.search(rf"\b{re.escape(w)}", head) for w in words):
        out.append(f"the description's first two lines must name the subject {subject!r} (\"Elon Musk's record pay deal...\"): "
                   f"YouTube reads it to know who the video is about, even when the title keeps the name back")
    tags = [h.lower().lstrip("#") for h in plan.get("hashtags") or []]
    if not any(w in t for t in tags for w in words):
        out.append(f"add a hashtag for the subject {subject!r} (\"#{''.join(re.findall(r'[A-Za-z0-9]+', subject))}\")")
    return out


COMMON_WORDS = {"i", "tv", "emi", "sip", "rich", "poor", "the"}
COMMON_STARTS = {"why", "how", "what", "the", "your", "you", "this", "a", "an", "every", "same", "poor", "rich", "when", "who",
                 "payday", "guess", "never", "stop", "one", "it", "they", "we", "i", "is", "are", "do", "does", "can"}


def for_state(root: Path = ROOT, fmt: str = "short") -> list[dict]:
    """What `state` shows the planner: each format with its hook, beats, title patterns and best example."""
    out = []
    for f in load(root, fmt):
        best = max(f.get("examples") or [{}], key=lambda e: e.get("views", 0))
        out.append({k: f.get(k) for k in ("id", "name", "tier", "emotion", "hook", "beats", "titles", "markets")} | {"best_example": best}
                   # a format's own length, its share of the mix, its group and do/don't (shown only when set)
                   | {k: f[k] for k in ("length", "mix", "group", "rules", "lanes", "fame") if k in f})
    return out


def check_plan(plan: dict, root: Path = ROOT, fmt: str = "short") -> list[str]:
    """A plan tells a format with proven demand and names the video that proves it."""
    known = ids(root, fmt)
    if not known:
        return []
    out = []
    below = {f["id"]: best_views(f) for f in load(root, fmt, plannable=False) if f["id"] not in known}
    if plan.get("story") in below:
        out.append(f"story {plan['story']} has no reference video with {MIN_VIEWS:,}+ views yet (best {below[plan['story']]:,}): "
                   f"pick one of {', '.join(known)}")
    elif plan.get("story") not in known:
        out.append(f"story must be a {fmt} format with proven demand: one of {', '.join(known)} ({rel(ROOT, FILE)})")
    demand = plan.get("demand")
    if not isinstance(demand, dict) or not demand.get("title") or not isinstance(demand.get("views"), int):
        out.append("plan needs `demand`: {title, views, url} of a video in this format that people watch")
    elif demand["views"] < MIN_VIEWS:
        out.append(f"demand.views {demand['views']:,} is under {MIN_VIEWS:,}: pick a reference video that shows real demand")
    elif isinstance(demand.get("channelSubs"), int) and demand["views"] < demand["channelSubs"]:
        # owner, 2026-11-11: a giant channel's ordinary video shows its audience, not demand for the topic
        out.append(f"demand: {demand['views']:,} views on a channel with {demand['channelSubs']:,} subscribers is that channel's "
                   f"audience, not demand for the topic: pick a breakout (views 3x+ the channel's subscribers, market.json `breakout`)")
    return out
