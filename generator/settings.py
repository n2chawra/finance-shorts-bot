"""Settings a routine reads from config/settings.json.

Routines have no database access. The hourly ingest job (M4) rewrites this file from the Setting
table and the current backlog; until then the committed defaults apply.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

DEFAULTS: dict = {
    "backlog": 0,                 # videos queued in the database at the last ingest
    "ingestedAt": None,           # ISO time of that ingest; newer history entries count as ready too
    "backlogCap": 30,
    "generationPaused": False,    # routines do nothing at all while this is on
    "uploadsPaused": False,
    "lengthMinSec": 20,   # Shorts 20-35 s since 2026-11-04 (the 21-27 Oct hits); 60-90 s from 2026-11-02 lost 90% of views
    "lengthMaxSec": 35,
    "longLengthMinSec": 300,      # long-form 5-6 min since 2026-11-04: the full story of a winning Short
    "longLengthMaxSec": 400,      # (7-10 min generic topics got 1-11 views on a Shorts-only audience)
    "longPerWeek": 0,             # long videos per upload week (history.upload_week; 0 pauses long-form)
    "longBacklogCap": 4,
    "disclaimer": "Illustrative only. Not financial advice.",
    "dailyVideoTarget": 3,        # Shorts to ship per IST day (3; 2 during the 48-hour test); then runs idle
    "uploadTimes": ["07:07", "12:37", "19:07"],   # Short publish slots (IST); written by ingest from the dashboard
    "templateWork": {
        "maxPerDay": 1,           # template-building runs allowed per IST day
        "maxTemplates": 10,       # stop building new templates at this many
        "everyNthRun": 5,         # 0 = build templates only when the backlog is full; otherwise once the
                                  # day's videos are made, one run that day builds or improves a template
    },
    "templates": {},              # per-template overrides: {"short_story": {"enabled": false, "weight": 0.8}}
}


# what a channel may set for itself (workers/lib/channel-auth.ts CHANNEL_KEYS); the rest is platform-wide
CHANNEL_KEYS = ("uploadTimes", "trendUploadTimes", "shortEveryDays", "dailyVideoTarget", "longUploadTimes", "longUploadDays",
                "longPerWeek", "longBacklogCap", "backlogCap", "lengthMinSec", "lengthMaxSec", "longLengthMinSec", "longLengthMaxSec", "disclaimer", "uploadsPaused", "generationPaused",
                "facebookOnly", "videoRunTime", "reviewer")


def pack_lengths(root: Path = ROOT) -> dict:
    """The current channel's own video lengths from its pack (channels/<channel>/channel.json `length`:
    {"short": [min, max], "long": [min, max]} in seconds). A channel never inherits another's lengths
    (owner, 2026-11-18): config/settings.json's are channel #1's, which has no pack. The channel's
    own dashboard setting (config/channels.json) still overrides these."""
    from .channels import channel_root   # late: channels reads the layout file
    f = channel_root(root=root) / "channel.json"
    length = (json.loads(f.read_text(encoding="utf-8")).get("length") if f.is_file() else None) or {}
    out = {}
    for fmt, (lo, hi) in (("short", ("lengthMinSec", "lengthMaxSec")), ("long", ("longLengthMinSec", "longLengthMaxSec"))):
        r = length.get(fmt)
        if isinstance(r, list) and len(r) == 2:
            out[lo], out[hi] = int(r[0]), int(r[1])
    return out


def facebook_only(root: Path = ROOT) -> bool:
    """Whether the current channel posts only to its Facebook Page, never to YouTube (Channel.settings.facebookOnly)."""
    from .channels import current   # late: channels reads the layout file
    f = root / "config" / "channels.json"
    try:
        entry = json.loads(f.read_text(encoding="utf-8")).get("channels", {}).get(current()) if f.is_file() else None
    except ValueError:
        return False
    return ((entry or {}).get("settings") or {}).get("facebookOnly") is True


def _day_cut(run_time: object) -> list[str]:
    """Where a channel with a fixed video run changes day: 30 minutes before it. The run makes the new day's video;
    until the next one, the spare run finds that day's video made, or makes it when it is missing."""
    if not isinstance(run_time, str) or ":" not in run_time:
        return []
    h, m = run_time.split(":")
    cut = (int(h) * 60 + int(m) - 30) % 1440
    return [f"{cut // 60:02d}:{cut % 60:02d}"]


def load(root: Path = ROOT) -> dict:
    """Defaults overlaid with config/settings.json (one level deep for nested objects), then with the
    current channel's entry in config/channels.json: its own settings and backlog. A channel that
    isn't active (paused, or still in setup or review) makes nothing: generation is paused for it."""
    path = root / "config" / "settings.json"
    stored = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}
    out = {**DEFAULTS, **stored}
    out["templateWork"] = {**DEFAULTS["templateWork"], **stored.get("templateWork", {})}
    out.update(pack_lengths(root))   # the channel's own lengths; its dashboard setting (below) still wins
    ch_file = root / "config" / "channels.json"
    if ch_file.is_file():
        from .channels import current   # late: channels reads the layout file
        entry = json.loads(ch_file.read_text(encoding="utf-8")).get("channels", {}).get(current())
        if entry:
            out.update({k: v for k, v in (entry.get("settings") or {}).items() if k in CHANNEL_KEYS})
            for k in ("backlog", "backlogByFormat"):
                if k in entry:
                    out[k] = entry[k]
            if out.get("facebookOnly") is True:
                # no YouTube slots: the platform's would ask for a Short each. `slotDays` ends its day (run.py)
                out.update(uploadTimes=[], trendUploadTimes=[], slotDays=_day_cut(out.get("videoRunTime")))
            out["channelStatus"] = entry.get("status", "active")
            out["channelStage"] = (entry.get("setup") or {}).get("stage")
            if out["channelStatus"] != "active":
                out["generationPaused"] = True
    return out
