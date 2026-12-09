// Shared pieces for "Chicken's Neck: India ka sabse patla gala kitna chauda?" (the Siliguri Corridor). Device: the zoom
// to the corridor with its measure on a ruler sign, on India's official map (flat/india.tsx). Every figure comes from
// params.fig.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { IndiaMap, SeaRipples, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const NE = ["Sikkim", "Assam", "Arunachal Pradesh", "Nagaland", "Manipur", "Mizoram", "Tripura", "Meghalaya"];
export const NE_FILL: Record<string, string> = {
  Sikkim: "#e76f51", Assam: "#2a9d8f", "Arunachal Pradesh": "#f4a261", Nagaland: "#8ab17d", Manipur: "#e9c46a",
  Mizoram: "#6d9dc5", Tripura: "#d1495b", Meghalaya: "#b5838d",
};
export const STRIP = "#ffd84a", NEP = "#c9b79c", GREEN = "#3fae6a", RED = "#e8453c", SAFF = "#f08a3c";
/** The corridor's spine (lon, lat): up from Kishanganj past Siliguri, then east through Jalpaiguri to Assam. */
export const AXIS: LL[] = [[87.95, 25.95], [88.12, 26.35], [88.3, 26.68], [88.6, 26.72], [89.1, 26.6], [89.85, 26.42]];
/** The narrowest stretch: Nepal's edge to Bangladesh's edge, as the map data draws them. */
export const NARROW: { nepal: LL; bangla: LL; mid: LL } = { nepal: [88.168, 26.763], bangla: [88.385, 26.624], mid: [88.27, 26.69] };
export const AT = { siliguri: [88.43, 26.72] as LL, nepal: [87.2, 27.3] as LL, bangla: [89.6, 24.6] as LL, bhutan: [90.4, 27.4] as LL, ne: [93.2, 26.2] as LL } satisfies Record<string, LL>;

const lift = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - (px / f.scale) * (180 / Math.PI)], scale: f.scale });
const fit = (names: string[], pad: number, px = 230): Frame => lift(frameOf(names, 1080, 1360, pad), px);
const on = (ll: LL, scale: number, px = 230): Frame => lift({ center: ll, scale }, px);
const EAST = fit(["West Bengal", ...NE], 60, 220);
export const F = {
  india: fit(["India"], 70, 200),
  east: EAST,
  ne: fit(NE, 70, 230),
  corridor: on([88.45, 26.6], EAST.scale * 3.2, 230),
  narrow: on([88.28, 26.68], EAST.scale * 5.2, 260),
  neighbours: on([88.9, 26.7], EAST.scale * 1.9, 230),
} satisfies Record<string, Frame>;

/** The rest of India brushed in a calm colour as `k` goes 0 -> 1 (the side of the strip the viewer lives on). */
const MAIN = ["West Bengal", "Bihar", "Jharkhand", "Odisha", "Uttar Pradesh", "Chhattisgarh", "Madhya Pradesh", "Rajasthan", "Gujarat", "Maharashtra", "Telangana", "Andhra Pradesh", "Karnataka", "Tamil Nadu", "Kerala", "Punjab", "Haryana", "Uttarakhand", "Himachal Pradesh", "Jammu and Kashmir", "Ladakh", "Goa", "Delhi"];
export const mainland = (k: number): Record<string, StateFx> =>
  k <= 0 ? {} : Object.fromEntries(MAIN.map((n, i) => [n, { fill: i % 3 === 0 ? "#f3d9a0" : i % 3 === 1 ? "#e9cf9a" : "#f6e3b4", paint: Math.min(1, k * 1.4 - i * 0.015) }]));
/** The northeast painted, each state at its own k (0..1). */
export const northeast = (ks: Partial<Record<string, number>>, lift = 0): Record<string, StateFx> =>
  Object.fromEntries(NE.filter((n) => (ks[n] ?? 0) > 0).map((n) => [n, { fill: NE_FILL[n]!, paint: Math.min(1, ks[n]!), lift: lift + 0.4 * Math.min(1, ks[n]!) }]));

export const MapView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; children?: React.ReactNode }> = ({ frame, states = {}, dim = 0.5, children }) => {
  const t = useCurrentFrame();
  return (
    <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet="#f1e6cd">
      <SeaRipples t={t} gap={80} />
      <Towns />
      {children}
    </IndiaMap>
  );
};

/** Towns dotted over the east so the land never reads as an empty sheet. */
const TOWNS: LL[] = [[88.43, 26.72], [88.72, 26.52], [89.45, 26.32], [87.95, 26.1], [88.26, 27.04], [88.6, 27.33], [91.74, 26.14], [94.1, 26.2], [93.95, 24.8], [92.72, 23.73],
  [91.28, 23.83], [91.88, 25.57], [93.6, 27.08], [88.1, 25.0], [87.3, 25.6], [88.36, 22.57], [89.9, 26.48], [90.6, 26.4], [92.8, 26.6], [94.6, 27.5], [95.3, 27.3], [94.2, 25.67]];
const Towns: React.FC = () => {
  const at = useAt();
  return (
    <>
      {TOWNS.map((ll, i) => {
        const xy = at(ll);
        if (!xy) return null;
        return <g key={i} data-probe="skip"><circle cx={xy[0]} cy={xy[1]} r={13} fill="#ffffff" opacity={0.5} /><circle cx={xy[0]} cy={xy[1]} r={7} fill={INK} opacity={0.7} /></g>;
      })}
    </>
  );
};

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <>{children(xy[0], xy[1])}</>;
};

/** The corridor as a glowing band along its spine: about 22 km wide in map units (0.2 degrees), drawn on with `k`,
 * brightened by `glow` (0..1); `pinch` squeezes it a little on the word. */
export const Strip: React.FC<{ k: number; glow?: number; t: number; pinch?: number }> = ({ k, glow = 0, t, pinch = 0 }) => {
  const at = useAt();
  if (k <= 0) return null;
  const pts = AXIS.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (pts.length < 2) return null;
  const a = at([88, 26]), b = at([88.2, 26]);
  const px = a && b ? Math.abs(b[0] - a[0]) : 20;
  const w = Math.max(18, px * (1 - 0.25 * pinch));
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const q = Math.max(0, Math.min(1, k)), breathe = 0.85 + 0.15 * Math.sin(t / 9);
  return (
    <g data-probe="skip">
      <path d={d} fill="none" stroke={STRIP} strokeOpacity={0.28 * breathe + 0.25 * glow} strokeWidth={w * 2.4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={q < 1 ? `${q} 1` : undefined} />
      <path d={d} fill="none" stroke={STRIP} strokeOpacity={0.75} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={q < 1 ? `${q} 1` : undefined} />
      <path d={d} fill="none" stroke="#ffffff" strokeOpacity={0.8} strokeWidth={Math.max(3, w * 0.12)} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="14 12" strokeDashoffset={-t * 1.5} />
    </g>
  );
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A big sign (a figure from params.fig and its unit) at screen (x, y), stamping in with `k`. */
export const Sign: React.FC<{ x: number; y: number; k: number; value: string; unit?: string; fill?: string; rot?: number }> = ({ x, y, k, value, unit, fill = RED, rot = -4 }) => {
  if (k <= 0) return null;
  const W = unit ? 520 : 380, H = 170, s = 1 + (1 - Math.min(1, k)) * 0.9;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${s}) rotate(${rot})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 9} y={-H / 2 + 12} width={W} height={H} rx={26} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={26} fill={fill} sw={STROKE} shadow={false} />
      <rect x={-W / 2 + 14} y={-H / 2 + 14} width={W - 28} height={H - 28} rx={18} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="12 9" />
      <Txt x={0} y={4} size={unit ? 92 : 120} fill="#ffffff" weight={900}>{unit ? `${value} ${unit}` : value}</Txt>
    </g>
  );
};

/** A yellow ruler laid from screen point a to b, drawn on with `k`, with ticks and two end caps. */
export const Ruler: React.FC<{ a: [number, number]; b: [number, number]; k: number; tick?: number }> = ({ a, b, k, tick = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * q, ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const n = Math.max(2, Math.floor(L / 34));
  return (
    <g transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`}>
      <rect x={-10} y={-26 + 8} width={L + 20} height={52} rx={8} fill={INK} opacity={0.35} />
      <rect x={-10} y={-26} width={L + 20} height={52} rx={8} fill="#ffd23f" stroke={INK} strokeWidth={5} />
      {Array.from({ length: n }, (_, i) => <line key={i} x1={i * 34} y1={-26} x2={i * 34} y2={i % 5 === 0 ? 4 : -8} stroke={INK} strokeWidth={4} />)}
      {[0, L].map((x, i) => <g key={i} transform={`translate(${x} 0) scale(${1 + 0.4 * tick})`}><line x1={0} y1={-60} x2={0} y2={60} stroke={RED} strokeWidth={10} strokeLinecap="round" /></g>)}
    </g>
  );
};

/** A hanging board on a post, its foot at screen (x, y); `k` drops it, `swing` rocks it. */
export const Board: React.FC<{ x: number; y: number; k: number; t: number; text: string; swing?: number; fill?: string; size?: number }> = ({ x, y, k, t, text, swing = 0, fill = "#5a6170", size = 60 }) => {
  if (k <= 0) return null;
  const W = Math.max(240, text.length * size * 0.62 + 90), H = size * 1.9, drop = (1 - Math.min(1, k)) * -300;
  const rot = Math.sin(t / 6) * 6 * swing + Math.sin(t / 17) * 1.2;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y + drop})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={0} cy={4} rx={36} ry={10} fill={INK} opacity={0.3} />
      <line x1={0} y1={0} x2={0} y2={-200} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={-200} stroke="#8a6a45" strokeWidth={7} strokeLinecap="round" />
      <g transform={`translate(0 ${-200}) rotate(${rot})`}>
        <rect x={-W / 2 + 8} y={-H + 10} width={W} height={H} rx={16} fill={INK} opacity={0.35} />
        <Block x={-W / 2} y={-H} w={W} h={H} r={16} fill={fill} sw={STROKE} shadow={false} />
        <Txt x={0} y={-H / 2 + 2} size={size} fill="#ffffff" weight={800}>{text}</Txt>
      </g>
    </g>
  );
};

/** A small truck, nose along +x, at (x, y) turned `rot`. */
export const Truck: React.FC<{ x: number; y: number; rot?: number; s?: number; t?: number }> = ({ x, y, rot = 0, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 3) * 1.5}) rotate(${rot}) scale(${s})`}>
    <rect x={-60} y={-22} width={120} height={56} rx={6} fill={INK} opacity={0.3} transform="translate(5 8)" />
    <rect x={-60} y={-28} width={84} height={56} rx={6} fill="#e76f51" stroke={INK} strokeWidth={5} />
    <rect x={24} y={-22} width={38} height={44} rx={8} fill="#f4d35e" stroke={INK} strokeWidth={5} />
    <rect x={40} y={-14} width={14} height={28} rx={3} fill="#9cc7e0" stroke={INK} strokeWidth={3} />
  </g>
);

/** A small train of three coaches, nose along +x, at (x, y) turned `rot`. */
export const Train: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${-i * 92} 0)`}>
        <rect x={-42} y={-20} width={86} height={44} rx={8} fill={INK} opacity={0.3} transform="translate(5 8)" />
        <rect x={-42} y={-22} width={86} height={44} rx={i === 0 ? 18 : 8} fill={i === 0 ? "#2a6f97" : "#3f8fc0"} stroke={INK} strokeWidth={5} />
        <rect x={-30} y={-10} width={60} height={14} rx={4} fill="#e9f4fb" stroke={INK} strokeWidth={3} />
      </g>
    ))}
  </g>
);

/** Pinch arrows pointing at screen (x, y) from left and right, closing as `k` goes 0 -> 1. */
export const Pinch: React.FC<{ x: number; y: number; k: number; rot?: number }> = ({ x, y, k, rot = 0 }) => {
  if (k <= 0) return null;
  const gap = 230 - 120 * Math.min(1, k);
  const arrow = (dir: number) => (
    <g transform={`translate(${dir * gap} 0) scale(${dir} 1)`}>
      <path d="M 0 0 L 70 -46 L 70 -18 L 150 -18 L 150 18 L 70 18 L 70 46 Z" fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
  return <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={Math.min(1, k * 2)}>{arrow(-1)}{arrow(1)}</g>;
};

/** A big question mark on a round badge at (x, y). */
export const Question: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => {
  if (k <= 0) return null;
  const s = Math.min(1, k) * (1 + 0.04 * Math.sin(t / 8));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={8} cy={12} r={110} fill={INK} opacity={0.35} />
      <circle cx={0} cy={0} r={110} fill="#2a9d8f" stroke={INK} strokeWidth={STROKE + 2} />
      <Txt x={0} y={8} size={170} fill="#ffffff" weight={900}>?</Txt>
    </g>
  );
};

/** A picture card (a mountain for Sikkim, a waterfall for Meghalaya) standing at (x, y). */
export const Card: React.FC<{ x: number; y: number; k: number; kind: "mountain" | "falls"; t: number; o?: number; s?: number }> = ({ x, y, k, kind, t, o = 1, s: size = 1 }) => {
  if (k <= 0 || o <= 0) return null;
  const s = Math.min(1, k) * size;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${kind === "mountain" ? -5 : 5})`} opacity={o}>
      <rect x={-130 + 9} y={-110 + 12} width={260} height={220} rx={20} fill={INK} opacity={0.35} />
      <rect x={-130} y={-110} width={260} height={220} rx={20} fill="#fffaf0" stroke={INK} strokeWidth={STROKE} />
      <rect x={-110} y={-90} width={220} height={180} rx={10} fill="#bfe3f5" />
      {kind === "mountain" ? (
        <g>
          <path d="M -110 90 L -40 -50 L 0 10 L 40 -70 L 110 90 Z" fill="#7d8b99" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 40 -70 L 22 -34 L 40 -42 L 56 -36 Z M -40 -50 L -54 -22 L -40 -30 L -28 -24 Z" fill="#ffffff" />
        </g>
      ) : (
        <g>
          <path d="M -110 -20 L -30 -20 L -30 90 L -110 90 Z M 30 -20 L 110 -20 L 110 90 L 30 90 Z" fill="#4f8f5b" stroke={INK} strokeWidth={5} />
          <rect x={-30} y={-20} width={60} height={110} fill="#e9f8ff" />
          {[0, 1, 2].map((i) => <line key={i} x1={-18 + i * 18} y1={-20 + ((t * 4 + i * 20) % 40)} x2={-18 + i * 18} y2={10 + ((t * 4 + i * 20) % 40)} stroke="#6fb7e0" strokeWidth={6} strokeLinecap="round" />)}
        </g>
      )}
    </g>
  );
};

export default MapView;
