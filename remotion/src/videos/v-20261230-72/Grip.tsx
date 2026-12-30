// Grip: "जिसकी रबर ख़ास ढंग से कटी है, कि सड़क को जकड़ ले,"
// "रबर" close on the black rubber face under the log as it comes the last few centimetres down; "कटी" extreme on its cut
// grooves; "जकड़" it meets the sand, squashes and grips, and sand sprays from under it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bounce, LOG_AT, Road, SandSpray, World, anc, k01, kick, onRath, shot } from "./world";

/** low in front of the log's right half: the rubber strips under it with the wheel behind; then closer on their chevron
 * cuts; then back to the whole front as the log meets the sand and grips */
const CAMS = {
  rubberC: anc([3.4, 0.5, 5.6], [0.75, 0.2, 1], 7.2),
  cuts: anc([3.9, 0.34, 5.7], [0.7, 0.1, 1], 6.4),
  gripM: anc([2.8, 0.6, 5.4], [0.6, 0.45, 1], 7.6),
};
import { R1 } from "./under";

const Grip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const jak = m.at("जकड़", 60);
  const roll = R1 + 0.55 + 0.12 * Math.min(f, jak + 10) / 30;
  const at = LOG_AT(roll, 1);
  return (
    <World f={f} pose={shot(p, f, ["rubberC", "cuts", "gripM"], [roll, 0, 0], 0.04, CAMS, 44)} hit={jak}>
      <Road dust={false} ropes={false} t={20 + f / 30} roll={roll} pull={0.8} brake={0.85 + 0.15 * k01(f, jak - 8, 10) + 0.03 * kick(f, jak + 2, 10)}>
        <Bounce at={onRath(3.4, 0.5, 7.4, roll)} power={1.2} />
        <SandSpray at={[at[0] + 0.3, at[1] - 0.1, at[2]]} t={f >= jak ? (f - jak) / 30 : -1} />
        <SandSpray at={[at[0] + 0.45, at[1] - 0.15, at[2]]} t={f >= jak + 6 ? (f - jak - 6) / 30 : -1} count={40} push={[2.2, 1.2, 0]} seed={44} />
      </Road>
    </World>
  );
};
export default Grip;
