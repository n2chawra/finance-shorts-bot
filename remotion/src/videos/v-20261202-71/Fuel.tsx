// Fuel: "इसमें ज़्यादातर वज़न ईंधन का है, जो टंकियों में भरा है।"
// Frame 0 (medium): the rocket rising off the coast on its two booster flames; "ज़्यादातर": its skin turns to glass;
// "ईंधन" (close): the brown solid fuel filling a booster; "टंकियों": up the core to its two tanks; "भरा" (medium):
// the blue liquid full to the top, sloshing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Rocket } from "../../three/daylight/rocket";
import { Cam, camAt, Climb, look, k01 } from "./props";

const Fuel: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const most = m.at("ज़्यादातर", 10);
  const fuel = m.at("ईंधन", 34);
  const tanks = m.at("टंकियों", 60);
  const full = m.at("भरा", 84);
  const glass = k01(f, most, 18);
  const level = 0.4 + 0.6 * k01(f, tanks - 6, 22) + 0.015 * Math.sin(f * 0.4);
  const pose = look(camAt(f, [
    { at: 0, pos: [34, 6, 44], look: [0, 12, 0], fov: 40 },
    { at: fuel, pos: [12, 8, 13], look: [3.75, 10, 0], fov: 42 },
    { at: tanks, pos: [7, 14, 15], look: [0, 14, 0], fov: 44 },
    { at: full, pos: [22, 14, 30], look: [0, 13, 0], fov: 42 },
  ], 18), f);
  return (
    <Climb f={f} dark={0} seaY={-150} clouds={-60} smoke={0.7}>
      <Cam pose={pose} />
      <Rocket f={f} boost={1} core={0} glass={glass} burn={0} level={Math.min(1, level)} />
    </Climb>
  );
};
export default Fuel;
