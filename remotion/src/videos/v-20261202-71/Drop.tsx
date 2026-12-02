// Drop: "इसलिए ख़ाली होते ही, दोनों बूस्टर अलग हो जाते हैं।"
// Frame 0 (wide): the rocket from below and behind, the sky turning dark blue; "इसलिए": the booster flames die, the
// core's keep burning; "होते": across to a booster's lower joint; "बूस्टर" (close): the joints flash and the boosters
// are pushed out; "अलग" (wide): both fall away and the lighter core leaps ahead.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Rocket } from "../../three/daylight/rocket";
import { Cam, camAt, Climb, look, k01 } from "./props";

const Drop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const so = m.at("इसलिए", 6);
  const become = m.at("होते", 24);
  const boo = m.at("बूस्टर", 44);
  const apart = m.at("अलग", 64);
  const boost = 1 - k01(f, so, 14);
  const flash = k01(f, boo - 2, 10);
  const sep = f >= boo ? f - boo : -1;
  const leap = apart > 0 && f > apart ? 0.02 * (f - apart) * (f - apart) : 0;
  const pose = look(camAt(f, [
    { at: 0, pos: [28, -26, 34], look: [0, 10, 0], fov: 42 },
    { at: become, pos: [10, 0, 12], look: [3, 3, 0], fov: 44 },
    { at: boo, pos: [9, 3, 11], look: [2.5, 4, 0], fov: 44 },
    { at: apart, pos: [36, -30, 52], look: [0, 4 + leap * 0.5, 0], fov: 44 },
  ], 16), f);
  return (
    <Climb f={f} dark={0.6} seaY={-320} smoke={0.3}>
      <Cam pose={pose} />
      <group position={[0, leap, 0]}>
        <Rocket f={f} boost={boost} core={1} bSep={sep >= 0 ? sep + leap * 0.0 : -1} flash={flash} />
      </group>
    </Climb>
  );
};
export default Drop;
