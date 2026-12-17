// Squeeze: "वाल्व बंद, पिस्टन ऊपर आकर उसे कसकर दबाता है, सबसे भारी काम।"
// The whole cylinder and crank in frame, full of blue charge. "वाल्व": the intake valve snaps shut (a small jolt). "पिस्टन":
// the piston starts up. "ऊपर": it rises and the beads crowd together. "कसकर": the camera eases in on the head: the beads are
// packed into a thin bright layer under the plug. "सबसे": the camera eases back: the piston crawls the last bit, the crank
// straining (it slows), the fins warming with the work.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BenchWorld, camAt, k01 } from "./props";

const Squeeze: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const valve = m.at("वाल्व", 8);
  const pist = m.at("पिस्टन", 30);
  const tight = m.at("कसकर", 70);
  const most = m.at("सबसे", 100);
  const pose = camAt(f, [
    { at: 0, pos: [-0.75, 2.05, 1.7], look: [0, 1.75, -0.6], fov: 36 },
    { at: tight, pos: [0.3, 2.0, 1.05], look: [0, 1.98, -0.6], fov: 34 },
    { at: most, pos: [0.65, 1.8, 2.0], look: [0, 1.7, -0.6], fov: 38 },
  ], 26);
  // the compression stroke: fast at first, then slowing as the squeeze gets harder
  const t = Math.min(1, Math.max(0, (f - pist) / Math.max(30, m.end - pist - 4)));
  const th = Math.PI * (1 + 0.98 * (1 - Math.pow(1 - t, 2.2)));
  return <BenchWorld f={f} pose={pose} th={th} hit={valve} heat={0.35 * k01(f, most, 14)} focus={[0, 1.98, -0.55]} />;
};
export default Squeeze;
