// Hook: "जगन्नाथ के रथ के पहियों में, ब्रेक ही नहीं।"
// Frame 0 (first_ten.frame0, from 'crowd'): low and close at Nandighosha's front wheel rolling over the sand toward the
// pullers' feet, nothing on the hub, for under a second. Then "जगन्नाथ" the camera rises on the chariot towering over the
// Bada Danda, rolling (acts); "पहियों" it drops to the wooden wheels turning in the sand; "ब्रेक" the bare hub; "नहीं" the
// hub turns past, nothing on it, the wheel rolling on toward the feet ahead. The chariot keeps rolling all through.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Road, World, anc, poseOf, shot } from "./world";

/** the front right pair of wheels whole, from the lane in front of them: the bare hub, nothing on it */
const WHEEL = {
  wheelHook: anc([4.3, 1.05, 3.6], [0.55, 0.16, 0.82], 8.2),
  /** frame 0 (first_ten.frame0): close beside the front-right wheel at its hub, the iron rim grinding over the sand, nothing
 * on the hub; framed so the brake log ahead of the wheels stays out of the picture */
  flashUp: anc([4.45, 0.55, 4.2], [1, 0.0, -0.36], 2.3),
};

export const rollAt = (sec: number) => 0.9 * sec;
const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 2 + f / 30;
  const roll = rollAt(f / 30);
  const cut = Math.max(14, Math.min(26, m.at("रथ", 22) - 3));
  if (f < cut) {
    const a = poseOf(WHEEL.flashUp, 1), k = f / cut;
    return (
      <World f={f} pose={{ pos: [a.pos[0] + roll - 0.6 * k, a.pos[1], a.pos[2]], look: [a.look[0] + roll, a.look[1], a.look[2]], fov: 40 }}>
        <Road t={t} roll={roll} pull={0.7} />
      </World>
    );
  }
  return (
    <World f={f} pose={shot(p, f, ["flashUp", "rath", "wheelHook"], [roll, 0, 0], 0.08, WHEEL)} hit={m.at("ब्रेक", -99)}>
      <Road t={t} roll={roll} pull={0.7} />
    </World>
  );
};
export default Hook;
