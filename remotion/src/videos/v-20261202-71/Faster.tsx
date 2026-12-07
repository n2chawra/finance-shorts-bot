// Faster: "अब हल्का रॉकेट, उसी आग से और तेज़ भागता है।"
// Frame 0 (medium): the core alone climbing, the two boosters dwindling far below; "उसी" (close): its two engines,
// the same flames pouring out; "तेज़": it pulls away faster, its smoke stretching; "भागता" (wide): the camera falls
// behind as it shoots up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Booster, CoreStack, Smoke } from "../../three/daylight/rocket";
import { Cam, camAt, Climb, look, k01 } from "./props";

const Faster: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const light = m.at("हल्का", 6);
  const same = m.at("उसी", 26);
  const fast = m.at("तेज़", 50);
  const run = m.at("भागता", 70);
  const go = f > fast ? 0.03 * (f - fast) * (f - fast) : 0;
  const drop = 60 + f * 1.2;
  const pose = look(camAt(f, [
    { at: 0, pos: [26, 4, 34], look: [0, 10, 0], fov: 42 },
    { at: light, pos: [24, 0, 30], look: [0, 0, 0], fov: 42 },
    { at: same, pos: [8, -6, 10], look: [0, -3, 0], fov: 44 },
    { at: fast, pos: [14, -4, 18], look: [0, 4 + go * 0.5, 0], fov: 44 },
    { at: run, pos: [40, -26, 56], look: [0, 10 + go * 0.4, 0], fov: 46 },
  ], 16), f);
  return (
    <Climb f={f} dark={0.65 + 0.1 * k01(f, fast, 40)} seaY={-320} clouds={-70} smoke={0}>
      <Cam pose={pose} />
      <group position={[0, go, 0]}>
        <CoreStack f={f} core={1} cryo={0} />
        <Smoke f={f} k={0.45} at={[0, -1, 0]} speed={1.4 + 2 * k01(f, fast, 30)} />
      </group>
      {[1, -1].map((s) => (
        <group key={s} position={[s * (9 + f * 0.08), -drop, -4]} rotation-z={-s * (1 + f * 0.01)}>
          <Booster f={f} side={s as 1 | -1} flame={0} />
        </group>
      ))}
    </Climb>
  );
};
export default Faster;
