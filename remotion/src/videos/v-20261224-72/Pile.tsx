// Pile: "हर चोट नया चूरा बनाती है, तो इसे ऊपर ले कौन जाता है?"
// Close at the bit face in its rock, the hammer still striking. "चोट": another strike: the bit jolts and new cracks run
// through the rock under it; "चूरा": a fresh heap of chips spills round the bit's buttons and climbs the gap; "ऊपर": the
// camera pulls back and tilts up the long dark hole, the pipe running up to a far speck of daylight; "कौन": down again
// at the bottom, the chips sitting in their heap under a big ?, the gap outside the pipe empty.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, Cracks, DeepWorld, DTH_SCALE, faceYaw, K, k01, motion, PackedGrit, QFace, RockFace, Shaft, ChipBurst, ChipHeap } from "./props";
import { Bottom, pistonAt, sinceStrike, strikes } from "./shots";

const Pile: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const chot = m.at("चोट", 15);
  const choora = m.at("चूरा", 28);
  const oopar = m.at("ऊपर", 70);
  const kaun = m.at("कौन", 82);
  const P = 13, s0 = chot - P * 2;           // strikes land on "चोट" and every P frames
  const piston = pistonAt(f, s0, P);
  const since = sinceStrike(f, s0, P);
  const lift = since < 6 ? 0.0025 * Math.sin((since / 6) * Math.PI) : 0;
  const spin = 0.11 * (f + 151);
  const hits = strikes(chot, P, p.beat.frames).filter((h) => f >= h && f < h + 26);
  const pose = camPath(f, [
    K(0, [2.2, 1.6, 4.6], [0, 0.7, 0], 40),
    K(choora - 2, [-1.9, 1.8, 4.3], [0, 0.9, 0], 40, 26),
    // pull back and tilt up the empty gap to the far speck of daylight, then settle back on the heap under the ?
    K(oopar - 2, [2.6, 7.0, 10.5], [0, 7.6, 0], 46, 16),
    K(kaun - 1, [2.2, 3.6, 8.4], [0, 1.6, 0], 44, 16),
  ], 22, 0, 111);
  const qAt: [number, number, number] = [0, 3.3 + 0.6 * (1 - k01(f, kaun, 8)), 1.3];
  return (
    <DeepWorld f={f} look={pose.look}>
      <CamNow pose={pose} />
      <group scale={DTH_SCALE}>
        <RockFace />
        <Shaft spin={spin} y1={2.6} />
        <Cracks k={0.7} />
        <Cracks k={k01(f, chot - 1, 18)} seed="ck2" />
        <PackedGrit heap={0.45 + 0.55 * k01(f, choora - 3, 16)} fill={0.14 * k01(f, choora, 24)} s={2.0} col="#6e655b" />
      </group>
      <ChipHeap k={0.35 + 0.65 * k01(f, choora - 4, 18)} />
      <Bottom piston={piston} spin={spin} air={0.7} t={f / 30} lift={lift} />
      {hits.map((h) => <group key={h}>{[-1, 1].map((sd) => <ChipBurst key={sd} f={f} at={[sd * 0.78, 0.1, 0.25]} hit={h} s={0.85} n={16} len={20} />)}</group>)}
      <QFace at={qAt} yaw={faceYaw(qAt, pose.pos)} k={k01(f, kaun, 8)} s={1.7} t={f} />
    </DeepWorld>
  );
};
export default Pile;
