// Pawl: "पर ट्रिगर दबते ही, अंदर का छोटा दाँत ड्रम को घुमाता है।"
// The whole revolver lying on a gunsmith's green cutting mat under a lamp, seen from over its grip. "ट्रिगर": the trigger
// is squeezed back and the hammer starts to rise. "अंदर": the side plate turns see-through over the lockwork. "दाँत": the
// camera closes in on the breech: the small steel hand (pawl) on the trigger's link glows orange behind the cylinder.
// "घुमाता": it rises into a tooth of the ratchet star and the see-through cylinder turns one hole, its rounds sliding round.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Glow, Revolver, Rod, rm } from "../../three/daylight/revolver";
import type { V3 } from "../../three/daylight/stage";
import { AFTER, BenchWorld, camAt, GUN_S, gunMid, k01, lying, over, YAW } from "./props";

export const BENCH_AT: V3 = [0, 0.962, 0.05];
const AT = BENCH_AT;
const Pawl: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const trig = m.at("ट्रिगर", 14);
  const inside = m.at("अंदर", 41);
  const tooth = m.at("दाँत", 61);
  const turn = m.at("घुमाता", 85);
  const breech = lying(AT, -0.18, -0.24);
  const pose = camAt(f, [
    { at: 0, ...over(gunMid(AT), 0.92, 1.2, 0.2, 22) },
    { at: trig, ...over(gunMid(AT), 0.84, 1.22, 0.22, 22) },
    { at: tooth - 6, ...over(breech, 0.44, 1.2, 0.25, 22) },
  ], 22);
  const pull = 0.45 * k01(f, trig, 14) + 0.55 * k01(f, turn, 14);
  const pawl = 0.3 * k01(f, trig, 14) + 0.7 * k01(f, turn, 14);
  const lit = k01(f, tooth, 8);
  return (
    <BenchWorld f={f} pose={pose} focus={f >= tooth - 6 ? breech : gunMid(AT)}>
      <group position={AT} rotation-y={YAW}><group rotation-x={-Math.PI / 2} scale={GUN_S}>
        {/* the gunsmith's brass rod pressing the trigger back */}
        <group position={[0.06 - 0.12 * pull, 0, 0]}>
          <Rod a={[1.4, -1.0, 0.05]} b={[-0.12, -0.6, 0.05]} r={0.035} m={rm("brassrod", "#c99a3e", 0.3, 0.95)} />
        </group>
        <Revolver t={f} rot={-1 + k01(f, turn, 14)} loaded={AFTER} pull={pull} cock={pull * 0.9} pawl={pawl} pawlGlow={lit} ghost={k01(f, inside, 14)} cylO={1 - 0.5 * k01(f, inside, 14)} star={k01(f, turn, 8)} hit={turn} />
      </group></group>
      {lit > 0.05 && <Glow at={lying(AT, -0.38, -0.2 + 0.08 * pawl, 0.12)} s={0.07 * lit} color="#ffb347" o={0.9 * lit} />}
      {f >= turn && <Glow at={lying(AT, -0.33, -0.145, 0.12)} s={0.09 * (1 - k01(f, turn + 10, 12))} color="#ffe07a" o={0.8} />}
    </BenchWorld>
  );
};
export default Pawl;
