// Crack: "पहली मुश्किल: पहिया लकड़ी का है, उसे कसकर जकड़ो, तो वो बचे कैसे?" (the turn: the second problem, as a what-if)
// "पहिया" close on a wooden front wheel turning, its iron rim grinding over the sand; "जकड़ो" what-if: a steel clamp bites
// the rim hard (turn); "बचे" extreme: cracks run up the spokes and splinters jump; in the last half second the what-if
// runs back: the clamp lets go and the cracks close.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { FRONT_WHEEL, Road, SandSpray, World, anc, k01, shot } from "./world";
import { Clamp, Crack as Cracks, R1 } from "./under";

/** from the lane in front of the front right outer wheel: the whole wheel; then its front-low rim where the clamp bites;
 * then the spokes above it where the cracks run */
const WHEEL = {
  wheelM: anc([4.4, 1.0, 3.9], [0.44, 0.14, 0.89], 3.9),
  bite: anc([4.4, 0.3, 4.3], [0.5, 0.22, 0.86], 6.2),
  spokes: anc([4.4, 0.8, 4.15], [0.5, 0.16, 0.86], 5.4),
};

const Crack: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const jak = m.at("जकड़ो", 40);
  const bache = m.at("बचे", 70);
  const back = 1 - k01(f, m.end - 14, 12);
  const roll = R1 + 0.25 * Math.min(f, jak) / 30;
  return (
    <World f={f} pose={shot(p, f, ["wheelM", "bite", "spokes"], [roll, 0, 0], 0.04, WHEEL, 48)} hit={jak} shake={0.5}>
      <Road dust={false} ropes={false} t={11 + f / 30} roll={roll} pull={0.8}>
        <SandSpray at={[FRONT_WHEEL(roll)[0] + 0.35, FRONT_WHEEL(roll)[1] - 1.0, FRONT_WHEEL(roll)[2]]} t={f >= jak ? (f - jak) / 30 : -1} area={[0.3, 0.05, 0.4]} count={34} push={[2.6, 1.6, -0.4]} seed={31} />
        <Clamp k={k01(f, jak - 4, 8) * back} roll={roll} />
        <Cracks k={k01(f, bache - 6, 18) * back} t={back > 0.5 && f >= bache ? (f - bache) / 30 : -1} roll={roll} />
      </Road>
    </World>
  );
};
export default Crack;
