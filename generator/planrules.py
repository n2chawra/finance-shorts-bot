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


def check_plan(plan: dict, root: Path = ROOT) -> list[str]:
    rules = load(root)
    return (map_answer_problems(plan) if rules.get("mapAnswer") else []) + conflict_problems(plan, root)
