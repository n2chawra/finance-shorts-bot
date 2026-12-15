// Down: "छड़ नीचे जाती है, तो गेंद उठती है, और तेल पिस्टन के ऊपर आ जाता है।"
// Inside the see-through barrel, the camera riding down with the plunger: "नीचे": the plunger slides down through the oil;
// "गेंद"/"उठती": one push in as the oil lifts its ball off the seat; "तेल": oil streams up through the open seat (the
// simulated tracers pass it); "ऊपर": the camera eases back to show it gathered above the plunger. The plunger stops
// clear of the standing valve's cage.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Field, PL_BOT, PL_TOP, follow, k01, oil } from "./props";
import { WELL } from "./props";

const Down: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const down = m.at("नीचे", 6);
  const ball = m.at("गेंद", 30);
  const lift = m.at("उठती", 40);
  const above = m.at("ऊपर", 90);
  const len = Math.max(50, above + 12 - down);
  const py = (t: number) => PL_TOP - (PL_TOP - PL_BOT) * k01(t, down, len);
  const flow = oil(f, py, () => WELL.barrelTop + 0.8);
  const dist = 3.6 - 0.9 * k01(f, ball, 42) + 0.75 * k01(f, above, 40);
  const y = py(f) + 0.4 + 0.2 * k01(f, above, 40);
  return <Field f={f} pose={follow(f, y, dist, 42)} th={-Math.PI / 2} plungerY={py(f)} flow={flow} ghost={1} glowT={k01(f, ball, 8)} hit={lift} at={[4.2, -13, 0]} />;
};
export default Down;
