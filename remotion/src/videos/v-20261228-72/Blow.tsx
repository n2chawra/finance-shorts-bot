// Blow: "ऊपर आने को, बोतलों की हवा समुद्र बाहर धकेलती है।"
// The same cutaway, deep. "बोतलों": a medium side view of the bow section, the high-pressure air bottles in the casing
// over the tube and the bow tanks beside them; the bottles open and bright air races down their pipes into the tank tops.
// "समुद्र": the air swells in the tank tops and the sea level inside falls. "धकेलती": the water bursts out of the flood
// openings in clouds of bubbles and the boat starts to rise (pulled back so the whole bow reads).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirFill, AirLine, boatPt, Bubbles, camPath, floodPts, hullR, k01, Kalvari, KV, SeaWorld, SK, type BoatPose, type V3 } from "./seaset";

/** the pipes from the fore bottle bank to the tank tops, and from the aft bank (model metres, after scorpene.tsx airPaths) */
const C = 3.1;
const top = (x: number) => C + hullR(x) - 0.35;
const PIPES: V3[][] = [
  [[16.8, 6.66, 0.02], [20.6, 6.62, -0.1], [21.6, 6.5, -0.4], [23.0, C + hullR(23.0) + 0.1, -0.5], [24.2, top(24.2), -0.5]],
  [[16.8, 6.66, -0.2], [20.6, 6.62, -0.3], [21.6, 6.5, -0.7], [27.8, C + hullR(27.8) + 0.1, -0.7], [29.0, top(29.0), -0.7]],
  [[-13.6, 6.44, -0.53], [-14.6, 6.42, -0.5], [-16.0, C + hullR(-16.0) + 0.08, -0.5], [-17.4, top(-17.4), -0.5]],
  [[-13.6, 6.44, -0.53], [-14.6, 6.42, -0.62], [-22.0, C + hullR(-22.0) + 0.08, -0.62], [-23.4, top(-23.4), -0.62]],
];

const Blow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const bot = m.at("बोतलों", 33);
  const sam = Math.max(m.at("समुद्र", 73), bot + 14);
  const dhak = Math.max(m.at("धकेलती", 89), sam + 8);
  const rise = k01(f, dhak, m.end - dhak + 30);
  const boat: BoatPose = { dive: 1, deep: 34.4 - 3 * rise * rise };
  const rest: BoatPose = { dive: 1, deep: 34.4 };
  const gauge = boatPt(KV.gauge, rest);
  const fore = boatPt([23.5, 4.6, 0], rest), low = boatPt([18, 0, 0], rest), bank = boatPt([19.2, 6.3, -0.5], rest);
  const cam = camPath(f, [
    SK(0, [gauge[0] + 1.2, gauge[1] + 0.9, gauge[2] + 6.6], [gauge[0] - 0.9, gauge[1] - 0.5, gauge[2] + 0.4], 40),
    // the bottles on top of the tube and the bow tanks they feed, side by side in one medium frame; it holds there
    SK(bot - 8, [bank[0] + 3.5, bank[1] + 3, 8], [bank[0] + 0.6, bank[1] - 0.5, -0.4], 38, 16),
    SK(sam, [fore[0] + 5.5, fore[1] + 1.5, 12], [fore[0] + 1.5, fore[1] - 1.3, 0], 38, 16),
    SK(dhak, [low[0] + 16, low[1] - 6, 24], [low[0] + 4, low[1] - 1, 0], 40, 20),
  ], 20, 0, m.end);
  const blow = k01(f, bot, 8);
  const empty = k01(f, sam - 6, m.end - sam + 20);
  const rush = blow * (1 - 0.6 * k01(f, dhak + 20, 20));
  return (
    <SeaWorld f={f} pose={cam} depth={-cam.look[1] + 40}>
      <Kalvari pose={boat} f={f} hit={dhak} cut={1} ballast={1 - 0.75 * empty} blow={blow} light={1} prop={t * 3} t={t}>
        {PIPES.map((q, i) => <AirLine key={i} pts={q} t={t} k={rush} speed={6} size={0.34} n={36} seed={70 + i} color="#46d8ff" />)}
        <Bubbles from={floodPts()} t={(f - dhak + 4) / 30} dur={6} push={[0, -2.2, 0]} rise={1.8} rate={14} size={0.14} seed={41} top={60} />
        {/* the air from the bottles filling the tank tops, pushing the sea down and out */}
        <AirFill x0={21.5} x1={31.7} k={empty} t={t} seed={42} bright={1} />
        <AirFill x0={-27.2} x1={-14} k={empty} t={t} seed={43} bright={1} />
      </Kalvari>
    </SeaWorld>
  );
};
export default Blow;
