// Shared pieces for "Ek poora desh Keralam mein samaa jayega?" (India Maps; device: a neighbour lifted and laid on a
// state at the same scale: Bhutan on Keralam, Nepal on Andhra Pradesh, Sri Lanka inside Tamil Nadu). Every figure
// comes from params.fig.
import React from "react";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { Lift, useAt } from "../../flat/map";
import { IndiaMap, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const KL = "Kerala", TN = "Tamil Nadu", AP = "Andhra Pradesh";
export const KL_C = "#3fae6a", TN_C = "#f08a3c", AP_C = "#f2c23a";
export const BT_C = "#ff8c1a", NP_C = "#c8102e", LK_C = "#8d153a", RED = "#e8453c";

/** Where each country is laid (the state's middle). */
export const AT: Record<string, LL> = {
  [KL]: [76.35, 10.35], [TN]: [78.35, 11.0], [AP]: [79.6, 15.6], bhutan: [90.4, 27.4], nepal: [84.1, 28.3], lanka: [80.7, 7.8],
};
/** The India map is equirectangular: a country laid at latitude `lat` is stretched east-west by 1 / cos(lat). */
export const sxAt = (lat: number) => 1 / Math.cos((lat * Math.PI) / 180);

const PX_DEG = 180 / Math.PI;
export const upper = (focus: string[], pad = 90, lift = 120): Frame => {
  const f = frameOf(focus, 1080, 1560, pad);
  return { center: [f.center[0], f.center[1] - (lift * PX_DEG) / f.scale], scale: f.scale };
};
export const F = {
  india: upper(["India"], 40, 110),
  kl: upper([KL], 150, 150),
  south: upper([KL, TN, "Karnataka"], 60, 130),
  east: upper([AP, "Telangana", "Odisha"], 60, 130),
  hook: upper([KL, TN, AP, "Karnataka", "Telangana"], 40, 130),
} satisfies Record<string, Frame>;
const st0 = upper([TN, KL], 70, 160);
/** The Palk Strait with all of Sri Lanka in frame. */
export const STRAIT: Frame = { center: [st0.center[0] + 2.1, st0.center[1] - 1.3], scale: st0.scale * 0.8 };
/** Where Bhutan hovers before it is laid on Keralam (over Tamil Nadu, east of Keralam). */
export const HOVER: LL = [78.0, 12.9];
/** How far Bhutan has slid toward Keralam in the hook's first frame (and where the loop leaves it). */
export const HOOK_K = 0.6;

export const MapView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; children?: React.ReactNode }> = ({ frame, states, dim = 0.5, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet="#f1e6cd" names neighbourNames>{children}</IndiaMap>
);

/** A country slid from home (k 0) onto `to` (k 1) at the same scale, filled with its flag where the kit has one. */
export const Laid: React.FC<{ name: string; to: LL; k: number; fill: string; flag?: boolean; flagK?: number; o?: number; label?: string }> = ({ name, to, k, fill, flag = true, flagK = 0.9, o = 1, label }) =>
  o <= 0 ? null : <g opacity={o}><Lift name={name} to={to} k={Math.max(0, Math.min(1, k))} fill={fill} flag={flag ? name : undefined} flagK={flagK} sx={sxAt(to[1])} label={label} /></g>;

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

/** A sign board in screen space (a title over a big value), dropping in with `k`. */
export const Board: React.FC<{ x: number; y: number; k: number; title: string; value: string; bg?: string; w?: number }> = ({ x, y, k, title, value, bg = "#1f4f6a", w = 520 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -260;
  const vs = Math.min(84, (w - 70) / Math.max(1, value.length * 0.6));
  return (
    <g transform={`translate(${x} ${y + drop})`} opacity={Math.min(1, k * 2)}>
      <rect x={-w / 2 + 10} y={-100 + 12} width={w} height={200} rx={26} fill={INK} opacity={0.4} />
      <Block x={-w / 2} y={-100} w={w} h={200} r={26} fill={bg} sw={STROKE} shadow={false} />
      <rect x={-w / 2 + 16} y={-84} width={w - 32} height={168} rx={16} fill="none" stroke="#ffffff" strokeWidth={5} opacity={0.8} />
      <Txt x={0} y={-38} size={48} fill="#ffffff" weight={700}>{title}</Txt>
      <Txt x={0} y={42} size={vs} fill="#ffd84a" weight={900}>{value}</Txt>
    </g>
  );
};

export const Question: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 70 }) => {
  if (k <= 0) return null;
  const s = 0.6 + 0.4 * Math.min(1, k) + 0.15 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <circle cx={6} cy={8} r={r} fill={INK} opacity={0.35} />
      <circle r={r} fill="#ffffff" stroke={INK} strokeWidth={8} />
      <Txt x={0} y={4} size={r * 1.4} fill={RED} weight={900}>?</Txt>
    </g>
  );
};

/** A dashed drop target ring pulsing on a spot (screen pixels). */
export const Target: React.FC<{ x: number; y: number; k: number; t: number; r?: number }> = ({ x, y, k, t, r = 120 }) => {
  if (k <= 0) return null;
  const s = 1 + 0.08 * Math.sin(t / 5);
  return (
    <g data-probe="skip" transform={`translate(${x} ${y}) scale(${s * Math.min(1, k)})`} opacity={Math.min(1, k * 2)}>
      <circle r={r} fill="none" stroke="#ffffff" strokeWidth={10} strokeDasharray="26 18" />
      <circle r={r * 0.25} fill="#ffd84a" stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** A balance scale (screen pixels, its foot at x, y): `tilt` -1..1 lowers the left (-) or right (+) pan. */
export const Scale: React.FC<{ x: number; y: number; k: number; tilt: number; left?: React.ReactNode; right?: React.ReactNode }> = ({ x, y, k, tilt, left, right }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -400, a = tilt * 8, rad = (a * Math.PI) / 180, L = 300;
  const ly = -420 - Math.sin(rad) * L, ry = -420 + Math.sin(rad) * L;
  const pan = (px: number, py: number, kid: React.ReactNode) => (
    <g>
      <line x1={px} y1={py} x2={px - 110} y2={py + 150} stroke={INK} strokeWidth={4} />
      <line x1={px} y1={py} x2={px + 110} y2={py + 150} stroke={INK} strokeWidth={4} />
      <path d={`M ${px - 140} ${py + 150} Q ${px} ${py + 230} ${px + 140} ${py + 150} Z`} fill="#d9b25a" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <g transform={`translate(${px} ${py + 110})`}>{kid}</g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y + drop})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={0} cy={6} rx={160} ry={22} fill={INK} opacity={0.3} />
      <Block x={-120} y={-30} w={240} h={30} r={8} fill="#8a6a45" sw={STROKE} shadow={false} />
      <rect x={-14} y={-430} width={28} height={400} fill="#b48a5a" stroke={INK} strokeWidth={4} />
      <line x1={-L * Math.cos(rad)} y1={ly} x2={L * Math.cos(rad)} y2={ry} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <line x1={-L * Math.cos(rad)} y1={ly} x2={L * Math.cos(rad)} y2={ry} stroke="#d9b25a" strokeWidth={12} strokeLinecap="round" />
      <circle cx={0} cy={-420} r={22} fill="#ffd84a" stroke={INK} strokeWidth={5} />
      {pan(-L * Math.cos(rad), ly, left)}
      {pan(L * Math.cos(rad), ry, right)}
    </g>
  );
};

/** A comment bubble (screen pixels). */
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; k: number; text: string; size?: number; o?: number }> = ({ x, y, w, h, k, text, size = 56, o = 1 }) => {
  if (k <= 0 || o <= 0) return null;
  const tail = `M ${-w * 0.28} ${h / 2 - 4} L ${-w * 0.36} ${h / 2 + 62} L ${-w * 0.1} ${h / 2 - 4} Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * Math.min(1.2, k)})`} opacity={Math.min(1, k * 2) * o}>
      <path d={tail} fill="#ffffff" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={4} size={size} fill={INK} weight={800}>{text}</Txt>
    </g>
  );
};

export default MapView;
