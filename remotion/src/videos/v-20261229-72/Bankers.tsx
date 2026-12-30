// Bankers: "तो पीछे {fact4} इंजन जुड़कर, पूरी ट्रेन ऊपर धकेलते हैं।"
// The rear of the climbing train at the foot of the ghat: the last empty wagon, the cliff above, the forest below.
// "पीछे": behind it the banker engines (as many as the figure says) roll up the line one after another, coupled
// together. "जुड़कर": close on the last wagon's coupler: the first banker's coupler meets it and locks with a jolt that
// runs through the train. "धकेलते": every banker throttles up, exhaust bursting from each stack, and the whole train
// starts moving up the slope (acts).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { GhatSet, GhatTrain, GhatWorld, UPHILL, beatCam, countOf, gw, k01, kick, layout, locos, shake, trainLen, type Veh } from "./ghatset";

type Fig = { n?: string };
/** the last wagon's rear coupler when the bankers meet it */
const X_R = 40;

const Bankers: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const fig = ((p.beat.params as { fig?: Fig }).fig ?? {}) as Fig;
  const n = countOf(fig.n, 3);
  const pc = m.at("पीछे", 9);
  const jd = Math.max(m.at("जुड़कर", 33), pc + 12);
  const dk = Math.max(m.at("धकेलते", 65), jd + 12);
  const front = UPHILL.slice(0, 6);
  const go = Math.max(0, f - dk) / 30;
  const moved = 0.35 * go * go;
  const head = X_R + trainLen(front) + moved;
  const power = k01(f, dk, 8);
  const vs: Veh[] = [...front, ...locos(n, { smoke: 0.3 + 0.7 * power })];
  // the bankers roll up from well back, the gap to the last wagon closing to nothing on "जुड़कर"
  const gap = (i: number) => (i === front.length - 1 ? 16 * (1 - k01(f, pc - 9, jd - pc + 9)) : 0);
  const at = layout(head, vs, 1, gap);
  const jolt = kick(f, jd, 10);
  const anchors = {
    // the last wagon on the right, the bankers rolling up the line toward it on the left, all three in frame
    rear: { look: gw([X_R - 22, 2.6, 0]), dir: [-1, 0.24, 0.34] as [number, number, number], d: 30 },
    // the last wagon's end and the first banker's nose meeting, both whole enough to name
    coupler: { look: gw([X_R - 1, 1.8, 0.2]), dir: [0.4, 0.22, 1] as [number, number, number], d: 20 },
    // the bankers and the wagons ahead of them, exhaust bursting as they shove (held, not flung wide)
    wide: { look: gw([X_R - 16, 2.8, 0]), dir: [-0.85, 0.36, 0.8] as [number, number, number], d: 20 },
  };
  const pose = shake(beatCam(p, ["rear", "coupler", "wide"], anchors), f, 0.5 * jolt + 0.25 * kick(f, dk, 14), 0.03);
  const bankerTravel = at[front.length]! - (X_R - 10.7);
  return (
    <GhatWorld f={f} pose={pose} focus={f > jd - 6 && f < dk ? anchors.coupler.look : null}>
      <GhatSet t={t}>
        <GhatTrain vs={front} at={at.slice(0, front.length)} dir={1} travel={moved} t={t} hit={jd} />
        <GhatTrain vs={vs.slice(front.length)} at={at.slice(front.length)} dir={1} travel={bankerTravel} t={t} />
      </GhatSet>
    </GhatWorld>
  );
};
export default Bankers;
