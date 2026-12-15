// Second: "नीचे की दूसरी गेंद, नया तेल अंदर लेती है, और गिरने नहीं देती।"
// Picking up from the up stroke, the plunger still rising: "दूसरी": the camera glides down to the standing valve's cage
// at the barrel's foot; "गेंद": its ball, lifted by the oil being drawn in, lights; "नया"/"अंदर": fresh oil seeps out of
// the sand and pours in under the plunger, filling the barrel; "गिरने": the plunger comes down, the second ball slams
// shut and the camera eases back to show the oil held.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Field, PL_TOP, WELL, follow, k01, oil } from "./props";
import { UP_END, UP_VIEW } from "./Up";

const Second: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const second = m.at("दूसरी", 8);
  const ball = m.at("गेंद", 24);
  const fresh = m.at("नया", 44);
  const fall = m.at("गिरने", 92);
  const py = (t: number) => UP_END + (PL_TOP - UP_END) * k01(t, 0, Math.max(30, fall - 4)) - 0.5 * k01(t, fall, 30);
  const flow = oil(f, py, (t) => WELL.barrelTop + 2 + 0.6 * k01(t, 0, 80));
  const d = k01(f, second - 10, 46), b = k01(f, fall, 36);
  const foot = WELL.barrelBot + 0.42;
  const y = UP_VIEW.y * (1 - d) + foot * d + 0.4 * b;
  const dist = UP_VIEW.dist * (1 - d) + 2.8 * d + 0.8 * b;
  return <Field f={f} pose={follow(f, y, dist, 42)} th={-Math.PI / 2} plungerY={py(f)} flow={flow} seep={k01(f, fresh, 10)} ghost={1} glowS={k01(f, ball, 8)} hit={fall} at={[4.2, -13, 0]} />;
};
export default Second;
