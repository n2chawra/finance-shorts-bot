// Shared pieces for "Russia once owned Alaska. Why did it sell?" (device: lift and compare). The channel's vintage
// map of the North Pacific centred across the date line (Russia and Alaska whole), Alaska on its own (the kit's
// `Alaska` region), framings and camera moves, and the story's small things: sailing warships with their flags, log
// forts, a fur trader, kayaks, sea otters, a pile of pelts, an open history book, smoke.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Ball, Block, INK, Limb, Txt, rng } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { WorldMap, useAt, type Fill } from "../../flat/map";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SEA = "#5f9fae";
export const RU_FILL = "#e8a49a";
export const US_FILL = "#a9c1e2";
export const UK_FILL = "#e5b0b0";
export const GOLD = "#f2b134";
export const RED = "#d9452f";

export const STRAIT: LL = [-168.9, 65.8];
export const SITKA: LL = [-135.33, 57.05];
export const KODIAK: LL = [-152.4, 57.6];
export const UNALASKA: LL = [-166.5, 53.9];
export const STMICHAEL: LL = [-162.0, 63.5];
export const PETERSBURG: LL = [30.3, 59.9];
export const VICTORIA: LL = [-123.4, 48.4];
export const AK_MID: LL = [-152, 64];
export const US_MID: LL = [-99, 39.5];
export const CRIMEA: LL = [34.2, 45.2];

/** The North Pacific: Russia's far east, the strait, Alaska. */
export const PACIFIC: Frame = { center: [-167, 64.5], scale: 1150 };
export const CHUKOTKA: LL = [176, 66.5];
export const ALASKA_F: Frame = { center: [-151, 61.5], scale: 2300 };
export const SITKA_F: Frame = { center: [-137.5, 57.6], scale: 6200 };
export const AMERICA_F: Frame = { center: [-118, 52], scale: 620 };
export const COAST_F: Frame = { center: [-136, 55.5], scale: 1900 };
export const BLACKSEA_F: Frame = { center: [34.0, 44.2], scale: 3400 };

export const mixF = (a: Frame, b: Frame, k: number): Frame => {
  const kk = Math.max(0, Math.min(1, k));
  let dl = b.center[0] - a.center[0];
  if (dl > 180) dl -= 360;
  if (dl < -180) dl += 360;
  return { center: [a.center[0] + dl * kk, a.center[1] + (b.center[1] - a.center[1]) * kk], scale: a.scale * Math.pow(b.scale / a.scale, kk) };
};

export const lerpLL = (path: LL[], k: number): LL => {
  const kk = Math.max(0, Math.min(1, k));
  const lens = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i]![0], p[1] - path[i]![1]));
  let d = kk * lens.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lens.length; i++) {
    const l = lens[i]!;
    if (d <= l) { const a = path[i]!, b = path[i + 1]!, u = l ? d / l : 0; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
    d -= l;
  }
  return path[path.length - 1]!;
};

const NEAR = ["Russia", "United States of America", "Canada", "Alaska", "Mexico", "Greenland", "Japan", "China", "Mongolia", "Kazakhstan",
  "North Korea", "South Korea", "Finland", "Estonia", "Latvia", "Belarus", "Ukraine", "Norway", "Sweden", "Cuba", "Guatemala", "Iceland"];

/** Wave crests drifting on the sea, under the land. */
export const SeaMarks: React.FC<{ o?: number }> = ({ o = 0.6 }) => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 32; r++) for (let c = 0; c < 17; c++) {
    const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 33, y = r * 62 + 10 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  return <g fill="none" stroke="#e8f4f2" strokeWidth={7} strokeLinecap="round" opacity={o}>{marks}</g>;
};

/** The vintage map centred across the date line, framed on `f`. */
export const PMap: React.FC<{ f: Frame; colors?: Record<string, Fill>; lon0?: number; only?: string[]; children?: React.ReactNode }> = ({ f, colors = {}, lon0 = -160, only = NEAR, children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} lon0={lon0} kind="flat" look="vintage" political={0.3} detail={f.scale > 1500 ? "50m" : "110m"} only={only} colors={colors}>
    <SeaMarks />
    {children}
  </WorldMap>
);

/** Draw something at a [lon, lat] on the current map. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** A sailing warship with a flag at the masthead, bobbing; `dir` 1 sails right, -1 left; `k` scales it in. */
export const Warship: React.FC<{ x: number; y: number; s?: number; flag: string; dir?: number; k?: number; t: number; fire?: number }> = ({ x, y, s = 1, flag, dir = 1, k = 1, t, fire = 0 }) => {
  if (k <= 0) return null;
  const sc = s * Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y + Math.sin(t / 9) * 5}) rotate(${Math.sin(t / 13) * 3}) scale(${sc * dir} ${sc})`}>
      <path d="M -95 0 L 95 0 L 72 40 L -78 40 Z" fill="#5b3a22" stroke={INK} strokeWidth={6} />
      <rect x={-70} y={8} width={140} height={10} fill="#f2e2b0" stroke={INK} strokeWidth={3} />
      {[-50, -20, 10, 40].map((px) => <rect key={px} x={px} y={10} width={10} height={6} fill={INK} />)}
      <Limb a={[-30, 0]} b={[-30, -150]} w={8} color="#4a2f18" sw={2} />
      <Limb a={[34, 0]} b={[34, -130]} w={8} color="#4a2f18" sw={2} />
      <path d="M -30 -140 Q 10 -110 -30 -60 Z" fill="#f6efdc" stroke={INK} strokeWidth={4} />
      <path d="M -30 -60 Q 16 -36 -30 -10 Z" fill="#f6efdc" stroke={INK} strokeWidth={4} />
      <path d="M 34 -122 Q 70 -96 34 -52 Z" fill="#f6efdc" stroke={INK} strokeWidth={4} />
      <g transform={`translate(-30 -186) scale(${dir} 1)`}>
        <FlagArt name={flag} x={0} y={0} w={66} h={44} />
        <rect x={0} y={0} width={66} height={44} fill="none" stroke={INK} strokeWidth={3} />
      </g>
      {fire > 0 ? <g opacity={fire}><circle cx={100} cy={14} r={34 * fire} fill="#ffd84a" /><circle cx={130} cy={8} r={26 * fire} fill="#ffffff" opacity={0.7} /></g> : null}
      <path d={`M -100 44 q 12 -8 24 0 t 24 0 t 24 0`} fill="none" stroke="#e8f4f2" strokeWidth={5} opacity={0.7} transform={`translate(${(t * 1.5) % 24} 0)`} />
    </g>
  );
};

/** A log fort with a stockade and a little flag; `k` pops it up out of the ground. */
export const Fort: React.FC<{ x: number; y: number; s?: number; k?: number; flag?: string; t: number }> = ({ x, y, s = 1, k = 1, flag = "Russia", t }) => {
  if (k <= 0) return null;
  const kk = Math.min(1.1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * kk})`}>
      <ellipse cx={0} cy={4} rx={70} ry={12} fill="#1d1a2b" opacity={0.25} />
      {[-56, -40, -24, -8, 8, 24, 40, 56].map((px) => <path key={px} d={`M ${px - 7} 0 L ${px - 7} -46 L ${px} -56 L ${px + 7} -46 L ${px + 7} 0 Z`} fill="#9a6b3c" stroke={INK} strokeWidth={3} />)}
      <Block x={-26} y={-92} w={52} h={40} fill="#7a5230" />
      <path d="M -32 -92 L 0 -116 L 32 -92 Z" fill="#5b3a22" stroke={INK} strokeWidth={4} />
      <Limb a={[40, -56]} b={[40, -130]} w={4} color="#d8d2c4" sw={2} />
      <g transform={`translate(42 -130) skewY(${Math.sin(t / 8) * 5})`}>
        <FlagArt name={flag} x={0} y={0} w={42} h={28} />
        <rect x={0} y={0} width={42} height={28} fill="none" stroke={INK} strokeWidth={2} />
      </g>
    </g>
  );
};

/** A sea otter floating on its back, paws on its chest; `k` 0 → gone (it dives). */
export const Otter: React.FC<{ x: number; y: number; s?: number; k?: number; t: number; seed?: number }> = ({ x, y, s = 1, k = 1, t, seed = 0 }) => {
  if (k <= 0.02) return null;
  const dive = 1 - Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y + Math.sin((t + seed * 17) / 10) * 4 + dive * 30}) scale(${s}) rotate(${Math.sin((t + seed * 9) / 14) * 6})`} opacity={Math.min(1, k * 1.5)}>
      <ellipse cx={0} cy={0} rx={46} ry={18} fill="#6b4a33" stroke={INK} strokeWidth={4} />
      <ellipse cx={4} cy={-6} rx={26} ry={8} fill="#a07a58" />
      <Ball x={-44} y={-10} r={17} fill="#7d5a40" sw={3} />
      <circle cx={-48} cy={-14} r={3} fill={INK} />
      <circle cx={-56} cy={-8} r={3} fill={INK} />
      <path d="M 40 2 q 18 -4 22 -14" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M -10 -14 l 4 -10 M 6 -14 l 2 -10" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={0} cy={14} rx={58} ry={6} fill="#e8f4f2" opacity={0.6} />
    </g>
  );
};

/** A kayak with a paddler, paddling; `dir` 1 right. */
export const Kayak: React.FC<{ x: number; y: number; s?: number; t: number; dir?: number }> = ({ x, y, s = 1, t, dir = 1 }) => {
  const a = Math.sin(t / 5) * 30;
  return (
    <g transform={`translate(${x} ${y + Math.sin(t / 8) * 3}) scale(${s * dir} ${s})`}>
      <path d="M -70 0 Q 0 18 70 0 Q 0 8 -70 0 Z" fill="#c9a26a" stroke={INK} strokeWidth={4} />
      <Ball x={0} y={-28} r={11} fill="#e0b48a" sw={3} />
      <rect x={-8} y={-18} width={16} height={18} fill="#6b4a33" stroke={INK} strokeWidth={3} />
      <g transform={`rotate(${a} 0 -10)`}><Limb a={[-40, -10]} b={[40, -10]} w={4} color="#8a6a3a" sw={2} /></g>
    </g>
  );
};

/** A pile of fur pelts; `n` how many are left (0..8). */
export const Pelts: React.FC<{ x: number; y: number; n: number; s?: number }> = ({ x, y, n, s = 1 }) => {
  const r = rng("pelts");
  const spots = Array.from({ length: 8 }, (_, i) => ({ dx: (i % 3) * 40 - 40 + r() * 8, dy: -Math.floor(i / 3) * 22, c: ["#7a5236", "#8f6342", "#6b4a33"][i % 3]! }));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {spots.slice(0, Math.max(0, Math.round(n))).map((p, i) => (
        <path key={i} d={`M ${p.dx - 26} ${p.dy} q 6 -18 26 -16 q 20 -2 26 16 q -8 6 -26 6 q -18 0 -26 -6 Z`} fill={p.c} stroke={INK} strokeWidth={3} />
      ))}
    </g>
  );
};

/** An open history book, pages riffling on `flip`. */
export const Book: React.FC<{ x: number; y: number; s?: number; k?: number; t: number; label?: string }> = ({ x, y, s = 1, k = 1, t, label }) => {
  if (k <= 0) return null;
  const sc = s * Math.min(1, k);
  const riffle = Math.sin(t / 4) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <path d="M -150 -10 L 0 10 L 150 -10 L 150 110 L 0 130 L -150 110 Z" fill="#6b3a2a" stroke={INK} strokeWidth={6} />
      <path d="M -140 -20 Q -70 -40 0 0 L 0 118 Q -70 82 -140 100 Z" fill="#f6efdc" stroke={INK} strokeWidth={4} />
      <path d="M 140 -20 Q 70 -40 0 0 L 0 118 Q 70 82 140 100 Z" fill="#f6efdc" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M -120 ${10 + i * 18} q 50 -10 100 6`} fill="none" stroke="#b9a98a" strokeWidth={4} />)}
      {[0, 1, 2, 3, 4].map((i) => <path key={`r${i}`} d={`M 20 ${16 + i * 18} q 50 -16 100 -6`} fill="none" stroke="#b9a98a" strokeWidth={4} />)}
      <path d={`M 0 0 Q ${50 + riffle} ${-30 - riffle} 120 ${-16 + riffle}`} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
      {label ? <Txt x={0} y={-58} size={48} fill="#fff6e0" stroke={INK}>{label}</Txt> : null}
    </g>
  );
};

/** Smoke puffs rolling up from a point. */
export const Smoke: React.FC<{ x: number; y: number; k: number; t: number; s?: number }> = ({ x, y, k, t, s = 1 }) => {
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k) * 0.85}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const u = ((t * 0.02 + i / 6) % 1);
        return <circle key={i} cx={x + Math.sin(i * 2.1 + t / 20) * 40 * s + u * 60 * s} cy={y - u * 220 * s} r={(30 + u * 60) * s} fill="#8d8a86" stroke={INK} strokeWidth={3} opacity={1 - u} />;
      })}
    </g>
  );
};

/** A trader walking, a bundle of furs on his back. */
export const Trader: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const step = Math.sin(t / 4) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Limb a={[-6, -40]} b={[-6 - step * 0.6, 0]} w={10} color="#4a3a2a" sw={3} />
      <Limb a={[6, -40]} b={[6 + step * 0.6, 0]} w={10} color="#4a3a2a" sw={3} />
      <Block x={-20} y={-96} w={40} h={58} fill="#3f6f9a" r={10} />
      <path d="M -36 -112 q 18 -24 46 -6 q 10 26 -8 40 q -30 6 -38 -34 Z" fill="#8f6342" stroke={INK} strokeWidth={3} />
      <Ball x={6} y={-118} r={16} fill="#e0b48a" sw={3} />
      <path d="M -12 -128 q 18 -18 36 0 z" fill="#6b4a33" stroke={INK} strokeWidth={3} />
    </g>
  );
};

export default PMap;

/** A fine sea-chart texture over the whole frame (paper fibres and swell), so open sea never reads as a flat sheet. */
export const ChartGrain: React.FC<{ o?: number }> = ({ o = 0.3 }) => (
  <g data-probe="skip" pointerEvents="none">
    <defs>
      <filter id="chartgrain11" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={3} seed={11} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.22  0 0 0 0 0.26  0 0 0 1.4 -0.35" />
      </filter>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} filter="url(#chartgrain11)" opacity={o} />
  </g>
);
