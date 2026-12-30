// Stop: "{fact5} से भारी रथ रुक जाता है, और पहिया साबुत।"
// "रुक" the chariot shudders and stops against the log, the rubber squashed, a painted board on its side carrying its
// weight (params.fig.weight); "पहिया" close: the front wheel stands just behind
// the log; "साबुत" extreme, the camera searches its spokes and rim: not one crack.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bounce, LOG_AT, Road, SandSpray, Tally, World, anc, k01, kick, onRath, shot } from "./world";

/** the front right quarter from the lane: the log down on the sand, the wheel, the chariot towering, the weight board on
 * its post; then the whole wheel just behind the log; then closer on the same spokes and rim the clamp cracked: whole */
const CAMS = {
  stopSide: anc([1.8, 1.7, 5.5], [0.4, 0.3, 1], 8.5),
  wheelStop: anc([4.4, 0.95, 4.5], [0.5, 0.18, 0.86], 7.4),
  rimWhole: anc([4.4, 0.8, 4.15], [0.5, 0.16, 0.86], 9.6),
};
import { R1 } from "./under";

const Stop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ruk = m.at("रुक", 6);
  // still sliding on the log, it grinds the last 35 cm and stops dead on "रुक": a jolt forward and back
  const roll = R1 + 0.88 + 0.35 * k01(f, 0, ruk) + 0.09 * kick(f, ruk, 14);
  const fig = (p.beat.params as { fig?: { weight?: string } }).fig ?? {};
  return (
    <World f={f} pose={shot(p, f, ["stopSide", "wheelStop", "rimWhole"], [roll, 0, 0], 0.04, CAMS, 44)} hit={ruk}>
      <Road dust={false} ropes={false} t={23 + f / 30} roll={roll} pull={0.5} brake={1}>
        <Tally at={onRath(6.4, 0, 1.2, R1 + 1.0)} yaw={1.2} w={1.3} label="वज़न, इससे भी ज़्यादा" value={fig.weight ?? ""} k={k01(f, ruk + 16, 12)} f={f} hit={ruk + 16} />
        <Bounce at={onRath(3.2, 0.6, 8.2, roll)} />
        <SandSpray at={[LOG_AT(roll, 1)[0] + 0.4, LOG_AT(roll, 1)[1] - 0.15, LOG_AT(roll, 1)[2]]} t={f >= ruk ? (f - ruk) / 30 : -1} count={50} push={[1.8, 1.0, 0]} seed={52} />
      </Road>
    </World>
  );
};
export default Stop;
