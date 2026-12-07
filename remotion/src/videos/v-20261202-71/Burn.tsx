// Burn: "ईंधन जलता है, और टंकियाँ ख़ाली होती जाती हैं।"
// Frame 0 (medium): the glass rocket above the clouds on all its flames; "जलता" (close): down to the engines, fuel
// pouring into the flames; "टंकियाँ": up along the boosters; "ख़ाली": their fuel burns away from the bore outward;
// "जाती" (medium): the boosters stand hollow while the core's level keeps falling.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Rocket } from "../../three/daylight/rocket";
import { Cam, camAt, Climb, look, k01 } from "./props";

const Burn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const burns = m.at("जलता", 8);
  const tanks = m.at("टंकियाँ", 30);
  const empty = m.at("ख़ाली", 48);
  const go = m.at("जाती", 70);
  const burn = 0.15 + 0.85 * k01(f, empty - 10, Math.max(20, go - empty + 16));
  const level = 1 - 0.5 * k01(f, 0, go + 20);
  const pose = look(camAt(f, [
    { at: 0, pos: [26, 8, 32], look: [0, 10, 0], fov: 40 },
    { at: burns, pos: [12, -4, 14], look: [0, -2, 0], fov: 44 },
    { at: tanks, pos: [13, 6, 14], look: [3.75, 9, 0], fov: 44 },
    { at: empty, pos: [11, 12, 12], look: [3.75, 12, 0], fov: 44 },
    { at: go, pos: [24, 10, 30], look: [0, 11, 0], fov: 42 },
  ], 16), f);
  return (
    <Climb f={f} dark={0.25} seaY={-280} clouds={-80} smoke={0.5}>
      <Cam pose={pose} />
      <Rocket f={f} boost={1} core={1} glass={1} burn={burn} level={level} />
    </Climb>
  );
};
export default Burn;
