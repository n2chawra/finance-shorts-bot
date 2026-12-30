// Snap: "Why there? It's the slab's weakest spot, so when the pull wins, it snaps right there."
// The same cut face, close: "there" the camera pushes onto the groove's notch; "weakest" the thin neck of stone left
// under the groove warms and throbs while the full-thickness slab either side stays calm; "pull" the two halves strain
// and draw apart, the neck stretching; "wins" they lurch; "snaps" a crack shoots straight down from the groove's
// bottom with a flash, a jolt and a spray of grit; "right" it hits the bottom and the halves settle a hair apart.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, View, motion } from "../../flat/kit";
import { SlabSection } from "../../flat/home/street";
import { Steam } from "../../flat/home/effects";
import { Chips, cam, lp } from "./props";

const Snap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const th = m.at("there", 22), we = m.at("weakest", 58), pu = m.at("pull", 95), wi = m.at("wins", 109), sn = m.at("snaps", 124), ri = m.at("right", 138);
  const shudder = f > pu && f < sn ? 2.5 * Math.sin(f * 1.7) * lp(m, [pu, wi, sn], [0.4, 1, 1]) : 0;
  const gap = Math.max(0, lp(m, [sn - 2, sn + 6, ri + 10], [0, 26, 22]) + shudder);
  const crack = lp(m, [sn - 2, sn + 5, ri + 4], [0, 0.6, 1]);
  const shake = f > sn && f < sn + 10 ? 7 * Math.sin(f * 3) * (1 - (f - sn) / 10) : 0;
  const neck = lp(m, [we - 6, we + 6, pu, sn, sn + 10], [0, 1, 0.8, 1, 0]);
  const throb = neck * (0.75 + 0.25 * Math.sin(f / 3));
  const c = cam(m, [{ f: 0, z: 1.0, cx: 540, cy: 1000 }, { f: th, z: 1.18, cx: 540, cy: 960 }, { f: sn - 6, z: 1.3, cx: 540, cy: 1020 }], 30);
  // the slab: y 760..1240 (480 px = four inches), the groove a quarter down to 880
  return (
    <Stage p={p} bg="#e8e4dc">
      <View zoom={c.zoom} cx={c.cx + shake} cy={c.cy}>
        <rect x={-300} y={-300} width={1680} height={1000} fill="#b9d3e8" />
        <rect x={-300} y={520} width={1680} height={180} fill="#5f9e4a" />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${-260 + i * 110},${700} l8,-26 l8,24 l8,-30 l8,30`} fill="none" stroke="#3f7a35" strokeWidth={4} />)}
        <path d="M-300,700 L1380,700 L1380,760 L-300,760 Z" fill="#cfcabe" />
        <Alive x={540} y={1000} hit={sn} idle={0}>
          <SlabSection x={-60} y={760} w={1200} h={480} t={f} groove={0.25} base={false} gap={gap} crack={crack} crackW={10} strain={lp(m, [we, pu, wi, sn + 6], [0.2, 0.7, 1, 0])} glow={lp(m, [sn, sn + 4, ri + 20], [0, 1, 0.3])} seed="dp91" />
        </Alive>
        {/* the thin neck of stone under the groove, the weakest spot, warming */}
        {throb > 0.01 ? (
          <g>
            <Glow x={540} y={1060} r={120} ry={220} color="#ff8a3a" o={0.8 * throb} />
            <rect x={540 - 34} y={884} width={68} height={352} rx={20} fill="#ff9b4a" opacity={0.42 * throb} />
            {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${540 + (i % 2 ? 8 : -8)},${900 + i * 48} l${i % 2 ? 22 : -22},${10}`} stroke="#1d1a2b" strokeWidth={3} opacity={throb * (0.3 + 0.6 * Math.abs(Math.sin(f / 3 + i)))} />)}
          </g>
        ) : null}
        <rect x={-300} y={1240} width={1680} height={900} fill="#bdb7aa" />
        <rect x={-300} y={1240} width={1680} height={14} fill="#1d1a2b" opacity={0.3} />
        {sn < m.end ? <Steam x={540} y={880} t={Math.max(0, f - sn)} h={160} k={lp(m, [sn, sn + 6, sn + 34], [0, 0.8, 0])} color="#d8d2c4" /> : null}
        <Chips x={540} y={884} t={f} t0={sn} n={10} seed={6} s={1.3} />
        <Chips x={540} y={1236} t={f} t0={ri - 2} n={8} seed={2} s={1.1} />
      </View>
    </Stage>
  );
};
export default Snap;
