// Heavy: "पर ख़ाली टंकी भी भारी है, तो इंजन उसे क्यों ढोए?"
// Frame 0 (close): the hollow glass booster; "ख़ाली": the empty shell glints; "भारी" (medium): the glass turns back to
// heavy grey steel; "इंजन": down to the core's two engines burning beside the boosters; "ढोए" (close): the rocket
// shudders on, gaining speed more slowly with the dead shells.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Rocket } from "../../three/daylight/rocket";
import { Cam, camAt, Climb, look, k01 } from "./props";

const Heavy: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const empty = m.at("ख़ाली", 6);
  const heavy = m.at("भारी", 28);
  const eng = m.at("इंजन", 50);
  const carry = m.at("ढोए", 70);
  const steel = k01(f, heavy - 4, 16);
  const glass = 1 - steel;
  const strain = k01(f, carry - 6, 10);
  const shudder = strain * Math.sin(f * 3.3) * 0.08;
  const pose = look(camAt(f, [
    { at: 0, pos: [12, 12, 13], look: [3.75, 12, 0], fov: 44 },
    { at: empty, pos: [11, 16, 11], look: [3.75, 14, 0], fov: 44 },
    { at: heavy, pos: [24, 14, 26], look: [0, 12, 0], fov: 42 },
    { at: eng, pos: [10, -5, 12], look: [0, -2, 0], fov: 44 },
    { at: carry, pos: [9, -1, 11], look: [2, 0, 0], fov: 46 },
  ], 16), f);
  return (
    <Climb f={f} dark={0.35} seaY={-300} clouds={-120} smoke={0.5}>
      <Cam pose={pose} />
      <group position={[shudder, 0, 0]}>
        <Rocket f={f} boost={0.7 + 0.3 * Math.sin(f * 1.3)} core={1} glass={glass} burn={1} level={0.5} steel={steel} />
      </group>
    </Climb>
  );
};
export default Heavy;
