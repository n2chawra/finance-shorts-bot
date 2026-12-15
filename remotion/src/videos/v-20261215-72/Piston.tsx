// Piston: "छड़ के सिरे पर पिस्टन है, उसकी स्टील की गेंद ही असली राज़ है।"
// The bottom of the well: "छड़": the rod string draws the plunger up the barrel (it rides with the rod, eased); "पिस्टन":
// the barrel turns see-through round the plunger as the camera pushes in once; "स्टील": the plunger's ball lights;
// "गेंद": a second, gentle push onto the steel ball sitting in its seat. The camera rides with the plunger, so it never
// jumps between spots.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Field, WELL, PL_TOP, follow, k01 } from "./props";

const Piston: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rod = m.at("छड़", 4);
  const piston = m.at("पिस्टन", 26);
  const steel = m.at("स्टील", 52);
  const ball = m.at("गेंद", 66);
  // the plunger rises with the rod and lands at the top of its stroke, where the next beat's down stroke starts
  const py = PL_TOP - 0.45 + 0.45 * k01(f, rod, 54);
  const a = k01(f, piston - 6, 52), b = k01(f, ball - 4, 48);
  const y = -12.25 * (1 - a) + (py + 0.42) * a - 0.18 * b;
  const dist = 4.9 - 1.5 * a - 0.7 * b;
  return <Field f={f} pose={follow(f, y, dist, 42)} th={-Math.PI / 2} plungerY={py} level={WELL.barrelTop + 0.8} ghost={k01(f, piston, 16)} glowT={k01(f, steel, 10)} hit={ball} at={[4.2, -12, 0]} />;
};
export default Piston;
