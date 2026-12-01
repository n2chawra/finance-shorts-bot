// Shared pieces for "Why does China hold the Mekong's tap?" (device: route and race). The channel's vintage map of
// mainland Southeast Asia, the Mekong drawn from its source in Tibet to its delta (simplified course), a boat riding it,
// a giant tap, dams, rain clouds, snowy peaks, gorges, fishers, signs.
import React from "react";
import { Ball, Block, Glow, INK, Limb, Txt } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

/** The Mekong's course, source to sea (simplified). */
export const RIVER: LL[] = [[94.68, 33.75], [95.6, 33.0], [96.5, 32.2], [97.18, 31.14], [97.9, 30.1], [98.6, 29.3], [98.9, 28.5], [99.1, 27.6], [99.2, 26.9],
  [99.25, 26.3], [99.4, 25.7], [99.75, 25.1], [100.09, 24.7], [100.45, 24.62], [100.37, 24.03], [100.35, 23.4], [100.42, 22.65], [100.79, 22.0],
  [101.1, 21.5], [101.0, 21.1], [100.7, 20.85], [100.4, 20.6], [100.09, 20.35], [100.41, 20.26], [100.6, 20.1], [101.13, 19.9], [101.6, 20.0],
  [102.14, 19.89], [101.82, 19.25], [101.6, 18.6], [101.41, 18.2], [101.66, 17.9], [102.1, 18.1], [102.6, 17.97], [102.74, 17.88], [103.2, 18.3],
  [103.65, 18.38], [104.2, 18.0], [104.78, 17.4], [104.75, 16.55], [105.2, 15.9], [105.5, 15.4], [105.8, 15.12], [105.85, 14.5], [105.85, 13.95],
  [105.97, 13.52], [106.02, 12.49], [105.46, 11.99], [104.93, 11.56], [105.24, 10.8], [105.63, 10.46], [106.36, 10.36], [106.78, 10.25]];
export const SOURCE: LL = RIVER[0]!;
export const TAP: LL = [99.25, 26.3];
export const TRIANGLE: LL = [100.09, 20.35];
export const DELTA_ARMS: LL[][] = [
  [[106.36, 10.36], [106.6, 10.1], [106.7, 9.95]],
  [[105.95, 10.4], [106.3, 10.05], [106.55, 9.7]],
  [[105.24, 10.8], [105.43, 10.38], [105.78, 10.03], [106.2, 9.5]],
];
export const CHINA_DAMS: LL[] = [[98.75, 29.0], [98.9, 28.3], [99.05, 27.6], [99.2, 26.9], [99.25, 26.3], [99.4, 25.7], [99.75, 25.1], [100.09, 24.7],
  [100.45, 24.62], [100.37, 24.03], [100.35, 23.4], [100.42, 22.65], [100.79, 22.0]];
export const LAOS_DAMS: LL[] = [[101.82, 19.25], [105.85, 13.95]];
export const WIDE: Frame = { center: [100.6, 21.0], scale: 1750 };

const ONLY = ["China", "Myanmar", "Laos", "Thailand", "Cambodia", "Vietnam", "India", "Bangladesh", "Bhutan", "Nepal", "Malaysia", "Taiwan", "Mongolia", "Philippines", "Indonesia"];

export const mix = (a: Frame, b: Frame, k: number): Frame => ({
  center: [a.center[0] + (b.center[0] - a.center[0]) * k, a.center[1] + (b.center[1] - a.center[1]) * k],
  scale: a.scale * Math.pow(b.scale / a.scale, k),
});

/** The vintage map of mainland Southeast Asia. */
export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; children?: React.ReactNode }> = ({ f, colors = {}, children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={0.35} detail="50m" only={ONLY} colors={colors}>
    {children}
  </WorldMap>
);

/** The river's course as screen points and the point at fraction `k` along it. */
export const useRiver = () => {
  const at = useAt();
  const xy = RIVER.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  const seg = xy.slice(1).map((p, i) => Math.hypot(p[0] - xy[i]![0], p[1] - xy[i]![1]));
  const total = seg.reduce((a, b) => a + b, 0);
  const point = (k: number): [number, number, number] => {
    let d = Math.max(0, Math.min(1, k)) * total;
    for (let i = 0; i < seg.length; i++) {
      if (d <= seg[i]! || i === seg.length - 1) {
        const a = xy[i]!, b = xy[i + 1]!, u = seg[i]! ? Math.min(1, d / seg[i]!) : 0;
        return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI];
      }
      d -= seg[i]!;
    }
    return [xy[0]![0], xy[0]![1], 0];
  };
  return { xy, total, point };
};

/** The Mekong drawn from its source up to fraction `k`, with a glow and drops shimmering down it. */
export const River: React.FC<{ k?: number; t: number; width?: number; glow?: number; thin?: number }> = ({ k = 1, t, width = 12, glow = 0, thin = 0 }) => {
  const { xy } = useRiver();
  if (xy.length < 2 || k <= 0) return null;
  const d = xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const kk = Math.min(1, k);
  return (
    <g>
      {glow > 0 ? <path d={d} fill="none" stroke="#bff0ff" strokeWidth={width * 4} opacity={0.35 * glow} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" /> : null}
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 7} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#2f9bd6" strokeWidth={width * (1 - 0.5 * thin)} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#bff0ff" strokeWidth={width * 0.35} pathLength={1} strokeDasharray="0.01 0.05" strokeDashoffset={-t / 400} opacity={0.8 * kk} strokeLinecap="round" />
    </g>
  );
};

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** A giant chrome tap with a red wheel; `turn` spins the wheel, `drip` 0..1 drops water from the spout. */
export const Tap: React.FC<{ x: number; y: number; s: number; k: number; turn?: number; drip?: number; t: number }> = ({ x, y, s, k, turn = 0, drip = 0, t }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -200;
  return (
    <g transform={`translate(0 ${drop})`} opacity={Math.min(1, k * 2)}>
      <Block x={x - s * 1.1} y={y - s * 0.9} w={s * 1.3} h={s * 0.4} fill="#c9ccd6" r={s * 0.12} sw={5} />
      <path d={`M${x + s * 0.1},${y - s * 0.9} q${s * 0.5},0 ${s * 0.5},${s * 0.5} l0,${s * 0.45} l${-s * 0.32},0 l0,${-s * 0.4} q0,${-s * 0.15} ${-s * 0.18},${-s * 0.15} Z`} fill="#c9ccd6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <Limb a={[x - s * 0.45, y - s * 0.9]} b={[x - s * 0.45, y - s * 1.3]} w={s * 0.14} color="#9aa0ad" sw={4} />
      <g transform={`rotate(${turn} ${x - s * 0.45} ${y - s * 1.35})`}>
        <Limb a={[x - s * 0.85, y - s * 1.35]} b={[x - s * 0.05, y - s * 1.35]} w={s * 0.16} color="#d6312b" sw={4} />
        <Limb a={[x - s * 0.45, y - s * 1.75]} b={[x - s * 0.45, y - s * 0.95]} w={s * 0.16} color="#d6312b" sw={4} />
        <Ball x={x - s * 0.45} y={y - s * 1.35} r={s * 0.14} fill="#f2b134" sw={3} shadow={false} />
      </g>
      {drip > 0 ? [0, 1, 2].map((i) => {
        const ph = ((t + i * 9) % 27) / 27;
        return <Ball key={i} x={x + s * 0.44} y={y + s * 0.05 + ph * s * 0.9} r={s * 0.07 * Math.min(1, drip)} fill="#5fc3f0" sw={2} shadow={false} />;
      }) : null}
    </g>
  );
};

/** A small boat with a sail, rocking. */
export const Boat: React.FC<{ x: number; y: number; s: number; t: number; color?: string }> = ({ x, y, s, t, color = "#b5452f" }) => (
  <g transform={`rotate(${Math.sin(t / 9) * 5} ${x} ${y})`}>
    <path d={`M${x - s * 0.6},${y - s * 0.15} L${x + s * 0.6},${y - s * 0.15} L${x + s * 0.4},${y + s * 0.12} L${x - s * 0.4},${y + s * 0.12} Z`} fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <Limb a={[x, y - s * 0.15]} b={[x, y - s * 0.85]} w={s * 0.06} color="#4a3a2a" sw={2} />
    <path d={`M${x + s * 0.04},${y - s * 0.82} L${x + s * 0.45},${y - s * 0.25} L${x + s * 0.04},${y - s * 0.25} Z`} fill="#f4efe0" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </g>
);

/** A snowy peak. */
export const Peak: React.FC<{ x: number; y: number; s: number; k?: number }> = ({ x, y, s, k = 1 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(1 ${q}) translate(${-x} ${-y})`}>
      <path d={`M${x - s},${y} L${x},${y - s * 1.2} L${x + s},${y} Z`} fill="#8d7a68" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${x - s * 0.38},${y - s * 0.75} L${x},${y - s * 1.2} L${x + s * 0.38},${y - s * 0.75} L${x + s * 0.15},${y - s * 0.65} L${x},${y - s * 0.8} L${x - s * 0.15},${y - s * 0.65} Z`} fill="#ffffff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

/** A dam wall across the river at (x, y), rising with `k`, a pool of held water behind it with `hold`. */
export const Dam: React.FC<{ x: number; y: number; s: number; k: number; angle?: number; hold?: number }> = ({ x, y, s, k, angle = 0, hold = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${0.4 + 0.6 * q})`} opacity={Math.min(1, k * 2)}>
      {hold > 0 ? <ellipse cx={-s * 0.55} cy={0} rx={s * 0.55 * Math.min(1, hold)} ry={s * 0.42 * Math.min(1, hold)} fill="#2f9bd6" stroke={INK} strokeWidth={3} /> : null}
      <Block x={-s * 0.12} y={-s * 0.5} w={s * 0.24} h={s} fill="#c4bfb4" r={4} sw={4} />
      <rect x={-s * 0.06} y={-s * 0.4} width={s * 0.12} height={s * 0.8} fill="#9a958a" />
    </g>
  );
};

/** A rain cloud raining with `k`. */
export const Cloud: React.FC<{ x: number; y: number; s: number; k: number; t: number }> = ({ x, y, s, k, t }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g opacity={q} transform={`translate(${(1 - q) * -120} 0)`}>
      {[0, 1, 2, 3].map((i) => {
        const ph = ((t * 1.6 + i * 13) % 40) / 40;
        return <Limb key={i} a={[x - s * 0.45 + i * s * 0.3, y + s * 0.3 + ph * s * 0.7]} b={[x - s * 0.5 + i * s * 0.3, y + s * 0.45 + ph * s * 0.7]} w={6} color="#5fc3f0" sw={0} />;
      })}
      <Ball x={x - s * 0.35} y={y} r={s * 0.32} fill="#e8edf2" sw={4} shadow={false} />
      <Ball x={x + s * 0.3} y={y + s * 0.02} r={s * 0.3} fill="#e8edf2" sw={4} shadow={false} />
      <Ball x={x} y={y - s * 0.18} r={s * 0.38} fill="#f4f7fa" sw={4} shadow={false} />
    </g>
  );
};

/** A small fisher on the bank casting a net. */
export const Fisher: React.FC<{ x: number; y: number; s: number; cast: number; t: number; color?: string }> = ({ x, y, s, cast, t, color = "#3f86c9" }) => (
  <g>
    <Limb a={[x - s * 0.08, y - s * 0.45]} b={[x - s * 0.12, y]} w={s * 0.12} color="#3b3046" sw={2} />
    <Limb a={[x + s * 0.08, y - s * 0.45]} b={[x + s * 0.12, y]} w={s * 0.12} color="#3b3046" sw={2} />
    <Block x={x - s * 0.18} y={y - s * 0.95} w={s * 0.36} h={s * 0.55} fill={color} r={s * 0.1} sw={3} />
    <Ball x={x} y={y - s * 1.15} r={s * 0.18} fill="#c9935f" sw={3} />
    <path d={`M${x - s * 0.3},${y - s * 1.28} L${x},${y - s * 1.5} L${x + s * 0.3},${y - s * 1.28} Z`} fill="#e8c770" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <Limb a={[x + s * 0.15, y - s * 0.85]} b={[x + s * 0.5, y - s * (0.9 + 0.3 * Math.sin(t / 8) * (1 - cast))]} w={s * 0.07} color="#c9935f" sw={2} />
    {cast > 0 ? <path d={`M${x + s * 0.5},${y - s * 0.9} q${s * 0.5 * cast},${-s * 0.4} ${s * 1.0 * cast},${s * 0.2} q${-s * 0.3},${s * 0.3} ${-s * 0.6},${s * 0.25}`} fill="none" stroke="#f4efe0" strokeWidth={4} strokeDasharray="8 6" /> : null}
  </g>
);

/** A sign on a post; `k` drops it in; an optional flag on its left. */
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
      <Txt x={flag ? (x - w / 2 + 30 + h * 0.9 + x + w / 2 - 14) / 2 : x} y={top + h * 0.52} size={size} fill={fg}>{text}</Txt>
    </g>
  );
};

/** A question mark sign, popping on `k`. */
export const QMark: React.FC<{ x: number; y: number; size: number; k: number; t: number }> = ({ x, y, size, k, t }) => {
  if (k <= 0) return null;
  const s = Math.min(1.1, k) * (1 + 0.04 * Math.sin(t / 6));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Glow x={0} y={0} r={size * 0.8} color="#ffe08a" o={0.5} />
      <Ball x={0} y={0} r={size * 0.45} fill="#f2b134" />
      <text x={0} y={size * 0.17} fontFamily="Poppins" fontWeight={900} fontSize={size * 0.55} textAnchor="middle" fill={INK}>?</text>
    </g>
  );
};

/** A flag on a pole planted at (x, y), dropping in with `k`. */
export const Pole: React.FC<{ x: number; y: number; flag: string; k: number; t: number; w?: number }> = ({ x, y, flag, k, t, w = 120 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -160, top = y - 180 + drop, h = (w * 2) / 3;
  return (
    <g opacity={Math.min(1, k * 2)}>
      <Limb a={[x, y + drop]} b={[x, top]} w={10} color="#6b4a2a" sw={3} />
      <g transform={`skewY(${Math.sin(t / 7) * 3})`} style={{ transformOrigin: `${x}px ${top}px` }}>
        <FlagArt name={flag} x={x} y={top} w={w} h={h} />
        <rect x={x} y={top} width={w} height={h} fill="none" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};

export default Map;
