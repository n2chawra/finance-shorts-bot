// Shared pieces for "Only two countries are locked in twice from the sea" (Liechtenstein and Uzbekistan; device:
// paint and wrap). The channel's vintage map of Europe and Central Asia, padlocked rings drawn round a country and
// round its neighbours (the two locks), signs on posts, a small car on the road out, border gates, sea waves.
import React from "react";
import { Ball, Block, Glow, INK, Limb, Txt } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";

export type LL = [number, number];

export const GOLD = "#f2b134", RED = "#c8102e", SEA = "#5f9fae", LOCK = "#ffd166", GREY = "#9a8f86";
export const LIECHT: LL = [9.55, 47.15];
export const VADUZ: LL = [9.52, 47.14];
export const UZBEK: LL = [63.6, 41.6];

const EUROPE = ["Liechtenstein", "Switzerland", "Austria", "Germany", "Italy", "France", "Slovenia", "Croatia", "Hungary", "Czechia", "Slovakia",
  "Poland", "Bosnia and Herz.", "Serbia", "Montenegro", "Albania", "Belgium", "Luxembourg", "Netherlands", "Denmark", "Monaco", "San Marino", "Spain",
  "Romania", "Ukraine", "Belarus", "Lithuania", "Latvia", "Estonia", "Moldova", "Bulgaria", "Greece", "Macedonia", "Kosovo", "Sweden", "Norway",
  "Finland", "Russia", "Turkey", "Portugal", "United Kingdom", "Ireland"];
const ASIA = ["Uzbekistan", "Kazakhstan", "Kyrgyzstan", "Tajikistan", "Afghanistan", "Turkmenistan", "Iran", "Pakistan", "China", "India", "Azerbaijan",
  "Georgia", "Armenia", "Mongolia", "Iraq", "Syria", "Saudi Arabia", "Oman", "United Arab Emirates", "Qatar", "Kuwait", "Nepal", "Bhutan",
  "Bangladesh", "Myanmar", "Jordan", "Israel", "Lebanon", "Yemen", "Egypt", "Libya"];
const ALL = [...EUROPE, ...ASIA];

/** The vintage map of Europe and Central Asia; `center` and `scale` are the camera. */
export const Map: React.FC<{ center: LL; scale: number; colors?: Record<string, Fill>; children?: React.ReactNode }> = ({ center, scale, colors = {}, children }) => (
  <WorldMap w={1080} h={1920} center={center} scale={scale} kind="flat" look="vintage" political={0.35} detail="50m" only={ALL} colors={colors}>
    {children}
  </WorldMap>
);

/** Linear blend of two framings. */
export const mix = (a: { center: LL; scale: number }, b: { center: LL; scale: number }, k: number): { center: LL; scale: number } => ({
  center: [a.center[0] + (b.center[0] - a.center[0]) * k, a.center[1] + (b.center[1] - a.center[1]) * k],
  scale: a.scale * Math.pow(b.scale / a.scale, k),
});

/** A padlock: the shackle drops shut as `shut` goes 0 → 1. */
export const Padlock: React.FC<{ x: number; y: number; s: number; shut: number; k?: number }> = ({ x, y, s, shut, k = 1 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), lift = (1 - Math.min(1, shut)) * s * 0.35;
  return (
    <g transform={`translate(${x},${y}) scale(${q}) translate(${-x},${-y})`}>
      <path d={`M${x - s * 0.3},${y - s * 0.1 - lift} L${x - s * 0.3},${y - s * 0.45 - lift} A${s * 0.3},${s * 0.3} 0 0 1 ${x + s * 0.3},${y - s * 0.45 - lift} L${x + s * 0.3},${y - s * 0.1 - lift * (1 - Math.min(1, shut))}`}
        fill="none" stroke={INK} strokeWidth={s * 0.18} strokeLinecap="round" />
      <path d={`M${x - s * 0.3},${y - s * 0.1 - lift} L${x - s * 0.3},${y - s * 0.45 - lift} A${s * 0.3},${s * 0.3} 0 0 1 ${x + s * 0.3},${y - s * 0.45 - lift} L${x + s * 0.3},${y - s * 0.1 - lift * (1 - Math.min(1, shut))}`}
        fill="none" stroke="#c9ccd6" strokeWidth={s * 0.1} strokeLinecap="round" />
      <Block x={x - s * 0.45} y={y - s * 0.12} w={s * 0.9} h={s * 0.75} fill={LOCK} r={s * 0.12} sw={4} />
      <Ball x={x} y={y + s * 0.18} r={s * 0.1} fill={INK} sw={2} shadow={false} />
      <rect x={x - s * 0.04} y={y + s * 0.2} width={s * 0.08} height={s * 0.22} fill={INK} />
    </g>
  );
};

/** A ring round a place on the map: an ellipse `rx` × `ry` degrees round `c`, drawn on as `k` goes 0 → 1, a padlock
 * on its top that snaps shut on `shut`; `glow` brightens it. */
export const LockRing: React.FC<{ c: LL; rx: number; ry: number; k: number; shut: number; glow?: number; color?: string; lock?: number }> = ({ c, rx, ry, k, shut, glow = 0, color = LOCK, lock = 70 }) => {
  const at = useAt();
  if (k <= 0) return null;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 72; i++) {
    const a = -Math.PI / 2 + (i / 72) * Math.PI * 2;
    const xy = at([c[0] + rx * Math.cos(a), c[1] - ry * Math.sin(a)]);
    if (xy) pts.push(xy);
  }
  if (pts.length < 3) return null;
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const top = pts[0]!;
  const kk = Math.min(1, k);
  return (
    <g>
      {glow > 0 ? <path d={d} fill="none" stroke="#fff2b0" strokeWidth={34} opacity={0.35 * glow} /> : null}
      <path d={d} fill="none" stroke={INK} strokeWidth={18} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={10} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" />
      <Padlock x={top[0]} y={top[1]} s={lock} shut={shut} k={Math.min(1, k * 1.5)} />
    </g>
  );
};

/** Renders `draw(x, y)` at a [lon, lat] on the current map. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** A sign on a post standing on the map; `k` drops it in; an optional flag on its left. */
export const Signpost: React.FC<{ x: number; y: number; w: number; text: string; k?: number; size?: number; bg?: string; fg?: string; flag?: string }> = ({ x, y, w, text, k = 1, size = 56, bg = "#f4e6c4", fg = "#3a2a1a", flag }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -140;
  const h = size * 1.7, top = y - 150 - h + drop;
  return (
    <g opacity={Math.min(1, k * 2)}>
      <Limb a={[x, y + drop]} b={[x, top + h]} w={14} color="#6b4a2a" sw={3} />
      <Block x={x - w / 2} y={top} w={w} h={h} fill={bg} r={14} />
      {flag ? (
        <g>
          <FlagArt name={flag} x={x - w / 2 + 18} y={top + h * 0.2} w={h * 0.9} h={h * 0.6} />
          <rect x={x - w / 2 + 18} y={top + h * 0.2} width={h * 0.9} height={h * 0.6} fill="none" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      <Txt x={flag ? x + h * 0.45 : x} y={top + h * 0.52} size={size} fill={fg}>{text}</Txt>
    </g>
  );
};

/** Small waves on the sea at a point, rocking with `t`. */
export const Waves: React.FC<{ x: number; y: number; t: number; n?: number; k?: number; gap?: number }> = ({ x, y, t, n = 5, k = 1, gap = 110 }) => {
  if (k <= 0) return null;
  return (
    <g opacity={0.85 * Math.min(1, k)}>
      {Array.from({ length: n }).map((_, i) => {
        const dx = (i % 3) * gap - gap + Math.sin(t / 20 + i) * 14, dy = Math.floor(i / 3) * 70 + ((i * 37) % 30);
        return <path key={i} d={`M${x + dx - 40},${y + dy} q20,-18 40,0 q20,18 40,0`} fill="none" stroke="#e7f3f5" strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** A glowing blue coastline along `via`, drawn on as `k` goes 0 → 1. */
export const CoastGlow: React.FC<{ via: LL[]; k: number; t: number }> = ({ via, k, t }) => {
  const at = useAt();
  if (k <= 0) return null;
  const xy = via.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  const n = Math.max(2, Math.round(xy.length * Math.min(1, k)));
  const d = xy.slice(0, n).map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  return (
    <g>
      <path d={d} fill="none" stroke="#9fe6ff" strokeWidth={30} opacity={0.3 + 0.1 * Math.sin(t / 7)} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#3fb6e8" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** A small car seen from above-side, facing along `angle`. */
export const Car: React.FC<{ x: number; y: number; s: number; angle?: number; t?: number }> = ({ x, y, s, angle = 0, t = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${angle})`}>
    <Block x={-s * 0.6} y={-s * 0.3} w={s * 1.2} h={s * 0.38} fill={RED} r={s * 0.12} sw={3} />
    <Block x={-s * 0.3} y={-s * 0.55} w={s * 0.6} h={s * 0.28} fill="#f4f1ea" r={s * 0.08} sw={3} />
    <Ball x={-s * 0.35} y={s * 0.1} r={s * 0.15 + Math.sin(t / 3) * 0.5} fill="#2b2b3a" sw={2} shadow={false} />
    <Ball x={s * 0.35} y={s * 0.1} r={s * 0.15} fill="#2b2b3a" sw={2} shadow={false} />
    <Glow x={s * 0.62} y={-s * 0.12} r={s * 0.18} color="#fff2b0" o={0.7} />
  </g>
);

/** A barrier gate at a border; `k` lifts the arm. */
export const Gate: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => (
  <g>
    <Block x={x - s * 0.1} y={y - s * 0.7} w={s * 0.2} h={s * 0.7} fill="#ece6d6" sw={3} />
    <g transform={`rotate(${-75 * Math.min(1, k)} ${x} ${y - s * 0.55})`}>
      <rect x={x} y={y - s * 0.6} width={s * 1.1} height={s * 0.1} fill="#ffffff" stroke={INK} strokeWidth={3} />
      {[0.2, 0.6, 1.0].map((d, i) => <rect key={i} x={x + d * s - s * 0.08} y={y - s * 0.6} width={s * 0.16} height={s * 0.1} fill={RED} />)}
    </g>
  </g>
);

/** A question mark sign, popping on `k`. */
export const QMark: React.FC<{ x: number; y: number; size: number; k: number; t: number }> = ({ x, y, size, k, t }) => {
  if (k <= 0) return null;
  const s = Math.min(1.1, k) * (1 + 0.04 * Math.sin(t / 6));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Glow x={0} y={0} r={size * 0.8} color="#ffe08a" o={0.5} />
      <Ball x={0} y={0} r={size * 0.45} fill={GOLD} />
      <text x={0} y={size * 0.17} fontFamily="Poppins" fontWeight={900} fontSize={size * 0.55} textAnchor="middle" fill={INK}>?</text>
    </g>
  );
};

/** A red cross stamped at (x, y). */
export const Cross: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => {
  if (k <= 0) return null;
  const q = 1.5 - 0.5 * Math.min(1, k);
  return (
    <g transform={`translate(${x},${y}) scale(${q})`} opacity={Math.min(1, k * 2)}>
      <Limb a={[-r, -r]} b={[r, r]} w={r * 0.35} color={RED} sw={4} />
      <Limb a={[r, -r]} b={[-r, r]} w={r * 0.35} color={RED} sw={4} />
    </g>
  );
};

export default Map;
