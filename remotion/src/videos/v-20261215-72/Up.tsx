// Up: "छड़ ऊपर आती है, गेंद बैठ जाती है, और तेल ऊपर उठता है।"
// The camera rides with the plunger from where the down stroke left it: "छड़": the rod draws the plunger up; "गेंद"/"बैठ":
// one gentle push in as its ball drops back and seals the seat; "तेल": the whole column of oil above it moves up;
// "उठता": the camera eases up the tubing with the rising column (one pull back). The plunger stops mid-stroke and keeps
// rising in the next beat.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Field, PL_BOT, WELL, follow, k01, oil } from "./props";

export const UP_END = PL_BOT + 0.6;
/** where the camera ends, looking up the tubing with the column */
export const UP_VIEW = { y: -11.8, dist: 4.4 };

const Up: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rod = m.at("छड़", 4);
  const seat = m.at("बैठ", 40);
  const oilW = m.at("तेल", 60);
  const rise = m.at("उठता", 84);
  const len = Math.max(50, rise + 20 - rod);
  const py = (t: number) => PL_BOT + (UP_END - PL_BOT) * k01(t, rod, len);
  const lv = (t: number) => WELL.barrelTop + 0.8 + 3.2 * k01(t, oilW, Math.max(30, len - (oilW - rod)));
  const flow = oil(f, py, lv);
  const s1 = k01(f, seat - 6, 40), r = k01(f, rise, Math.max(20, m.end - rise));
  const y0 = py(f) + 0.6 - 0.3 * s1;
  const y = y0 * (1 - r) + UP_VIEW.y * r;
  const dist = (3.35 - 0.65 * s1) * (1 - r) + UP_VIEW.dist * r;
  return <Field f={f} pose={follow(f, y, dist, 42)} th={-Math.PI / 2} plungerY={py(f)} flow={flow} ghost={1} glowT={k01(f, seat, 8) * (1 - k01(f, rise, 20))} hit={seat} at={[4.2, -12, 0]} />;
};
export default Up;
