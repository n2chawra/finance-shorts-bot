// Down: "पर उतरते वक़्त भरी मालगाड़ी ख़ुद भागती है, तो उसे रोके कौन?"
// Cut to the ghat from low down the line, looking up the slope under the cliff. "उतरते": a goods train loaded with
// iron ore comes down from the top of the slope toward the camera, headlights on. "मालगाड़ी": the camera rides beside
// the heaped ore wagons, all tilted downhill. "भागती": the wagons press forward on each other, the couplers squeezing
// shut joint by joint, and the train gathers speed down the grade (turn). "रोके": the wagons surge on again, ore dust
// shaking up off the heaps as they rush past.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DOWN_LOCOS, GhatSet, GhatTrain, GhatWorld, Spray, beatCam, downhill, gw, k01, kick, layout, shake, shift } from "./ghatset";

const VS = downhill(DOWN_LOCOS, 16).map((v) => (v.k === "loco" ? { ...v, smoke: 0.2 } : v));
const RIDE = DOWN_LOCOS + 1;

const Down: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const ut = m.at("उतरते", 11);
  const ml = Math.max(m.at("मालगाड़ी", 35), ut + 10);
  const bh = Math.max(m.at("भागती", 51), ml + 8);
  const rk = Math.max(m.at("रोके", 80), bh + 10);
  // metres run downhill: a steady roll, then gathering speed from "भागती"
  const runAt = (ff: number) => { const s = ff / 30, a = Math.max(0, ff - bh) / 30; return 3.2 * s + 3.4 * a * a; };
  const run = runAt(f);
  // the engines are already in frame on the first frame, nosing down the slope toward the camera
  const H0 = 104;
  const head = H0 - run;
  const squeeze = Math.min(1, k01(f, bh, 20) + 0.6 * kick(f, rk, 16));
  const gap = (i: number) => (i >= DOWN_LOCOS ? -0.16 * squeeze * Math.min(1, Math.max(0, (f - bh - (i - DOWN_LOCOS) * 1.2) / 6)) : 0);
  const at = layout(head, VS, -1, gap);
  const rideAt = (ff: number) => layout(H0 - runAt(ff), VS, -1)[RIDE]!;
  const anchors = {
    // low down the line looking up the slope: the five engines coming down at the head of the heaped wagons
    slope: { look: gw([96, 3, 0.5]), dir: [-1, 0.2, 0.42] as [number, number, number], d: 20 },
    // from beside the line looking down the slope after the heaped wagons: they run away from the camera, faster and faster
    beside: { look: gw([rideAt(ml) - 12, 2.4, 0]), dir: [1, 0.3, 0.22] as [number, number, number], d: 20 },
  };
  let pose = beatCam(p, ["slope", "beside!", "beside"], anchors);
  // rides with the wagons until "भागती", then holds while the train runs away from it, gathering speed
  if (f > ml) pose = shift(pose, gw([rideAt(Math.min(f, bh)) - rideAt(ml), 0, 0]));
  pose = shake(pose, f, squeeze * 0.6, 0.03);
  return (
    <GhatWorld f={f} pose={pose}>
      <GhatSet t={t}>
        <GhatTrain vs={VS} at={at} dir={-1} travel={-run} t={t} hit={bh} />
        {/* "रोके": ore dust shaken up off the heaps of the wagons rushing past */}
        {[RIDE - 1, RIDE, RIDE + 1].map((i) => (
          <Spray key={i} at={[at[i]!, 3.6, 0]} t={t} k={0.8 * k01(f, rk - 4, 8)} r={2.2} n={10} seed={`dd${i}`} color="#9b6a4a" alpha={0.6} hit={rk} />
        ))}
      </GhatSet>
    </GhatWorld>
  );
};
export default Down;
