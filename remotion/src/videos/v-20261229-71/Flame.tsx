// Flame: "इसलिए रोटी भी रुकती नहीं, लौ पर चलते-चलते सिकती है,"  A plain cut inside the oven (its doors lifted): the top
// tier's slatted hot plates carrying the raw rotis along over the rows of gas burners; the camera rides along with one
// roti. "रुकती": the rotis slide on without stopping. "लौ": the blue flames under the plates flare up. "सिकती": brown
// spots spread over the roti the camera rides with as it moves along (acts).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BrowningRoti, HeatGlow, LangarWorld, RL, heroS, k01, rotiPath, type V3 } from "./langarset";
import { Kitchen, poseOf } from "./shots";
import { FlameRow } from "./plusset";

const V = 0.22;

const Flame: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 40 + f / 30;
  const lt = 60 + f / 30;
  const lau = m.at("लौ", 30);
  const sik = Math.max(m.at("सिकती", 60), lau + 10);
  // the hero roti on the top tier, half a gap between the line's own rotis in the front lane
  const s = heroS(lt, 60, 2.1, V);
  const pose0 = rotiPath(s) ?? { x: 0, y: RL.tiers[0], rz: 0, stage: 1 };
  const at: V3 = [pose0.x, pose0.y + 0.004, RL.lanes[2]];
  // close and above the roti, riding with it (it never stops): a slow push over the beat
  const kk = k01(f, 0, m.end);
  const pose = poseOf({ look: [at[0], at[1], 0.3], dir: [0.3, 0.3, 1], d: 0.78 - 0.16 * kk }, 1);
  const flame = 0.65 + 0.35 * k01(f, lau, 8);
  return (
    <LangarWorld f={f} pose={pose} focus={at}>
      <Kitchen t={t} lt={lt} rows={false} station={false} line={{ cut: 1, puff: 1, flame, speed: V, fill: 0.85 }}>
        <BrowningRoti at={at} rz={pose0.rz} a={k01(f, Math.min(sik - 4, lau + 4), 34)} b={0} yaw={1.1} s={1.3} f={f} hit={sik} />
        <HeatGlow at={[at[0], RL.tiers[0] - 0.15, 0.3]} f={f} hit={lau} k={0.6} color="#9ec4ff" />
        {/* the burners' blue flames licking up at the front edge of the plates, flaring on "लौ" */}
        <FlameRow x0={at[0] - 0.45} x1={at[0] + 0.45} y={RL.tiers[0] - 0.04} z={0.565} t={t} k={k01(f, lau, 8) * (1 - 0.4 * k01(f, lau + 20, 20))} />
      </Kitchen>
    </LangarWorld>
  );
};
export default Flame;
