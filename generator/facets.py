"""Topic facets: what a topic is about, not just its story format (owner, 2026-12-04: "from the success of a video we
should not just determine the category ... but also what is in the topic what made them stay").

A topic's `facets` (written by research on each feed topic, carried by the plan into history, backfilled for old
Shorts) describe its place and what happens on the map. `generator/topicfit.py` learns each facet value's effect on
stayed to watch and % viewed every day and scores new topics by them. Facets are advice: a missing or odd value is
a note, never a failed plan.

    "facets": {"places": ["Greenland", "Denmark"], "region": "polar", "scale": "region",
               "fame": "famous", "fame_views": 412000, "change": "ownership",
               "stakes": "powers", "era": "past", "anglo": true}

Each channel picks its vocabulary in channel.json `topics.facets` (VOCABS; no key: "geo"). The tech channel's
(owner, 2026-12-05: Shorts whose payoff visibly moves land at 1-1.7K views, invisible ones at 20-300):

    "facets": {"visible": "motion", "users": "everyone", "scale": "vehicle", "odd": true, "era": "now",
               "legend": "none", "anglo": false}
"""
from __future__ import annotations

import json
from pathlib import Path

# the vocabulary of each facet (the geo channel's; another channel may add its own later)
VOCAB: dict[str, tuple[str, ...]] = {
    # where on the map the main place is
    "region": ("americas", "europe", "russia_central_asia", "middle_east", "africa", "south_asia", "east_asia",
               "southeast_asia", "oceania", "polar", "oceans", "world"),
    # how much of the map the story covers
    "scale": ("local", "country", "region", "continent", "world"),
    # how well known the main place is (from fame_views when given: Wikipedia monthly pageviews, English)
    "fame": ("famous", "known", "obscure"),
    # what happens on the map
    "change": ("transform",   # the land itself changes: split, flatten, melt, flood, dry up
               "close",       # a route or chokepoint shuts
               "overlay",     # one place laid on another at true scale
               "route",       # a road, rail, flight or sea path and where it breaks
               "oddity",      # a strange border, hole, exclave or shape explained
               "claim",       # who claims or owns a disputed place
               "growth",      # how a country grew, merged or split in history
               "rule",        # a rule or system applied to the whole map
               "control",     # who controls a resource (a river, a strait, a pass)
               "ownership"),  # why a well-known place belongs to whom it does
    # who it affects
    "stakes": ("world", "powers", "local"),
    "era": ("past", "now", "future"),
}
BOOL = ("anglo",)   # touches the US, UK, Canada or Australia (83% of Greenland's viewers were in the US)

TECH: dict[str, tuple[str, ...]] = {
    # the payoff: a physical thing visibly moving on screen (wheels, hull, brake, fan, piston, a frame being
    # drawn) or something invisible (electricity, data, light in a fibre, radio, codes, electrons, IR dots)
    "visible": ("motion", "signal"),
    # who has used or touched it: almost everyone (lift, car key, toilet, phone), many (planes, trains), few (TBM)
    "users": ("everyone", "many", "few"),
    "scale": ("handheld", "room", "vehicle", "megastructure"),
    "era": ("past", "now"),
    # whether its subject is a legend, and whose (owner, 2026-12-28: Big Boy took off because Americans have feelings
    # about it, not because it is a train; the Paris Metro got 219 plays). A legend is a specific named thing ordinary
    # people tell stories about, go to see, collect or are proud of (Big Boy, the Blackbird, a Harley, Hoover Dam). A
    # product people merely own, a company name, a part or a process is "none" (an iPhone's camera, an ASML machine).
    # Tag what the thing is, never how its video did. No value has a bonus: topic fit learns each one's effect.
    "legend": ("american", "other", "none"),
}
TECH_BOOL = ("odd",     # frame 0 can show something that looks wrong (a metro on rubber tyres, a floating train)
             "anglo")   # anchored in the US, UK, Canada or Australia

# Kaise Chalta Hai (owner, 2026-12-09): its Shorts stalled at ~1K on neutral infrastructure while the niche's
# breakouts carry stakes for the viewer (danger, the body, India's systems, famous names, film myths, defence)
KCH: dict[str, tuple[str, ...]] = {
    # the topic lane
    "lane": ("danger",     # life-or-death safety mechanics (a closed-room angithi, a lift's safety brake)
             "body",       # medical machines and the body's own (syringe, X-ray, pacemaker)
             "system",     # India's systems people deal with (IMEI tracking, FASTag, UPI, EVM, Kavach)
             "famous",     # a famous Indian name or place (Parle-G, Haji Ali, Pamban bridge)
             "film",       # a famous film scene or viral belief tested against the real mechanism
             "defence",    # how a weapon or military machine works inside (never making, modifying or using one)
             "everyday",   # an everyday object, with a stakes angle
             "infra",      # bridges, railways, dams, rockets, giant machines
             "factory"),   # how a famous Indian brand is made at scale (Parle-G, Maruti; owner, 2026-12-21)
    # what the viewer has at stake
    "stakes": ("life", "money", "power", "none"),
    "users": ("everyone", "many", "few"),
    # is the subject a name people know (Sholay, AK-47, Parle-G)
    "fame": ("famous", "known", "obscure"),
}
KCH_BOOL = ("odd",     # frame 0 can show something that looks wrong or surprising
            "india")   # anchored in India

VOCABS: dict[str, tuple[dict[str, tuple[str, ...]], tuple[str, ...]]] = {
    "geo": (VOCAB, BOOL), "tech": (TECH, TECH_BOOL), "kch": (KCH, KCH_BOOL)}


def kind_of(root: Path | None = None, slug: str | None = None) -> str:
    """The active channel's facet vocabulary: channel.json `topics.facets`, else "geo"."""
    from .channels import channel_root
    from .settings import ROOT
    try:
        doc = json.loads((channel_root(slug, root or ROOT) / "channel.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return "geo"
    k = ((doc.get("topics") or {}) if isinstance(doc, dict) else {}).get("facets")
    return k if isinstance(k, str) and k in VOCABS else "geo"


def _vocab(kind: str | None) -> tuple[dict[str, tuple[str, ...]], tuple[str, ...]]:
    return VOCABS.get(kind or "geo", VOCABS["geo"])
FAME_BANDS = ((300_000, "famous"), (30_000, "known"), (0, "obscure"))   # Wikipedia monthly pageviews


def fame_of(views: object) -> str | None:
    if not isinstance(views, (int, float)):
        return None
    return next(name for floor, name in FAME_BANDS if views >= floor)


def normalize(raw: object, kind: str | None = None) -> dict:
    """The facets we can use: known values only, fame from fame_views when it's given (geo)."""
    if not isinstance(raw, dict):
        return {}
    vocab, bools = _vocab(kind)
    out: dict = {}
    for k, allowed in vocab.items():
        v = raw.get(k)
        if isinstance(v, str) and v.strip().lower() in allowed:
            out[k] = v.strip().lower()
    if "fame" in vocab and (f := fame_of(raw.get("fame_views"))):
        out["fame"] = f
    for k in bools:
        if isinstance(raw.get(k), bool):
            out[k] = raw[k]
    places = raw.get("places")
    if isinstance(places, list):
        out["places"] = [p for p in places if isinstance(p, str) and p.strip()][:6]
    return out


def problems(raw: object, kind: str | None = None) -> list[str]:
    """Notes on a topic's facets (never a failure)."""
    if not isinstance(raw, dict) or not raw:
        return ["no facets: topic fit can't score it (see generator/facets.py)"]
    vocab, bools = _vocab(kind)
    out = []
    for k, allowed in vocab.items():
        v = raw.get(k)
        if v is None:
            out.append(f"facets.{k} missing")
        elif not (isinstance(v, str) and v.strip().lower() in allowed):
            out.append(f"facets.{k} '{v}' is not one of {', '.join(allowed)}")
    for k in bools:
        if k in raw and not isinstance(raw[k], bool):
            out.append(f"facets.{k} '{raw[k]}' should be true or false")
    return out


def pairs(f: dict, kind: str | None = None) -> list[str]:
    """`key=value` strings a topic fit groups by."""
    vocab, bools = _vocab(kind)
    out = [f"{k}={f[k]}" for k in vocab if k in f]
    out += [f"{k}={'yes' if f[k] else 'no'}" for k in bools if k in f]
    return out
