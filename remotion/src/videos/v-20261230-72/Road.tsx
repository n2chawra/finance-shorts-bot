// Road: "तो ब्रेक लगे कहाँ? पहिये पर नहीं, सड़क पर।"
// "ब्रेक" close on the whole, unclamped wheel; "पहिये" the camera pulls back from it; "सड़क" wide and low: the sand in front
// of the front wheels, and above it, now in full view, the heavy log hanging on its chains across the chariot's front.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Road as Grand, World, anc, k01, shot } from "./world";

/** the whole front right wheel; then pulled back to the front quarter (wheels and the log's end above the road); then
 * wide from the lane ahead: the log hanging across every front wheel, the open sand under it */
const CAMS = {
  wheelR: anc([4.3, 1.05, 3.8], [0.55, 0.16, 0.82], 7.6),
  frontQ: anc([3.0, 1.1, 5.0], [0.42, 0.22, 1], 6.4),
  roadAhead: anc([1.5, 0.8, 6.0], [0.42, 0.35, 1], 6.0),
};
import { R1 } from "./under";

const Road: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const roll = R1 + 0.25 + 0.15 * f / 30;
  const sadak = m.at("सड़क", 63);
  // on "सड़क" the log dips toward the road and swings back on its chains, then hangs ready
  const dip = 0.16 * k01(f, sadak - 4, 10) - 0.06 * Math.sin(Math.max(0, f - sadak - 6) * 0.3) * Math.exp(-Math.max(0, f - sadak - 6) / 18);
  return (
    <World f={f} pose={shot(p, f, ["wheelR", "frontQ", "roadAhead"], [roll, 0, 0], 0.05, CAMS, 44)} hit={sadak}>
      <Grand dust={false} ropes={false} t={14 + f / 30} roll={roll} pull={0.8} brake={0.04 + 0.03 * Math.sin(f * 0.2) + dip} />
    </World>
  );
};
export default Road;
