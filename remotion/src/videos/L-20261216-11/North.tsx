// "Canada's strips are spread across a land so vast they barely fill it." A gravel strip by a few houses in Canada's
// snowy north, a small plane on it, smoke curling from the chimneys. The plane takes off over the houses ("takeoff");
// the camera pulls back ("pull") over snow and pine forest in every direction; a second tiny strip appears far off
// across the snow ("farA"), then a third even further ("farB"), and the camera keeps pulling back ("pullB") until the
// strips are dots in all that white.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion, rng } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { Plane, Pine, Windsock, StripSide, acts } from "./props";

const House: React.FC<{ x: number; y: number; c: string; t: number; seed: number }> = ({ x, y, c, t, seed }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-60} y={-80} width={120} height={80} fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -76 -76 L 0 -136 L 76 -76 Z" fill="#f4f6f8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-20} y={-50} width={30} height={30} fill="#ffe9a0" stroke={INK} strokeWidth={3} />
    <rect x={30} y={-150} width={18} height={40} fill="#6b4a2a" stroke={INK} strokeWidth={3} />
    {[0, 1, 2].map((i) => {
      const k = ((t + seed * 13 + i * 20) % 60) / 60;
      return <circle key={i} cx={39 + k * 30} cy={-160 - k * 80} r={10 + k * 14} fill="#e6eaee" opacity={1 - k} />;
    })}
  </g>
);

/** A far strip: a thin grey line in the snow with a tiny windsock, popping in with a ring. */
const FarStrip: React.FC<{ x: number; y: number; at: number; m: ReturnType<typeof motion> }> = ({ x, y, at, m }) => {
  const k = m.pop(at);
  if (k <= 0) return null;
  return (
    <g>
      <Alive x={x} y={y} k={k} hit={at + 10}><rect x={x - 220} y={y - 14} width={440} height={28} rx={10} fill="#a9a59c" stroke={INK} strokeWidth={4} /></Alive>
      <Ring x={x} y={y} r={300} ry={90} k={k} color="#ffd84a" width={14} seed={`${x}`} />
    </g>
  );
};

const North: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const when = acts(p, m.at);
  const to = when("takeoff", 10), pl = when("pull", to + 30), fa = when("farA", 100000), fb = when("farB", 100000), pb = when("pullB", 100000);
  const lift = m.lerp([to, to + 50], [0, 1]);
  const roll = m.lerp([to - 20, to], [0, 1]);
  const px = 700 + 300 * roll + 900 * lift, py = 790 - 380 * lift * lift;
  // camera: close on the strip and the houses, then pulling back twice over the white land
  const zoom = 1.22 - m.lerp([pl, pl + 40], [0, 0.6]) - m.lerp([pb, pb + 50], [0, 0.3]);
  const r = rng("north-pines");
  const pines = Array.from({ length: 90 }, () => ({ x: -2600 + r() * 7200, y: 480 + r() * 1200, h: 90 + r() * 90 })).sort((a, b) => a.y - b.y);
  return (
    <Stage p={p} bg="#dfeaf3">
      <View zoom={zoom + m.wave(130, 0.006)} cx={980 + m.lerp([pl, pl + 40], [0, 500]) + m.lerp([pb, pb + 50], [0, 400])} cy={640 + m.lerp([pl, pl + 40], [0, 200])}>
        <rect x={-4000} y={-1200} width={10000} height={1700} fill="#cfdeea" />
        <rect x={-4000} y={480} width={10000} height={3000} fill="#f4f7fa" />
        {pines.filter((t) => t.y < 760 || t.x < 300 || t.x > 1800).map((t, i) => <Pine key={i} x={t.x} y={t.y} h={t.h} t={m.t} seed={i} />)}
        <StripSide x0={400} x1={1500} y={800} d={44} kind="gravel" />
        <Alive x={1560} y={790} hit={to}><Windsock x={1560} y={790} t={m.t} gust={0.8} s={0.85} /></Alive>
        {[0, 1, 2, 3].map((i) => <House key={i} x={480 + i * 190} y={740 - (i % 2) * 20} c={["#c9463d", "#2a6fdb", "#f2b544", "#2f9a48"][i]!} t={m.t} seed={i} />)}
        <FarStrip x={2900} y={1250} at={fa} m={m} />
        <FarStrip x={4200} y={640} at={fb} m={m} />
        <Plane x={px} y={py} s={1.1} pitch={18 * Math.min(1, lift * 3)} prop={m.t * 1.4} body="#f2b544" stripe="#2a3f6a" />
      </View>
    </Stage>
  );
};
export default North;
