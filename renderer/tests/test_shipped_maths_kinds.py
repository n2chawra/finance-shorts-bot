"""Every shipped video's maths can be computed by the code on main (owner, 2026-12-24).

The first elimination long video (L-20261214-11) shipped while its `elimination` maths kind was only on a session
branch: for ten days main could not make another elimination video and a long slot was lost. A script on main whose
maths kind main does not know fails here, so the missing code is noticed the day it happens."""
import json
from pathlib import Path

from renderer.models.maths import INPUTS, KINDS

ROOT = Path(__file__).resolve().parents[2]


def test_every_kind_has_inputs():
    assert set(KINDS) == set(INPUTS)


def test_shipped_scripts_use_only_kinds_on_main():
    unknown = []
    for f in sorted(ROOT.glob("channels/*/videos/*/script.json")):
        if not (f.parent / "manifest.json").is_file():
            continue
        try:
            maths = json.loads(f.read_text(encoding="utf-8")).get("maths") or []
        except ValueError:
            continue
        unknown += [f"{f.parent.name}: {m.get('kind')}" for m in maths if isinstance(m, dict) and m.get("kind") not in KINDS]
    assert not unknown, f"shipped videos use maths kinds that are not on main: {unknown[:10]}"
