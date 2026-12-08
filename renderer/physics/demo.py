"""The physics kit's test reel data: `python -m renderer.physics.demo` writes remotion/src/fixtures/physics-demo.json
(a roll and a balance track with their figures) for the PhysicsSheet composition. Not part of any video."""
from __future__ import annotations

import json
from pathlib import Path

from renderer.physics.sim import run

OUT = Path(__file__).resolve().parents[2]/"remotion"/"src"/"fixtures"/"physics-demo.json"
ROLL = {"name": "roll", "kind": "physics", "experiment": "roll", "seed": 4,
        "countries": ["Burundi", "France", "Chile", "Italy", "Brazil"]}
CAPITALS = {"France": [2.35, 48.86], "Russia": [37.62, 55.75], "Spain": [-3.70, 40.42], "Chile": [-70.67, -33.45]}
BALANCE = {"name": "bal", "kind": "physics", "experiment": "balance", "countries": list(CAPITALS), "pins": CAPITALS}


def main() -> None:
    roll, bal = run(ROLL), run(BALANCE)
    out = {"roll": {"track": roll["series"]["track"], "figures": roll["figures"]},
           "balance": {"track": bal["series"]["track"], "figures": bal["figures"]}}
    OUT.write_text(json.dumps(out, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
    print(f"{OUT} ({OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
