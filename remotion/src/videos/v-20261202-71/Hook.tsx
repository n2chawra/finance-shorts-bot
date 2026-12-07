// Hook: "इसरो का रॉकेट, हवा में दोनों हिस्से गिरा देता है।"
// Frame 0 (medium): beside the climbing rocket high over the sea, the boosters' flames dying and their joints flashing;
// "रॉकेट": the boosters swing out; "दोनों" (close): the widening gap at the joint; "गिरा" (wide): both tumble back
// toward the sea while the core climbs on its flame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Rocket } from "../../three/daylight/rocket";
import { Cam, camAt, Climb, look, HOOK0, k01 } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const isro = m.at("इसरो", 8);
  const rocket = m.at("रॉकेट", 22);
  const both = m.at("दोनों", 40);
  const fall = m.at("गिरा", 60);
  const boost = 0.5 * (1 - k01(f, 0, 10));
  const flash = k01(f, -2, 12);
  const sep = (f + 10) * 0.3;
  const pose = look(camAt(f, [
    HOOK0,
    { at: isro, pos: [30, -2, 38], look: [3, 0, 0], fov: 42 },
    { at: both, pos: [26, -12, 30], look: [5, -6, 0], fov: 42 },
    { at: fall, pos: [52, -26, 72], look: [0, -20, 0], fov: 46 },
  ], 18), f);
  return (
    <Climb f={f} dark={0.55} seaY={-300} smoke={0.4}>
      <Cam pose={pose} />
      <Rocket f={f} boost={boost} core={1} bSep={sep} flash={flash} />
    </Climb>
  );
};
export default Hook;
