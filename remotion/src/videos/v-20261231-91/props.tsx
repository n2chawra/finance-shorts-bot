// Shared pieces for v-20261231-91 (why sidewalks have lines: the concrete is told where to crack): the camera, a dog
// on its leash, the hook's crack (from the slab's back edge into the cut line, then along it), a trash bin, a car.
import React from "react";
import { Easing, interpolate } from "remotion";
import { INK, type Motion, shade } from "../../flat/kit";
import { jointAt } from "../../flat/home/street";

export type Key = { f: number; z: number; cx: number; cy: number };
/** a camera that eases to each key over `dur` frames from the key's frame, and drifts a hair in between */
export function cam(m: Motion, keys: Key[], dur0 = 24): { zoom: number; cx: number; cy: number } {
  const dur = Math.max(30, dur0 + 8);
  const ease = Easing.bezier(0.45, 0, 0.25, 1);
  const ks = [...keys].sort((a, b) => a.f - b.f);
  let cur = ks[0]!;
  let z = cur.z, cx = cur.cx, cy = cur.cy;
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!;
    if (m.t < k.f) break;
    const q = interpolate(m.t, [k.f, k.f + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
    z = cur.z + (k.z - cur.z) * q; cx = cur.cx + (k.cx - cur.cx) * q; cy = cur.cy + (k.cy - cur.cy) * q;
    cur = { f: k.f, z, cx, cy };
  }
  return { zoom: z + 0.006 * Math.sin(m.t / 50), cx: cx + 6 * Math.sin(m.t / 70), cy: cy + 4 * Math.cos(m.t / 60) };
}

/** a small dog trotting right, its legs and tail going; `leash` is where the walker's hand is */
export const Dog: React.FC<{ x: number; y: number; t: number; s?: number; leash?: [number, number]; dir?: 1 | -1 }> = ({ x, y, t, s = 1, leash, dir = 1 }) => {
  const st = Math.sin(t / 3), tail = 20 * Math.sin(t / 2.2);
  return (
    <g>
      {leash ? <path d={`M${leash[0]},${leash[1]} Q${(leash[0] + x + 40 * s * dir) / 2},${Math.max(leash[1], y - 60 * s) + 50} ${x + 40 * s * dir},${y - 58 * s}`} fill="none" stroke="#c0392b" strokeWidth={5} /> : null}
      <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
        <ellipse cx={0} cy={4} rx={60} ry={10} fill={INK} opacity={0.22} />
        {[[-30, st], [-14, -st], [24, -st], [38, st]].map(([lx, ph], i) => <path key={i} d={`M${lx},-34 L${lx! + 10 * ph!},0`} stroke={INK} strokeWidth={14} strokeLinecap="round" />)}
        {[[-30, st], [-14, -st], [24, -st], [38, st]].map(([lx, ph], i) => <path key={i} d={`M${lx},-34 L${lx! + 10 * ph!},0`} stroke="#c88a4a" strokeWidth={7} strokeLinecap="round" />)}
        <path d={`M-44,-50 q-24,-14 -30,${-30 + tail * 0.4}`} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
        <path d={`M-44,-50 q-24,-14 -30,${-30 + tail * 0.4}`} fill="none" stroke="#c88a4a" strokeWidth={6} strokeLinecap="round" />
        <ellipse cx={0} cy={-46} rx={50} ry={22} fill="#c88a4a" stroke={INK} strokeWidth={5} />
        <circle cx={48} cy={-70 + 2 * st} r={22} fill="#c88a4a" stroke={INK} strokeWidth={5} />
        <path d="M60,-66 l20,4 l-6,10 l-16,-2 z" fill="#c88a4a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={80} cy={-60} r={5} fill={INK} />
        <path d="M36,-86 l-10,-18 l18,6 z" fill={shade("#c88a4a", -0.3)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={54} cy={-74} r={4} fill={INK} />
        <rect x={28} y={-62} width={22} height={7} fill="#c0392b" />
      </g>
    </g>
  );
};

/** the hook's crack: from the slab's back edge it zigzags to cut line `i` (k 0..0.45), then runs along the line (to 1) */
export function hookCrack(i: number, k: number): string {
  const a: [number, number] = [jointAt(i, 0.05)[0] - 210, 1052];
  const j: [number, number] = jointAt(i, 0.32);
  const pts: [number, number][] = [a, [a[0] + 50, a[1] + 22], [a[0] + 80, a[1] + 14], [a[0] + 126, a[1] + 44], [a[0] + 150, a[1] + 36], j];
  const along: [number, number][] = [0.45, 0.6, 0.75, 0.9, 1].map((u) => { const [x, y] = jointAt(i, u); return [x + (u * 13 % 2 - 1) * 2, y]; });
  const all = [...pts, ...along];
  const n = all.length - 1, q = Math.max(0, Math.min(1, k)) * n, m = Math.floor(q);
  const out = all.slice(0, m + 1);
  if (m < n) { const p0 = all[m]!, p1 = all[m + 1]!; out.push([p0[0] + (p1[0] - p0[0]) * (q - m), p0[1] + (p1[1] - p0[1]) * (q - m)]); }
  return "M" + out.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L");
}
export const HookCrack: React.FC<{ i: number; k: number; w?: number }> = ({ i, k, w = 9 }) => (k <= 0.01 ? null : (
  <g>
    <path d={hookCrack(i, k)} fill="none" stroke="#7d776c" strokeWidth={w + 10} strokeLinejoin="round" strokeLinecap="round" opacity={0.35} />
    <path d={hookCrack(i, k)} fill="none" stroke={INK} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
    <path d={hookCrack(i, k)} fill="none" stroke="#ffffff" strokeWidth={Math.max(2, w / 3)} opacity={0.55} transform={`translate(${w / 3} ${w / 3})`} strokeLinejoin="round" />
  </g>
));
/** the head of the hook's crack at progress k (where the dust comes off) */
export function hookHead(i: number, k: number): [number, number] {
  const d = hookCrack(i, k);
  const last = d.split(" L").pop()!.replace("M", "").split(",");
  return [Number(last[0]), Number(last[1])];
}

/** concrete chips and grit thrown up on arcs from (x, y), starting at frame `t0`; they fall, bounce once and fade */
export const Chips: React.FC<{ x: number; y: number; t: number; t0: number; n?: number; seed?: number; s?: number; color?: string }> = ({ x, y, t, t0, n = 9, seed = 1, s = 1, color = "#cfc9bc" }) => {
  const a = t - t0;
  if (a < 0 || a > 40) return null;
  return (
    <g data-probe="skip">
      <ellipse cx={x} cy={y} rx={s * (20 + 70 * Math.min(1, a / 14))} ry={s * (10 + 26 * Math.min(1, a / 14))} fill="#d8d2c4" opacity={0.55 * Math.max(0, 1 - a / 30)} />
      {Array.from({ length: n }, (_, i) => {
        const r = ((i * 7919 + seed * 104729) % 1000) / 1000;
        const vx = (r - 0.5) * 9 * s, vy = -(5 + 6 * ((i * 37 + seed) % 10) / 10) * s;
        const g = 0.6 * s;
        const yy = vy * a + 0.5 * g * a * a;
        const yb = yy > 0 ? -Math.abs(yy) * 0.25 : yy;
        return <rect key={i} x={x + vx * a - 4 * s} y={y + yb - 4 * s} width={(6 + (i % 3) * 3) * s} height={(5 + (i % 2) * 3) * s} fill={i % 3 ? color : "#8f897d"} stroke={INK} strokeWidth={1.5} transform={`rotate(${a * (i % 2 ? 14 : -11)} ${x + vx * a} ${y + yb})`} opacity={Math.max(0, 1 - a / 40)} />;
      })}
    </g>
  );
};

/** a wheeled trash bin, tilted back onto its wheels by `tilt` degrees, `jolt` 0..1 a catch on a lip */
export const Bin: React.FC<{ x: number; y: number; tilt?: number; jolt?: number }> = ({ x, y, tilt = 0, jolt = 0 }) => (
  <g transform={`translate(${x} ${y - 10 * jolt}) rotate(${-tilt + 8 * jolt})`}>
    <ellipse cx={0} cy={4} rx={60} ry={10} fill={INK} opacity={0.22} />
    <path d="M-50,-190 L50,-190 L42,-10 L-42,-10 Z" fill="#3c7a55" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-56} y={-210} width={112} height={26} rx={6} fill="#2f6346" stroke={INK} strokeWidth={5} />
    <rect x={-60} y={-224} width={30} height={16} rx={4} fill="#2f6346" stroke={INK} strokeWidth={4} />
    {[-24, 0, 24].map((lx) => <line key={lx} x1={lx} y1={-170} x2={lx * 0.9} y2={-30} stroke={shade("#3c7a55", -0.25)} strokeWidth={4} />)}
    <circle cx={-34} cy={-8} r={18} fill="#22242b" stroke={INK} strokeWidth={5} />
  </g>
);

/** a hatchback parked side on, nose right */
export const Car: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#d9534f" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={230} ry={20} fill={INK} opacity={0.25} />
    <path d="M-210,-40 L-210,-110 Q-200,-130 -150,-136 L-90,-210 Q-80,-222 -50,-222 L90,-222 Q120,-222 140,-196 L190,-136 Q220,-130 220,-100 L220,-40 Z" fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-76,-200 L-50,-206 L-10,-206 L-10,-140 L-130,-140 Z" fill="#a9cbe6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M10,-206 L90,-206 Q110,-206 126,-186 L160,-140 L10,-140 Z" fill="#a9cbe6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={196} y={-108} width={22} height={18} rx={4} fill="#ffe08a" stroke={INK} strokeWidth={3} />
    {[-130, 130].map((wx) => <g key={wx}><circle cx={wx} cy={-36} r={44} fill="#22242b" stroke={INK} strokeWidth={6} /><circle cx={wx} cy={-36} r={18} fill="#aab0ba" stroke={INK} strokeWidth={4} /></g>)}
  </g>
);

/** a kid on a skateboard seen from straight above, riding right */
export const SkaterTop: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const push = Math.sin(t / 5);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={4} cy={10} rx={90} ry={30} fill={INK} opacity={0.2} />
      <rect x={-80} y={-24} width={160} height={48} rx={24} fill="#e1673f" stroke={INK} strokeWidth={5} />
      {[-56, 56].map((wx) => [-26, 26].map((wy) => <circle key={`${wx}${wy}`} cx={wx} cy={wy} r={9} fill="#f2e6a0" stroke={INK} strokeWidth={3} />))}
      <ellipse cx={-40 + 30 * push} cy={-50} rx={22} ry={14} fill="#3a3f4a" stroke={INK} strokeWidth={4} />
      <ellipse cx={20} cy={-8} rx={42} ry={30} fill="#5bb0d8" stroke={INK} strokeWidth={5} />
      <rect x={-8} y={-30} width={36} height={30} rx={8} fill="#f2c94c" stroke={INK} strokeWidth={4} />
      <circle cx={28} cy={-8} r={22} fill="#7a4b2a" stroke={INK} strokeWidth={5} />
      {[-1, 1].map((sd) => <path key={sd} d={`M20,${-8 + sd * 26} l${30 + 8 * push * sd},${sd * 24}`} stroke={INK} strokeWidth={13} strokeLinecap="round" />)}
      {[-1, 1].map((sd) => <path key={sd} d={`M20,${-8 + sd * 26} l${30 + 8 * push * sd},${sd * 24}`} stroke="#d9a87a" strokeWidth={7} strokeLinecap="round" />)}
    </g>
  );
};

/** m.lerp over any number of keys (eased in and out between each pair); keys are forced to rise */
export function lp(m: Motion, xs: number[], ys: number[]): number {
  const k = xs.map((x, i) => x + i * 0.001);
  for (let i = 1; i < k.length; i++) if (k[i]! <= k[i - 1]!) k[i] = k[i - 1]! + 1;
  return interpolate(m.t, k, ys, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.45, 0, 0.25, 1) });
}

/** the hook's and the under beat's opened edge: a bigger peel so the cut slab reads as a close shot */
export const PEEL = { x: 300, y: 1040, w: 560, h: 600 };
export const SEC = { x: 240, y: 1070, w: 680, h: 300, base: true, crackW: 12, crackColor: INK, seed: "h91" };

/** a wheelbarrow whose wheel stands on the ground at (x, y) and whose handles meet the hand at `hand`; facing `dir`.
 * Lifting the hand tips the tray forward; `out` 0..1 the wet concrete sliding out over the front */
export const Barrow: React.FC<{ x: number; y: number; hand: [number, number]; dir?: 1 | -1; load?: number; out?: number }> = ({ x, y, hand, dir = 1, load = 1, out = 0 }) => {
  const hl: [number, number] = [(hand[0] - x) * dir, hand[1] - y];
  const th = (Math.atan2(hl[1], hl[0]) - Math.atan2(-67, -220)) * 180 / Math.PI;
  const WC = "#8d8a84";
  return (
    <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
      <ellipse cx={-80} cy={30} rx={130} ry={12} fill={INK} opacity={0.2} />
      <g transform={`rotate(${th})`}>
        <path d="M-40,-50 L-220,-67" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d="M-40,-50 L-220,-67" stroke="#8a5a32" strokeWidth={8} strokeLinecap="round" />
        <path d="M-60,-40 L-70,24" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <path d="M-120,-112 L60,-112 L24,-36 L-80,-36 Z" fill="#2f7d6d" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {load > 0.01 ? <path d={`M-112,-112 Q-30,${-112 - 34 * load} 52,-112 Z`} fill={WC} stroke={INK} strokeWidth={4} /> : null}
        {out > 0.01 ? <path d={`M48,-114 Q${80 + 40 * out},${-110 + 20 * out} ${70 + 60 * out},${-40 + 70 * out} L${40 + 40 * out},${-30 + 70 * out} Q${50 + 10 * out},-80 30,-100 Z`} fill={WC} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
      </g>
      <circle cx={0} cy={0} r={30} fill="#22242b" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={0} r={10} fill="#aab0ba" stroke={INK} strokeWidth={3} />
      <line x1={0} y1={0} x2={22 * Math.cos(x / 30)} y2={22 * Math.sin(x / 30)} stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** a yellow hard hat on a head at (x, y), for an Actor of scale s */
export const HardHat: React.FC<{ x: number; y: number; s: number; color?: string }> = ({ x, y, s, color = "#ffd23a" }) => (
  <g transform={`translate(${x} ${y}) scale(${s / 118})`}>
    <path d="M-34,-12 Q-32,-52 0,-54 Q32,-52 34,-12 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-46} y={-16} width={92} height={10} rx={5} fill={color} stroke={INK} strokeWidth={4} />
    <path d="M0,-52 L0,-16" stroke={shade(color, -0.25)} strokeWidth={5} />
  </g>
);

export default Dog;
