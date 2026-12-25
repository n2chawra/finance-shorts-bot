"""A Short people pass on, without begging for it (owner, 2026-12-25).

Our Reels got about 1 share per 5,000 plays. Every Short from SINCE carries one spoken line that names who in the
viewer's life this is about ("Next time someone at dinner can't stop hiccuping, you'll know it's a door"), copied
into the script's `share`. It never asks for the share: Meta demotes engagement bait (share, tag, like and comment
requests), hears it in a video's audio too, and bars it from monetization, so `bait` fails those words anywhere.
"""
from __future__ import annotations

import re

SINCE = "20261226"     # Shorts dated from this day; older ones re-render unchanged
WORDS = (4, 24)        # the share line's length
WINDOW = 4             # it sits in one of the last beats
REPEAT = 5             # and opens differently from the last few Shorts' lines

_BAIT = re.compile("|".join((
    r"\b(?:share|forward)\s+(?:this|it)\s+(?:video|reel|short|clip|with|to|if|now)\b",
    r"\bsend\s+(?:this|it)\s+(?:(?:video|reel|short|clip)\b|to\s+(?:someone|somebody|anyone|(?:a|your|the|that)\s+(?:friend|friends|mate|mom|mum|dad|brother|sister)))\b",
    r"\btag\s+(?:a|an|your|someone|somebody|anyone|the\s+friend|that\s+friend|them)\b",
    r"(?:^|[.?!,:;—-]\s*|\b(?:and|then|please)\s+)(?:drop\s+a\s+)?comment\b(?!\s+(?:sections?|threads?)\b)",
    r"\bin\s+the\s+comments\b",
    r"\b(?:like|smash|hit)\s+(?:this\s+(?:video|reel)|the\s+like|like\b|and\s+(?:share|follow|subscribe))",
    r"\b(?:comment|share|tag|like)\s+(?:kar(?:o|ein|en|na|iye|do)?|kijiye)\b",
    r"(?:कमेंट|कॉमेंट|शेयर|टैग|लाइक)\s*(?:में|कर|कीजिए|ज़रूर|जरूर)",
)), re.I)


def _flat(s: object) -> str:
    return " ".join(str(s or "").split())


def _day(vid: str) -> str:
    m = re.match(r"v-(\d{8})-", vid)
    return m.group(1) if m else ""


def applies(vid: str) -> bool:
    return _day(vid) >= SINCE


def bait(text: object) -> str | None:
    """The words that ask for a share, tag, like or comment, or None."""
    m = _BAIT.search(_flat(text))
    return m.group(0).strip(" .?!,:;—-") if m else None


def _why(where: str, words: str) -> str:
    return (f"{where} asks for engagement (\"{words}\"): Facebook lowers a post's reach for it and won't pay for it. "
            f"Ask the question itself, or name who this is about (generator/prompts/writer.md \"A line people pass on\")")


def plan_problems(plan: dict, vid: str) -> list[str]:
    if not applies(vid):
        return []
    return [_why(k, w) for k in ("title", "description", "cta") if (w := bait(plan.get(k)))]


def script_problems(script: dict, vid: str, earlier: list[dict] | None = None) -> list[str]:
    """`earlier`: the channel's scripts before this one, oldest first."""
    if not applies(vid) or script.get("format", "short") != "short":
        return []
    beats = [b for b in script.get("beats") or [] if isinstance(b, dict) and b.get("scene") != "end"]
    out = [_why(f"beat {b.get('id')}", w) for b in beats if (w := bait(b.get("say")))]
    line = _flat(script.get("share"))
    if not line:
        return out + ["script.json needs `share`: the spoken line that names who in the viewer's life this is about, copied "
                      "word for word from one of the last beats (generator/prompts/writer.md \"A line people pass on\")"]
    n = len(line.split())
    if not WORDS[0] <= n <= WORDS[1]:
        out.append(f"`share` has {n} words; keep it {WORDS[0]}-{WORDS[1]}")
    if line not in _flat(" ".join(str(b.get("say") or "") for b in beats[-WINDOW:])):
        out.append(f"`share` is not spoken word for word in the last {WINDOW} beats")
    head = line.lower().split()[:3]
    if any(_flat(e.get("share")).lower().split()[:3] == head for e in (earlier or [])[-REPEAT:] if e.get("share")):
        out.append(f"`share` opens like one of the last {REPEAT} Shorts' lines (\"{' '.join(head)}\"): word it differently")
    return out
