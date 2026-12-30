// Flip: "पलटती है, दूसरी तरफ़ सिकती है,"  The same oven (match), at the far end of the top tier. "पलटती": the roti the
// camera rode with reaches the end and tips over the curved flip guide onto the tier below, its browned side now down.
// "दूसरी": it runs back the other way over the flames and its other side browns.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BrowningRoti, LangarWorld, RL, k01, rotiPath, type V3 } from "./langarset";
import { Kitchen, poseOf } from "./shots";

const V = 0.34;

const Flip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 44 + f / 30;
  const lt = 70 + f / 30;
  const pal = m.at("पलटती", 4);
  const dusri = Math.max(m.at("दूसरी", 40), pal + 12);
  // the hero roti enters the flip on "पलटती" (the top tier ends at RL.turnX[1]: 4.1 m along the path from the cutter);
  // it rides half a gap between the line's own rotis: snap its start to that offset
  const s0 = 4.1 - 0.02 - V * (pal / 30);
  const n = Math.round((s0 - V * (lt - f / 30) - RL.gap / 2) / RL.gap);
  const s = V * lt + RL.gap / 2 + n * RL.gap;
  const pr = rotiPath(s) ?? { x: RL.turnX[1], y: RL.tiers[1], rz: -Math.PI, stage: 2 };
  const at: V3 = [pr.x, pr.y + (pr.rz < -3 ? 0.012 : 0.004), RL.lanes[2]];
  // the frame it lands on the lower tier, flipped
  const land = Math.round(pal + ((Math.PI * (RL.tiers[0] - RL.tiers[1])) / 2 + 0.02) / V * 30);
  // the camera follows the roti round the flip (part of the way), so the turn-over is big in the frame
  // close beside the roti and riding with it over the flip guide and back along the tier below (the look eased so the
  // turn reads as one smooth arc)
  const pose = poseOf({ look: [at[0], at[1] + (at[1] < 1.1 ? 0.004 : 0.02), 0.3], dir: [-0.35, 0.3, 1], d: 0.8 - 0.1 * k01(f, dusri, 30) }, 1);
  return (
    <LangarWorld f={f} pose={pose} focus={at}>
      <Kitchen t={t} lt={lt} rows={false} station={false} line={{ cut: 1, puff: 1, speed: V, fill: 0.85 }}>
        <BrowningRoti at={at} rz={pr.rz} a={0.92} b={0.9 * k01(f, dusri - 2, 30)} yaw={1.1} s={1.35} f={f} hit={land} />
      </Kitchen>
    </LangarWorld>
  );
};
export default Flip;
