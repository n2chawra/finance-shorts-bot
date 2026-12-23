// Payoff: "यानी आगे का किनारा किसी खंभे पर नहीं, चारों ओर से खिंचे तारों पर टिका है।"
// In the upper stand, from a spectator's seat among the crowd: "आगे": the camera looks up at the roof's front edge
// hanging over the stands, the hook's ? back in the air under it; "खंभे": pushing in close: no pillar anywhere in front,
// and the ? fades away; "चारों": the camera pulls up high over the bowl as the skin goes thin and every cable glows,
// arrows running out along them from every side round the bowl; "टिका": back at the edge from the front, it holds level
// above the crowd, a level line of light along it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, GhostPillar, KB, k01, MOT, MoteraWorld, motion, ms, PullArrows, RingGlow } from "./props";
import { add, Bowl, EDGE, NO_PILLAR, QAt } from "./shots";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const aage = m.at("आगे", 12);
  const kinara = m.at("किनारा", 30);
  const khambe = m.at("खंभे", 52);
  const charon = m.at("चारों", 82);
  const tika = m.at("टिका", 138);
  const pose = camPath(f, [
    KB(0, [4.5, 33.4, 105], [0, 38, 78], 60),
    KB(aage, [4.2, 33.6, 104], [0, 37, 78], 58, 30),
    KB(khambe, [4, 33.8, 103], [0, 36, 78], 56, 26),
    KB(charon, [0, 380, 10], [0, 0, 30], 54, 28),
    KB(tika, [26, 30, 70], add(EDGE, [0, -1, 2]), 46, 24),
  ], 22, 0.03, p.beat.frames);
  const all = k01(f, charon - 2, 12);
  const level = k01(f, tika - 2, 10);
  return (
    <MoteraWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 28 ? 40 : 16}>
      <CamNow pose={pose} />
      <Bowl membrane={0.94 - 0.86 * all * (1 - 0.8 * level)} cables={all} innerRing={level * 0.8} crowd={{ wave: Math.PI + f * 0.03, waveK: all * (1 - level) }} />
      <group scale={0.2}>
        {/* "आगे का किनारा": the front edge overhead lights as it is named */}
        <RingGlow d={MOT.inner} y={MOT.innerBot - 0.6} k={0.9 * k01(f, kinara - 2, 8) * (1 - all)} r={1.0} color="#7fe0ff" f={f} hit={kinara} />
        <GhostPillar at={[NO_PILLAR[0], 0, NO_PILLAR[2]]} h={MOT.innerBot} r={2.6} k={k01(f, khambe - 10, 6)} gone={k01(f, khambe + 6, 12)} f={f} />
        <PullArrows f={f} k={all * (1 - level)} s={2.6} hit={charon + 6} />
        <RingGlow d={MOT.inner} y={MOT.innerBot - 1.2} k={level * (0.75 + 0.2 * Math.sin(f * 0.2))} r={0.9} color="#8dffb0" f={f} hit={tika + 6} />
      </group>
      <QAt at={ms(NO_PILLAR)} cam={pose.pos} k={0.9 * k01(f, aage - 2, 8) * (1 - k01(f, khambe, 14))} s={2} t={f} />
    </MoteraWorld>
  );
};
export default Payoff;
