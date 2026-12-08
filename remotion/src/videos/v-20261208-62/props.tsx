// Shared pieces for "Italy bada ya Maharashtra?" (India Maps; device: three European countries lifted and laid on three
// states at true scale, two near-misses and one reversal). Every figure comes from params.fig.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { Lift, useAt } from "../../flat/map";
import { IndiaMap, SeaRipples, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const UP = "Uttar Pradesh", MP = "Madhya Pradesh", MH = "Maharashtra", RJ = "Rajasthan", GJ = "Gujarat";
export const UP_C = "#f2c23a", MP_C = "#3fae6a", MH_C = "#f08a3c", RJ_C = "#d97a9b", GJ_C = "#4f97d6";
export const UK_C = "#2c4a9a", PL_C = "#dc143c", IT_C = "#1f8a4c", RED = "#e8453c", GOLD = "#ffd84a";

/** Each state's middle (where its country is laid) and each country's hover spot in the first frame. */
export const AT = {
  up: [80.7, 27.0] as LL, mp: [78.3, 23.5] as LL, mh: [76.2, 19.2] as LL, rj: [73.9, 26.6] as LL, gj: [71.6, 22.6] as LL,
  ukHover: [86.5, 33.8] as LL, plHover: [88.6, 16.8] as LL, itHover: [76.0, 5.6] as LL,
};
/** The India map is equirectangular: a country laid at latitude `lat` is stretched east-west by 1 / cos(lat). */
export const sxAt = (lat: number) => 1 / Math.cos((lat * Math.PI) / 180);
export const mix = (a: LL, b: LL, k: number): LL => { const q = Math.max(0, Math.min(1, k)); return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; };

const PX_DEG = 180 / Math.PI;
const upper = (focus: string[], pad = 90, lift = 120): Frame => {
  const f = frameOf(focus, 1080, 1560, pad);
  return { center: [f.center[0], f.center[1] - (lift * PX_DEG) / f.scale], scale: f.scale };
};
export const F = {
  india: upper(["India"], 30, 120),
  north: upper([UP, MP, MH], 40, 130),
  up: upper([UP], 110, 140),
  mp: upper([MP], 110, 140),
  mh: upper([MH], 120, 140),
  west: upper([MH, GJ], 50, 140),
  nw: upper([RJ, GJ], 70, 140),
} satisfies Record<string, Frame>;

export const MapView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; children?: React.ReactNode }> = ({ frame, states, dim = 0.5, children }) => {
  const t = useCurrentFrame();
  return (
    <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet="#f1e6cd" names neighbourNames>
      <SeaRipples t={t} gap={70} />
      {children}
    </IndiaMap>
  );
};

/** A country laid at `to` at the same scale, filled with its flag. */
export const Laid: React.FC<{ name: string; to: LL; fill: string; flagK?: number; o?: number; up?: number }> = ({ name, to, fill, flagK = 0.9, o = 1, up = 0 }) =>
  o <= 0 ? null : <g opacity={o} transform={`translate(0 ${-up})`}><Lift name={name} to={to} k={1} fill={fill} flag={name} flagK={flagK} sx={sxAt(to[1])} /></g>;

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

/** A share board (title over a big value), dropping in with `k`. */
export const Board: React.FC<{ x: number; y: number; k: number; title: string; value: string; bg?: string; w?: number }> = ({ x, y, k, title, value, bg = "#1f4f6a", w = 560 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -260;
  return (
    <g transform={`translate(${x} ${y + drop})`} opacity={Math.min(1, k * 2)}>
      <rect x={-w / 2 + 10} y={-88} width={w} height={200} rx={26} fill={INK} opacity={0.4} />
      <Block x={-w / 2} y={-100} w={w} h={200} r={26} fill={bg} sw={STROKE} shadow={false} />
      <rect x={-w / 2 + 16} y={-84} width={w - 32} height={168} rx={16} fill="none" stroke="#ffffff" strokeWidth={5} opacity={0.8} />
      <Txt x={0} y={-38} size={48} fill="#ffffff" weight={700}>{title}</Txt>
      <Txt x={0} y={42} size={84} fill={GOLD} weight={900}>{value}</Txt>
    </g>
  );
};

export const Question: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 70 }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1.15, k)})`}>
      <circle cx={6} cy={8} r={r} fill={INK} opacity={0.35} />
      <circle cx={0} cy={0} r={r} fill={GOLD} stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={6} size={r * 1.25} fill={INK} weight={900}>?</Txt>
    </g>
  );
};

/** A two-sided scoreboard: Europe's ticks on the left, India's on the right. */
export const Score: React.FC<{ x: number; y: number; k: number; eu: number; in_: number; hitEu?: number; hitIn?: number }> = ({ x, y, k, eu, in_, hitEu = 0, hitIn = 0 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -300, W = 600, H = 210;
  const tick = (cx: number, cy: number, s: number, key: string) => (
    <g key={key} transform={`translate(${cx} ${cy}) scale(${s})`}><circle r={30} fill="#ffffff" stroke={INK} strokeWidth={5} /><path d="M -14 0 L -3 12 L 16 -12" stroke="#2f9e4f" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
  );
  return (
    <g transform={`translate(${x} ${y + drop})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 10} y={-H / 2 + 12} width={W} height={H} rx={26} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={26} fill="#24324a" sw={STROKE} shadow={false} />
      <line x1={0} y1={-H / 2 + 20} x2={0} y2={H / 2 - 20} stroke="#ffffff" strokeWidth={4} opacity={0.6} />
      <Txt x={-W / 4} y={-52} size={48} fill="#ffffff" weight={800}>यूरोप</Txt>
      <Txt x={W / 4} y={-52} size={48} fill="#ffffff" weight={800}>भारत</Txt>
      {Array.from({ length: Math.floor(eu) }, (_, i) => tick(-W / 4 - 40 + i * 80, 40, 1 + 0.3 * hitEu, `e${i}`))}
      {Array.from({ length: Math.floor(in_) }, (_, i) => tick(W / 4 + i * 80, 40, 1 + 0.4 * hitIn, `i${i}`))}
    </g>
  );
};

/** A magnifying glass (lens middle at x, y). */
export const Magnifier: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 120 }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1, k)})`} data-probe="skip">
      <line x1={r * 0.7} y1={r * 0.7} x2={r * 1.6} y2={r * 1.6} stroke={INK} strokeWidth={34} strokeLinecap="round" />
      <line x1={r * 0.7} y1={r * 0.7} x2={r * 1.6} y2={r * 1.6} stroke="#8a5a2a" strokeWidth={22} strokeLinecap="round" />
      <circle r={r} fill="#ffffff" fillOpacity={0.18} stroke={INK} strokeWidth={14} />
      <circle r={r} fill="none" stroke="#d7dde3" strokeWidth={6} />
      <path d={`M ${-r * 0.55} ${-r * 0.3} A ${r * 0.6} ${r * 0.6} 0 0 1 ${-r * 0.2} ${-r * 0.6}`} stroke="#ffffff" strokeWidth={10} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** A tape measure unrolling from (x, y) to the right by `k` of `len` px. */
export const Tape: React.FC<{ x: number; y: number; k: number; len: number; rot?: number }> = ({ x, y, k, len, rot = 0 }) => {
  if (k <= 0) return null;
  const L = len * Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} data-probe="skip">
      <rect x={0} y={-22} width={L} height={44} fill={GOLD} stroke={INK} strokeWidth={5} />
      {Array.from({ length: Math.floor(L / 30) }, (_, i) => <line key={i} x1={i * 30 + 15} y1={-22} x2={i * 30 + 15} y2={i % 5 === 0 ? 8 : -6} stroke={INK} strokeWidth={4} />)}
      <circle cx={-40} cy={0} r={60} fill="#e8453c" stroke={INK} strokeWidth={STROKE} />
      <circle cx={-40} cy={0} r={18} fill="#ffffff" stroke={INK} strokeWidth={4} />
    </g>
  );
};

export default MapView;
