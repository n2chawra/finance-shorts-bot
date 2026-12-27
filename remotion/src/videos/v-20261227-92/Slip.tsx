// Slip: "So one hair-thin root follows the damp into the gap, and thickens, prying it wider."
// Close on the leaking joint (no roots inside yet): "hair-thin" one fine white root tip creeps in from the left through
// the soil; "follows" it bends along the damp trail; "damp" the wet patch glows where it touches; "gap" it slides into
// the gap and curls inside the pipe; "thickens" pull back a little as it swells and branches inside; "prying" the gap
// opens wider and a bigger seep runs out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, FlowArrow, Stage, motion } from "../../flat/kit";
import { JointClose, closeCut } from "./props";

const Slip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const thin = m.at("hair-thin", 19), follows = m.at("follows", 41), damp = m.at("damp", 59), gap = m.at("gap", 76), thickens = m.at("thickens", 94), prying = m.at("prying", 111);
  const cut = closeCut(f, 0);
  const creep = 0.06 + 0.3 * m.lerp([thin, follows], [0, 1]) + 0.36 * m.lerp([follows, damp + 6], [0, 1]) + 0.28 * m.lerp([damp + 6, gap + 8], [0, 1]);
  const swell = m.lerp([thickens, thickens + 18], [0, 1]);
  const z = 1.04 - 0.12 * m.lerp([thickens, thickens + 22], [0, 1]);
  return (
    <Stage p={p} bg="#8a6040">
      <Alive x={540} y={860} hit={prying}><JointClose t={f} k={0.12 * m.lerp([gap, gap + 12], [0, 1]) + 0.3 * swell} tip={0} thin={creep} thick={swell} trail={m.lerp([follows - 4, damp], [0, 1])}
        gap={0.4 + 0.55 * m.lerp([prying, prying + 14], [0, 1])} drip={0.5 + 0.5 * m.lerp([prying, prying + 8], [0, 1])} damp={0.9}
        dampGlow={m.lerp([damp, damp + 8], [0, 1]) * (1 - m.lerp([gap + 6, gap + 20], [0, 1]))} glow={m.pulse(gap + 4, 10) + 0.8 * m.pulse(prying + 6, 10)} flow={0.6} z={z * cut.punch} /></Alive>
      {/* the swelling root pries the joint apart: the two lengths pushed away from each other */}
      <FlowArrow from={[470, 520]} to={[300, 532]} k={m.lerp([prying, prying + 8], [0, 1])} width={34} color="#ffd84a" hit={prying + 10} />
      <FlowArrow from={[600, 510]} to={[770, 498]} k={m.lerp([prying, prying + 8], [0, 1])} width={34} color="#ffd84a" hit={prying + 10} />
      <Flash k={cut.flash} />
    </Stage>
  );
};
export default Slip;
