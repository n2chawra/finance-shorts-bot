// Far: "पर तेल सिर्फ़ ठीक नीचे नहीं, दूर-दूर तक फैला है। तो पहुँचें कैसे?"
// The same section (match), deep under the seabed. "तेल": the camera drops through the seabed's layers to the oil-bearing
// limestone right under the platform's legs. "नीचे": the oil layer there glows amber. "फैला": wide: the same layer lights
// up on and on, far beyond the platform on every side, to both ends of the cut. "पहुँचें": in again: a well drilled
// straight down from the platform (drawn as light: a what-if) would reach only the oil right at its foot; the far oil stays dark-lit and out of reach.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BedWorld, CamNow, camPath, GhostBore, k01, KB, mb, MHB, motion, ReservoirGlow } from "./props";
import { Bed, seaT } from "./shots";

const Far: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = seaT(p.beat.from, f, p.fps);
  const tel = m.at("तेल", 8);
  const neeche = Math.max(m.at("नीचे", 36), tel + 10);
  const phaila = Math.max(m.at("फैला", 70), neeche + 12);
  const pahunchen = Math.max(m.at("पहुँचें", 104), phaila + 14);
  const pose = camPath(f, [
    KB(0, [12, -92, 120], [0, -112, 0], 46),
    KB(tel, [10, -146, 124], [0, -170, 0], 46, 30),
    KB(phaila, [0, -112, 330], [0, -124, 0], 48, 26),
    // a gentle push only (no third size change): the one straight bore and its little lit patch read at this size
    KB(pahunchen, [8, -118, 328], [2, -130, 0], 48, 24),
  ], 22, 0.0, p.beat.frames);
  // the glow: under the platform on "नीचे", out to the cut's ends on "फैला"; dimmer once the one well shows its reach
  const half = 34 + (MHB.W - 34) * k01(f, phaila - 2, 30);
  const glow = k01(f, neeche - 2, 10) * (1 - 0.45 * k01(f, pahunchen, 14));
  return (
    <BedWorld f={f} look={pose.look}>
      <CamNow pose={pose} />
      <Bed t={t} flow={0} drill={0} wells={[0, 0, 0]} />
      <ReservoirGlow half={half} k={glow} f={f} hit={neeche} />
      {/* "पहुँचें": a well drilled straight down from the platform would reach only the oil at its own foot */}
      <GhostBore a={mb([0, MHB.top, 0])} b={mb([0, (MHB.reservoir.top + MHB.reservoir.owc) / 2, 0])} k={k01(f, pahunchen - 4, 18)} f={f} hit={pahunchen + 6} />
      <ReservoirGlow half={14} k={k01(f, pahunchen + 10, 10)} f={f} />
    </BedWorld>
  );
};
export default Far;
