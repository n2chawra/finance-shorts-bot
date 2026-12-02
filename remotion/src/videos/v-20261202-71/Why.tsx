// Why: "इतने बड़े हिस्से, ये आसमान में क्यों फेंक देता है?"
// The camera falls with one booster: "बड़े" (wide) the whole booster tumbling, as long as a building; "हिस्से"
// (medium) its open base turns past the lens; "आसमान" the camera tilts up to the core climbing away on its flame;
// "फेंक" (wide) the second booster drops past, trailing smoke.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Booster, CoreStack, Smoke } from "../../three/daylight/rocket";
import { Cam, camAt, Climb, look, k01 } from "./props";

const Why: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const big = m.at("बड़े", 8);
  const part = m.at("हिस्से", 24);
  const sky = m.at("आसमान", 44);
  const thr = m.at("फेंक", 66);
  // the core climbs away from the falling booster (camera falls with the booster at the origin)
  const up = 10 + 0.6 * f + 0.004 * f * f;
  const spin = 0.5 + f * 0.012;
  const other = 18 + f * 0.25;
  const pose = look(camAt(f, [
    { at: 0, pos: [30, 16, 34], look: [0, 11, 0], fov: 42 },
    { at: big, pos: [26, 6, 28], look: [0, 9, 0], fov: 42 },
    { at: part, pos: [12, -2, 14], look: [0, 3, 0], fov: 44 },
    { at: sky, pos: [16, 2, 26], look: [-6, up * 0.6 + 12, 0], fov: 44 },
    { at: thr, pos: [30, -6, 44], look: [-10, 14, 0], fov: 44 },
  ], 18), f);
  return (
    <Climb f={f} dark={0.55} seaY={-300} smoke={0}>
      <Cam pose={pose} />
      <group rotation-z={spin} rotation-x={0.3 + f * 0.004} position={[0, 12, 0]}>
        <group position={[0, -12, 0]}><Booster f={f} side={1} flame={0} /></group>
      </group>
      <group position={[-12, up, -6]}>
        <CoreStack f={f} core={1} cryo={0} />
        <Smoke f={f} k={0.4} at={[0, -1, 0]} speed={1.4} />
      </group>
      <group position={[-16 - f * 0.05, up - other - 30 * k01(f, thr - 20, 30), -10]} rotation-z={-0.9 - f * 0.01}>
        <Booster f={f} side={-1} flame={0} />
      </group>
    </Climb>
  );
};
export default Why;
