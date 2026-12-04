"""Topic facets: what a topic is about, not just its story format (owner, 2026-12-04: "from the success of a video we
should not just determine the category ... but also what is in the topic what made them stay").

A topic's `facets` (written by research on each feed topic, carried by the plan into history, backfilled for old
Shorts) describe its place and what happens on the map. `generator/topicfit.py` learns each facet value's effect on
stayed to watch and % viewed every day and scores new topics by them. Facets are advice: a missing or odd value is
a note, never a failed plan.

    "facets": {"places": ["Greenland", "Denmark"], "region": "polar", "scale": "region",
               "fame": "famous", "fame_views": 412000, "change": "ownership",
               "stakes": "powers", "era": "past", "anglo": true}
"""
from __future__ import annotations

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
FAME_BANDS = ((300_000, "famous"), (30_000, "known"), (0, "obscure"))   # Wikipedia monthly pageviews


def fame_of(views: object) -> str | None:
    if not isinstance(views, (int, float)):
        return None
    return next(name for floor, name in FAME_BANDS if views >= floor)


def normalize(raw: object) -> dict:
    """The facets we can use: known values only, fame from fame_views when it's given."""
    if not isinstance(raw, dict):
        return {}
    out: dict = {}
    for k, allowed in VOCAB.items():
        v = raw.get(k)
        if isinstance(v, str) and v.strip().lower() in allowed:
            out[k] = v.strip().lower()
    if (f := fame_of(raw.get("fame_views"))):
        out["fame"] = f
    for k in BOOL:
        if isinstance(raw.get(k), bool):
            out[k] = raw[k]
    places = raw.get("places")
    if isinstance(places, list):
        out["places"] = [p for p in places if isinstance(p, str) and p.strip()][:6]
    return out


def problems(raw: object) -> list[str]:
    """Notes on a topic's facets (never a failure)."""
    if not isinstance(raw, dict) or not raw:
        return ["no facets: topic fit can't score it (see generator/facets.py)"]
    out = []
    for k, allowed in VOCAB.items():
        v = raw.get(k)
        if v is None:
            out.append(f"facets.{k} missing")
        elif not (isinstance(v, str) and v.strip().lower() in allowed):
            out.append(f"facets.{k} '{v}' is not one of {', '.join(allowed)}")
    return out


def pairs(f: dict) -> list[str]:
    """`key=value` strings a topic fit groups by."""
    out = [f"{k}={f[k]}" for k in VOCAB if k in f]
    out += [f"{k}={'yes' if f[k] else 'no'}" for k in BOOL if k in f]
    return out
