// Log: "साल की लकड़ी का एक मोटा लट्ठा, पहियों के ठीक आगे, चेन से उतरता है," (the answer)
// "साल" the heavy sal log hangs across the front of the wheels; "लट्ठा" close on its grain and iron straps; "चेन" the camera
// orbits to the chains as they run over their pulleys and the winch lets them out; "उतरता" the log comes down toward the sand.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Road, World, anc, k01, shot } from "./world";

/** the log across the chariot's front from the lane ahead; then close on its right end (iron straps, the rubber under it,
 * the wheel behind); then the chain from its sheave to the log, the crew at the winch, as it comes down */
const CAMS = {
  logFront: anc([2.4, 1.2, 5.55], [0.4, 0.5, 1], 6.4),
  logEnd: anc([4.1, 1.25, 5.6], [0.45, 0.45, 1], 5.6),
  chainsM: anc([3.6, 1.0, 5.5], [0.5, 0.35, 1], 5.6),
};
import { R1 } from "./under";

const Log: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const chain = m.at("चेन", 111);
  const roll = R1 + 0.4 + 0.15 * f / 30;
  // it hangs swaying a little on its chains, then the chains pay out and it comes down (eased, a small bounce at the end)
  const sway = 0.025 * Math.sin(f * 0.18) * (1 - k01(f, chain - 6, 10));
  const down = 0.75 * k01(f, chain - 6, 34);
  return (
    <World f={f} pose={shot(p, f, ["logFront", "logEnd", "chainsM"], [roll, 0, 0], 0.04, CAMS, 44)} hit={m.at("उतरता", -99)} shake={0.3}>
      <Road crew dust={false} ropes={false} t={17 + f / 30} roll={roll} pull={0.8} brake={0.1 + sway + down} />
    </World>
  );
};
export default Log;
