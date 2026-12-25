// Never: "but its boiler never does." (the hook's line running on, the same shot: transition match)
// The golden-hour run from above goes on on the opening clock. "but": the camera slides along the engine onto its
// boiler, BIG BOY fading. "boiler": a straight line draws along the boiler's top and on past the nose. "never": the
// curved rails light under it while the line stays dead straight.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, TECH, type V3 } from "../../three/index";
import { aerial, Ask, BigWord, camKeys, gapPoint, CurveStage, IllTag, k01, openClock, openRun, place } from "./props";

export const BOILER_LINE: V3[] = Array.from({ length: 41 }, (_, i) => [-2 + i, 4.6, 0] as V3);

const Never: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const { g } = openClock(p);
  const run = openRun(p);
  const but = m.at("but", 2);
  const boiler = m.at("boiler", 10);
  const never = m.at("never", 22);
  const pl = place(run.s(g), run.r);
  const full = place(2, run.r).swing;
  return (
    <CurveStage hit={[boiler, never]} f={f} pl={pl} r={run.r} mood="gold" glowSeg={(i) => (i === 1 ? k01(f, never, 10) : 0)}
      loco={{ split: 0.85, highlight: ["hinge"], hot: 1 - k01(f, but, 12) }}
      overlay={<><IllTag curve /><BigWord text="BIG BOY" k={1 - k01(f, but, 10)} top={420} /></>}>
      <Camera3D keys={camKeys(p, aerial(full))} seed="v2521-never" />
      <Focus at={[2, 2, 0]} range={30} />
      <Ask at={gapPoint(pl.swing)} start={-30} offset={[0, 3.2, 0]} />
      <GlowLine points={BOILER_LINE} color={TECH.amber} width={14} k={k01(f, boiler, 14)} opacity={0.95} />
    </CurveStage>
  );
};
export default Never;
