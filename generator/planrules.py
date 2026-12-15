"""A channel's own plan rules (channels/<slug>/cycle/plan-rules.json), checked by check-plan.

The geography channel's owner marked a Short wrong because its answer was a machine, not a map (20 Nov
2026, note cmwoiqjki: "Anything topics that are explained not in the map are wrong ... Make sure this does
not happen again"). Its plans now say, before a script is written, what on the map the answer is
(`topic.map_answer`); a plan without one, or with one that is a machine, a law or a cut-away, fails.

    {"mapAnswer": {"since": "2026-11-21", "from": "owner note ..."}}
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from .channels import cpath
from .settings import ROOT

FILE = "improvement/cycle/plan-rules.json"

# what a map can show: a border, route, shape, distance or position
MAP_WORDS = (
    "border", "frontier", "route", "shape", "distance", "position", "coast", "river", "sea", "ocean", "strait",
    "canal", "island", "enclave", "exclave", "line", "map", "north", "south", "east", "west", "between", "next to",
    "neighbour", "neighbor", "across", "latitude", "longitude", "equator", "region", "continent", "country",
    "countries", "area", "size", "scale", "mountain", "desert", "lake", "valley", "pass", "port", "city", "cities",
    "capital", "wind", "current", "flow", "spread", "path", "corridor", "zone", "landlocked", "peninsula", "gulf",
    # the new formats' answers (2026-12-08): map experiments, shape play, flags, empires, contested places
    "slope", "centroid", "claim", "empire", "silhouette", "outline", "flag", "terrain", "territory", "elevation",
    "altitude", "hemisphere", "province", "journey",
)
# what a map cannot show (lessons.md 1: the Dinorwig Short's answer was how a power station works)
OFF_MAP = ("machine", "engine", "turbine", "how it works", "cut-away", "cutaway", "cross-section", "cross section",
           "a law", "the law", "habit", "battery", "diagram of", "mechanism")


def load(root: Path = ROOT) -> dict:
    f = cpath(root, FILE)
    try:
        return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
    except ValueError:
        return {}


def map_answer_problems(plan: dict) -> list[str]:
    topic = plan.get("topic") if isinstance(plan.get("topic"), dict) else {}
    ans = topic.get("map_answer") or plan.get("map_answer")
    how = ("say in one line what on the map the answer is (a border, a route, a shape, a distance, where a "
           "place sits next to another) in plan.topic.map_answer, or pick another topic (lessons.md 1)")
    if not isinstance(ans, str) or len(ans.split()) < 4:
        return [f"plan.topic.map_answer is missing: {how}"]
    low = f" {ans.lower()} "
    if bad := [w for w in OFF_MAP if re.search(rf"\b{re.escape(w)}\b", low)]:
        return [f"plan.topic.map_answer names {bad[0]!r}, which the map can't show: {how}"]
    if not any(re.search(rf"\b{re.escape(w)}", low) for w in MAP_WORDS):
        return [f"plan.topic.map_answer names nothing a map draws: {how}"]
    return []


# War told through the map (owner, 2026-12-08): alternate history, the map decides, contested places, empires. Never
# live war news, doom, a body count or a winner. A plan whose story's format is in the `war` group (formats.json)
# says so (`topic.conflict: true`); a contested place lists each side's claim with its source.
WAR_GROUP = "war"
CONTESTED = "war_contested"
BANNED_WAR = ("nuclear war", "nuclear strike", "nuke", "world war 3", "world war three", "world war iii", "ww3", "wwiii",
              "death toll", "will win", "would win", "who wins", "wins the war")


def _war_format(story: str | None, root: Path) -> bool:
    from . import formats
    return bool(story) and any(f["id"] == story and f.get("group") == WAR_GROUP for f in formats._all(root))


def banned_war_words(text: str) -> list[str]:
    low = f" {(text or '').lower()} "
    return [w for w in BANNED_WAR if re.search(rf"(?<![a-z0-9]){re.escape(w)}(?![a-z0-9])", low)]


def conflict_problems(plan: dict, root: Path = ROOT) -> list[str]:
    """A war-group plan (or one marked `topic.conflict`) is neutral and map-only: no banned words in what viewers read
    or hear first, and a contested place lists at least two sides' sourced claims."""
    topic = plan.get("topic") if isinstance(plan.get("topic"), dict) else {}
    war = _war_format(plan.get("story"), root)
    if not war and topic.get("conflict") is not True:
        return []
    out = []
    if war and topic.get("conflict") is not True:
        out.append(f"story {plan.get('story')!r} is a war format: set plan.topic.conflict to true (the fact reviewer then "
                   f"checks neutrality: every side's claim, no loaded words, no winner)")
    texts = {"title": plan.get("title"), "hook": plan.get("hook"), "topic.title": topic.get("title"),
             "description": plan.get("description")}
    for where, text in texts.items():
        if isinstance(text, str) and (bad := banned_war_words(text)):
            out.append(f"plan {where} says {bad[0]!r}: no live war, doom, death tolls or winners; say what the map shows "
                       f"(\"the map decides\", \"why both claim it\")")
    if plan.get("story") == CONTESTED:
        claims = topic.get("claims")
        good = [c for c in claims if isinstance(c, dict) and all(isinstance(c.get(k), str) and c[k].strip()
                                                                for k in ("party", "claim", "source"))
                and c["source"].startswith(("http://", "https://"))] if isinstance(claims, list) else []
        if len({c["party"].strip().lower() for c in good}) < 2:
            out.append("a contested place lists each side's claim: plan.topic.claims = at least two "
                       "{party, claim, source (its URL)} from different parties, each drawn and labelled \"claimed by X\"")
    return out


# Stakes, not sizes (owner, 2026-12-15, notes cmxo70p3g and cmxo6uimk on v-20261215-11 and -12): "We are just telling
# size difference if Russia didn't break up ... how big an army it would have, what route it would cover, how powerful
# it would have been: these make the viewer stay, not size comparison", and the British Empire Short listed the red
# countries without "how each country was made theirs ... hook and crook, fighting war". A format the channel names in
# plan-rules.json `stakes.formats` says, before a script is written, what the story is made of:
#   "stakes": topic.stakes, 3+ consequences of the change (what it would have, reach, rank, what changes for the viewer),
#             at most one a size comparison;
#   "how":    topic.how, 3+ {place, how}: how each piece was won (trade, a war, a treaty, a purchase, a trick), dated.
# The script then says each one, and measures (area, size, "covers") in at most a third of its lines.
MEASURE = re.compile(r"\b(area|size|sized|bigger|larger|smaller|km|kilomet\w*|miles|square|acres|"
                     r"cover(?:s|ed|ing)?|as big|times (?:its|the|bigger)|percent|fit(?:s)? inside|drop(?:ped)? (?:on|in))\b", re.I)
_STOP = {"that", "this", "with", "from", "they", "them", "their", "would", "have", "been", "into", "than", "then", "when",
         "what", "which", "where", "while", "were", "will", "just", "only", "also", "each", "every", "over", "under",
         "after", "before", "about", "more", "most", "much", "many", "some", "could", "should", "does", "make", "made"}
STAKES_MIN = 3


def _words(text: str) -> set[str]:
    return {w for w in re.findall(r"[a-z\u0900-\u097f]{4,}", (text or "").lower()) if w not in _STOP}


def _kind(plan: dict, rules: dict) -> str | None:
    formats = ((rules.get("stakes") or {}).get("formats")) or {}
    return formats.get(plan.get("story")) if isinstance(formats, dict) else None


def _items(topic: dict, kind: str) -> list[dict]:
    raw = topic.get("stakes" if kind == "stakes" else "how")
    if not isinstance(raw, list):
        return []
    out = []
    for x in raw:
        if isinstance(x, str):
            x = {"stake": x}
        if isinstance(x, dict):
            out.append(x)
    return out


def stakes_problems(plan: dict, rules: dict) -> list[str]:
    kind = _kind(plan, rules)
    if kind not in ("stakes", "how"):
        return []
    topic = plan.get("topic") if isinstance(plan.get("topic"), dict) else {}
    items = _items(topic, kind)
    if kind == "stakes":
        good = [x for x in items if isinstance(x.get("stake"), str) and len(x["stake"].split()) >= 5]
        sizes = [x for x in good if MEASURE.search(x["stake"])]
        why = ("plan.topic.stakes lists at least 3 consequences of the change, one line each (what it would have: its "
               "army, ports, oil, people; where it could reach: a sea route, a border; where it would rank among the "
               "powers; what changes for the viewer's country), each a sourced fact or a computed sum; at most one is "
               "a size comparison (owner, 2026-12-15: size alone is not a reason to keep watching)")
        if len(good) < STAKES_MIN:
            return [f"{len(good)} stakes: {why}"]
        if len(sizes) > 1:
            return [f"{len(sizes)} of {len(good)} stakes measure size or area: {why}"]
        return []
    good = [x for x in items if isinstance(x.get("place"), str) and x["place"].strip()
            and isinstance(x.get("how"), str) and len(x["how"].split()) >= 4 and not MEASURE.search(x["how"])]
    if len({x["place"].strip().lower() for x in good}) < STAKES_MIN:
        return [f"plan.topic.how lists {len(good)} places: at least 3 {{place, how}}, how each piece was won in one "
                f"concrete line (\"the East India Company traded, then ruled after Plassey in 1757\", \"bought from "
                f"France in 1803\", \"taken in a war with Mexico, 1848\"), dated and sourced, never its size "
                f"(owner, 2026-12-15: telling how is the engaging part)"]
    return []


def spoken_stakes_problems(plan: dict, script: dict, rules: dict) -> list[str]:
    """The script says what the plan promised: every stake (or every place's how) in a spoken line, and size or area
    in at most a third of the lines after the hook."""
    kind = _kind(plan, rules)
    if kind not in ("stakes", "how"):
        return []
    topic = plan.get("topic") if isinstance(plan.get("topic"), dict) else {}
    beats = [b for b in script.get("beats") or [] if isinstance(b, dict) and b.get("role") != "end"]
    says = [b.get("say") or "" for b in beats]
    out = []
    for x in _items(topic, kind):
        text = x.get("stake") if kind == "stakes" else x.get("how")
        want = _words(text) - _words(x.get("place") or "")
        if not want:
            continue
        place = (x.get("place") or "").strip().lower()
        lines = [s for s in says if not place or place in s.lower()] or says
        if not any(len(want & _words(s)) >= min(2, len(want)) for s in lines):
            label = f"{x.get('place')}: {text}" if kind == "how" else text
            out.append(f"the plan's {'how' if kind == 'how' else 'stake'} \"{label}\" is never said: give it its own line "
                       f"(owner, 2026-12-15: say how it happened and what it would mean, not only how big it is)")
    body = says[1:]
    measured = [i + 1 for i, s in enumerate(body) if MEASURE.search(s)]
    if body and len(measured) * 3 > len(body):
        out.append(f"{len(measured)} of {len(body)} lines after the hook measure size or area (beats {measured}): at most "
                   f"a third; spend the rest on the stakes (what it would have, could reach, would change) or on how "
                   f"each place was won (owner, 2026-12-15)")
    return out


def check_plan(plan: dict, root: Path = ROOT) -> list[str]:
    rules = load(root)
    return ((map_answer_problems(plan) if rules.get("mapAnswer") else []) + conflict_problems(plan, root)
            + stakes_problems(plan, rules))


def check_script(vid: str, plan: dict, script: dict, root: Path = ROOT) -> list[str]:
    """Script-side plan rules, for videos made from the rule's `since` day (old videos re-render unchanged)."""
    rules = load(root)
    since = str((rules.get("stakes") or {}).get("since") or "")
    day = re.search(r"-(\d{8})-", f"-{vid}-")
    if not since or not day or day.group(1) < since.replace("-", ""):
        return []
    return spoken_stakes_problems(plan, script, rules)
