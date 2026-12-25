// Bend: "On every curve, its front wheels swing out from under that boiler,"
// The same golden-hour run from above, rolling on from the hook (one clock). "On": the camera slides from the boiler
// onto the middle of the engine. "curve": the rails of the bend ahead light amber. "front" (close on the middle): the front wheel set lights amber. "swing": the line
// turns the other way and the front engine swings across, out from under the straight boiler on the other side, a warm
// light opening in the gap. The "?" from the hook stays on the gap.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, TECH, type CamAnchor } from "../../three/index";
import { BB } from "../../three/BigBoy";
import { aerial, Ask, camKeys, CurveStage, gapPoint, IllTag, k01, onFront, openClock, openRun, place } from "./props";

import { BOILER_LINE as LINE } from "./Never";

/** From high on the outside of the swing (-z), a little ahead: the front engine and its wheels big, the boiler a
 * straight dark edge across the top of the frame, the gap between them. */
function sideA(swing: number): Record<string, CamAnchor> {
  const fe = onFront([BB.frontC, 1.0, 0], swing);
  return {
    gapSide: { look: [fe[0] - 0.5, 1.4, fe[2] * 0.5], dir: [0.3, 0.8, -1], d: 30 },
    frontSide: { look: [fe[0], 1.1, fe[2] - 0.6], dir: [0.35, 0.65, -1], d: 30 },
  };
}

const Bend: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const { g } = openClock(p);
  const run = openRun(p);
  const curve = m.at("curve", 23);
  const front = m.at("front", 30);
  const swing = m.at("swing", 60);
  const pl = place(run.s(g), run.r);
  const endSwing = place(run.s(g - f + m.end), run.r).swing;
  const gp = gapPoint(pl.swing);
  const lit = k01(f, swing, 20);
  return (
    <CurveStage hit={[swing]} f={f} pl={pl} r={run.r} mood="gold" glowSeg={(i) => (i === 2 ? k01(f, curve, 10) * (1 - k01(f, swing + 30, 20)) : 0)}
      loco={{ smoke: 0.25, split: 0.85, highlight: f >= front ? ["frontDrivers", "leadTruck"] : [], hot: k01(f, front, 8) }}
      overlay={<IllTag curve />}>
      <Camera3D keys={camKeys(p, { ...aerial(endSwing), ...sideA(endSwing) })} seed="v2521-bend" />
      <Focus at={gp} range={24} />
      <GlowLine points={LINE} color={TECH.amber} width={14} k={1} opacity={0.9 * (1 - k01(f, front, 12))} />
      <pointLight position={[gp[0], 1.2, gp[2]]} intensity={30 * lit} distance={8} color="#ffcf8a" />
      {/* the "?" from the hook, on the gap between the front wheels and the boiler's edge, kept in this framing */}
      <Ask at={(() => { const fe = onFront([BB.frontC, 1.9, 0], pl.swing); return [fe[0] + 1.2, 1.9, fe[2] * 0.5 - 0.6] as [number, number, number]; })()} start={-30} offset={[0.4, 1.4, -1.8]} />
    </CurveStage>
  );
};
export default Bend;
