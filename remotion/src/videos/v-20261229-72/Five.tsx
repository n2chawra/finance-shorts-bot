// Five: "फिर आगे {fact5} इंजन: खींचने नहीं, रोकने।"
// The loaded train on the descent, seen from ahead of it down the line. "आगे": the camera pulls back to take in its
// front: the engines leading the heaped wagons, as many as the figure says, cabs facing downhill. "इंजन": closer, along
// the line of engines. "खींचने": their throttles stay shut: the exhaust from every stack dies away. "रोकने": their
// brakes bite together, every block glowing, sparks at the shoes, and the whole heavy train is held back to a crawl
// (acts); close on the leading wheels.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { GhatSet, GhatTrain, GhatWorld, Spray, Sparks, beatCam, countOf, downhill, gw, k01, layout, shake, shift } from "./ghatset";

type Fig = { n?: string };

const Five: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const fig = ((p.beat.params as { fig?: Fig }).fig ?? {}) as Fig;
  const n = countOf(fig.n, 5);
  const ag = m.at("आगे", 9);
  const ij = Math.max(m.at("इंजन", 25), ag + 8);
  const kh = Math.max(m.at("खींचने", 33), ij + 4);
  const rk = Math.max(m.at("रोकने", 49), kh + 8);
  // metres run downhill: 4 m/s, held back to a crawl from "रोकने"
  const runAt = (ff: number) => {
    const s = Math.min(ff, rk) / 30, h = Math.max(0, ff - rk) / 30;
    return 4 * s + Math.min(h, 1) * (4 - 1.5 * Math.min(h, 1)) + Math.max(0, h - 1) * 1;
  };
  const run = runAt(f);
  const head = 60 - run;
  const bite = k01(f, rk, 6);
  const smoke = 0.45 * (1 - k01(f, kh, 12));
  const vs = downhill(n, 14).map((v) => (v.k === "loco" ? { ...v, brake: 0.15 + 0.85 * bite, smoke } : v));
  const at = layout(head, vs, -1);
  const at0 = layout(60, vs, -1);
  const mid = (at0[0]! + at0[n - 1]!) / 2;
  const anchors = {
    front: { look: gw([mid, 2.6, 0]), dir: [-0.9, 0.36, 0.45] as [number, number, number], d: 26 },
    back: { look: gw([mid + 6, 2.8, 0]), dir: [-0.9, 0.4, 0.5] as [number, number, number], d: 34 },
    // closer on the row of engines coming down at the head of the train, cabs first, every one counted
    locos: { look: gw([at0[0]! + 22, 2.6, 0]), dir: [-1, 0.26, 0.4] as [number, number, number], d: 30 },
    // the leading engines' bogies whole, every block glowing on its wheel
    // low beside the line, looking up along the engines: every bogie of every engine glowing in one frame
    shoes: { look: gw([at0[0]! + 10, 1.2, 0.84]), dir: [-0.95, 0.14, 0.42] as [number, number, number], d: 30 },
  };
  const pose = shake(
    shift(beatCam(p, ["front", "locos", "shoes"], anchors, [{ at: "आगे", size: "wide", on: "back" }]), gw([at[0]! - at0[0]!, 0, 0])),
    f, bite * (1 - k01(f, rk + 10, 14)), 0.03,
  );
  return (
    <GhatWorld f={f} pose={pose} focus={f > rk - 4 ? gw([at[0]! - 8.45, 0.75, 0.84]) : null}>
      <GhatSet t={t}>
        <GhatTrain vs={vs} at={at} dir={-1} travel={-run} t={t} hit={rk} />
        {bite > 0.05 && at.slice(0, n).map((c, i) => (
          <group key={i}>
            <Sparks at={[c - 8.45, 0.25, 0.84]} t={f + i * 7} k={bite} />
            <Sparks at={[c + 4.45, 0.25, 0.84]} t={f + i * 5 + 3} k={bite * 0.8} />
            {/* "रोकने": hot glow and sparks at every braked wheel of every engine */}
            {[-8.45, -4.2, 4.2, 8.45].map((dx) => (
              <Spray key={dx} at={[c + dx, 0.15, 0.9]} t={t * 1.5} k={bite} r={1.2} n={12} seed={`fv${i}${dx}`} color="#ff6a10" alpha={1.8} glow />
            ))}
          </group>
        ))}
      </GhatSet>
    </GhatWorld>
  );
};
export default Five;
