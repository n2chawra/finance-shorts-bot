// Payoff: "{fact3} में से एक ही ठहराव तीनों को बचाता, ये मौत का खेल है।"
// Behind the swung-out cylinder on the rock, the count of its holes chalked on a dark slate beside it. "ठहराव": one hole
// (the stop just before the empty row) lights green. "बचाता": the other five light red one after another. "मौत": the
// cylinder swings shut into the frame. "खेल": the camera pulls back and up over the revolver to the hook's first view (loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { ChalkMark, Revolver, rm } from "../../three/daylight/revolver";
import type { V3 } from "../../three/daylight/stage";
import { AFTER, BARREL_DIR, camAt, figOf, GUN_S, gunMid, k01, lying, ON_ROCK, over, RavineWorld, YAW } from "./props";

const LEFT: V3 = [-Math.sin(YAW), 0, -Math.cos(YAW)];
const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const stop = m.at("ठहराव", 33);
  const save = m.at("बचाता", 52);
  const death = m.at("मौत", 74);
  const game = m.at("खेल", 83);
  const chambers = figOf(p, "chambers");
  const swung = lying(ON_ROCK, 0, -0.28, 0.19);
  const slate: V3 = [swung[0] + LEFT[0] * 0.03 - BARREL_DIR[0] * 0.07, ON_ROCK[1] + 0.004, swung[2] + LEFT[2] * 0.03 - BARREL_DIR[2] * 0.07];
  const look: V3 = [(swung[0] + slate[0]) / 2, ON_ROCK[1] + 0.01, (swung[2] + slate[2]) / 2];
  const pose = camAt(f, [
    { at: 0, ...over(look, 0.44, 0.95, 0.3, 24) },
    { at: game - 6, ...over(gunMid(ON_ROCK), 1.45, 0.4, 0.2, 34) },
  ], 30);
  const reds = [0, 1, 2, 3, 4].map((i) => k01(f, save + i * 5, 5));
  const glow = [0, 1, 2, 3, 4, 5].map((i) => (i === 5 ? (f >= stop ? "#2fd05a" : null) : reds[i]! > 0.5 ? "#ff3b2b" : null));
  const shut = k01(f, death, 12);
  const slateK = k01(f, 2, 12);
  return (
    <RavineWorld f={f} pose={pose} overlay={<SourceLine p={p} />} focus={f < game ? look : gunMid(ON_ROCK)}>
      <group position={ON_ROCK} rotation-y={YAW}><group rotation-x={-Math.PI / 2} scale={GUN_S}>
        <Revolver t={f} rot={5} loaded={AFTER} swing={1 - shut} glow={glow} glowK={1 - 0.6 * shut} hit={f < save ? stop : f < death ? save + 20 : death + 12} />
      </group></group>
      {/* a dark slate on the durrie with the count of holes chalked on it */}
      <group position={slate} rotation-y={YAW - Math.PI / 2}>
        <mesh position={[0, 0.003, 0]} material={rm("slate", "#2b2e2d", 0.9, 0)} castShadow receiveShadow><boxGeometry args={[0.078, 0.006, 0.034]} /></mesh>
      </group>
      <ChalkMark at={[slate[0], slate[1] + 0.008, slate[2]]} yaw={YAW - Math.PI / 2} text={`${chambers} खाने`} k={slateK} w={0.07} />
    </RavineWorld>
  );
};
export default Payoff;
