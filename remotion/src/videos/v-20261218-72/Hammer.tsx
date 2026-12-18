// Hammer: "ठीक एक खाना आगे, और उसी पल हथौड़ा गिरता है।"
// Close on the see-through breech on the mat, as the pawl left it. "ठीक": the cylinder stop glows and springs up into its
// notch, the drum locked. "खाना": the hole now in line with the barrel lights gold. "हथौड़ा": the camera eases back over
// the revolver's side and the hammer creeps back to full cock. "गिरता": it snaps forward onto the lined-up hole with a
// spark of light.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Glow, Revolver } from "../../three/daylight/revolver";
import { AFTER, BenchWorld, camAt, GUN_S, k01, lying, over, YAW } from "./props";
import { BENCH_AT } from "./Pawl";

const AT = BENCH_AT;
const Hammer: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const lock = m.at("ठीक", 10);
  const hole = m.at("खाना", 19);
  const ham = m.at("हथौड़ा", 56);
  const fall = m.at("गिरता", 66);
  const breech = lying(AT, -0.18, -0.24);
  const side = lying(AT, -0.15, -0.3);
  const pose = camAt(f, [
    { at: 0, ...over(breech, 0.44, 1.2, 0.25, 22) },
    { at: ham - 8, ...over(side, 0.58, 1.18, 0.28, 22) },
  ], 26);
  const cock = f < fall ? 0.1 + 0.9 * k01(f, ham - 6, 12) : Math.max(0, 1 - (f - fall) / 2.5);
  const spark = f >= fall + 2 && f < fall + 9 ? 1 - (f - fall - 2) / 7 : 0;
  return (
    <BenchWorld f={f} pose={pose} focus={f < hole ? breech : side}>
      <group position={AT} rotation-y={YAW}><group rotation-x={-Math.PI / 2} scale={GUN_S}>
        <Revolver t={f} rot={0} loaded={AFTER} ghost={1} pawl={1 - k01(f, fall + 4, 8)} pawlGlow={0.5 * (1 - k01(f, hole, 10))} pull={f < fall ? 1 : Math.max(0, 1 - (f - fall) / 8)} cock={cock} lock={k01(f, lock, 5)} lockGlow={k01(f, lock, 4) * (1 - k01(f, hole + 10, 10))} cylO={0.5} ring={k01(f, hole, 8)} hit={f < fall ? lock : fall} />
      </group></group>
      {f >= ham - 6 && f < fall + 6 && <Glow at={lying(AT, -0.62, 0.18, 0.12)} s={0.06} color="#ffcf6a" o={0.8} />}
      {spark > 0 && <Glow at={lying(AT, -0.36, 0.02, 0.12)} s={0.09 * spark} color="#ffe2a0" o={spark} />}
    </BenchWorld>
  );
};
export default Hammer;
