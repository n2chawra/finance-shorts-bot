// Crowd: "भीड़ की ओर {fact6} तक, जब तक एक रिटायर्ड इंजीनियर से रहा न गया।" (the promise)
// "भीड़" the camera pulls back: the front wheel rolls toward the pullers' feet ahead, a painted mark in the sand where it
// passed, the gap almost gone, and a board in the front row carries how far it rolled on (params.fig.slide); "इंजीनियर" close
// on an older man in spectacles at the bamboo railing, notebook in hand (a cartoon figure, no likeness); "रहा" he looks from
// the wheel to the ropes and starts sketching. The gap stays open on screen.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Engineer, Road, Tally, World, anc, k01, onRath, shot, type V3 } from "./world";
import { rollAt } from "./Hook";
import { SLIP_T0 } from "./Slip";

export const ENG = (roll = 0) => onRath(-5.95, 0, 7.4, roll);
/** the chariot's front from the lane ahead of it, low then pulled back over both railings' crowds; then from the lane
 * beside the front row: the engineer at the railing on the left, the front wheel looming behind him on the right */
const CAMS = {
  ahead: anc([0.4, 2.6, 6.0], [0.3, 0.15, 1], 10),
  sideHigh: anc([-5.2, 1.0, 2.4], [-0.3, 0.55, 1], 6),
  engRail: anc([-5.5, 1.35, 6.6], [0.4, 0.3, 4.2], 9.0),
};
/** a lime line across the lane where the front wheels stood when the pullers took hold (metres along the chariot) */
const LimeLine: React.FC<{ z: number; k: number }> = ({ z, k }) => {
  const q = onRath(0, 0, z);
  return k <= 0.01 ? null : (
    <mesh position={[q[0], q[1] + 0.015, 0]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[0.22, 12.6 * k]} /><meshStandardMaterial color="#f4f1e6" roughness={0.95} />
    </mesh>
  );
};
const Crowd: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { slide?: string } }).fig ?? {};
  const jab = m.at("जब", 60);
  const roll = rollAt(SLIP_T0 + 2.6) + 0.3 * Math.min(f, jab) / 30;
  const tak = m.at("तक", 30);
  const rah = m.at("रहा", 90);
  const r0 = rollAt(SLIP_T0 + 2.6);
  const tallyAt: V3 = onRath(-6.55, 0, 0.85, r0);
  return (
    <World f={f} pose={shot(p, f, ["ahead", "sideHigh", "engRail"], [roll, 0, 0], 0.05, CAMS, 44)} hit={tak}>
      <Road ropes={false} t={8 + f / 30} roll={roll} pull={0.8} hold={0.9}>
        <LimeLine z={3.9 + r0 - 3.05} k={1} />
        <Tally at={tallyAt} yaw={1.43} w={2.2} label="आगे सरका" value={fig.slide ?? ""} k={k01(f, tak - 6, 12)} f={f} hit={tak} />
        <Engineer at={ENG(0)} yaw={2.5 - 0.3 * k01(f, rah, 14)} write={k01(f, rah + 6, 10)} lift={k01(f, m.at("इंजीनियर", 80), 14)} f={f} />
      </Road>
    </World>
  );
};
export default Crowd;
