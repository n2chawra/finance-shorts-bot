// Shared pieces for "Aapke state ke naam ka matlab kya hai?" (India Maps: what each state's name means). India's official
// map (flat/india.tsx) fills state by state, north to the north-east, a chalk blackboard writing each name's meaning
// (the words come from the script's params.labels, taken from the topic's sourced items); the states whose meaning is
// debated go grey with a question mark. Every figure comes from params.fig.
import React from "react";
import { INK, STROKE, Txt } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { useAt } from "../../flat/map";
import { CoastSurf, IndiaMap, SeaRipples, StateTag, frameOf, lerpFrame, stateColours, type StateFx } from "../../flat/india";

export { lerpFrame, StateTag };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const HOOK = ["Meghalaya"];
export const NORTH = ["Ladakh", "Himachal Pradesh", "Punjab"];
export const MIDDLE = ["Rajasthan", "Uttar Pradesh", "Madhya Pradesh"];
export const EAST = ["Bihar", "Jharkhand"];
export const PROMISE = ["Sikkim"];
export const NE = ["Manipur", "Arunachal Pradesh"];
export const PAINT = [...HOOK, ...PROMISE, ...NORTH, ...MIDDLE, ...EAST, ...NE];
/** The states and UTs whose meaning the source gives as debated (the topic's verify list). */
export const GREY = ["Assam", "Goa", "Kerala", "Maharashtra", "West Bengal", "Telangana", "Haryana", "Chhattisgarh", "Tripura", "Nagaland", "Delhi"];
export const GREY_C = "#8b8f96";

const TONES = ["#e8453c", "#f08a3c", "#ffc43d", "#2fb5a5", "#3d8bd9", "#b467c9", "#e66aa0", "#8fbf3f"];
export const COLOUR: Record<string, string> = { ...stateColours(TONES, PAINT, 2), Meghalaya: "#2fb5a5" };

const up = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - px / (f.scale * Math.PI / 180)], scale: f.scale });
const fit = (names: string[], pad: number, h = 820, lift = -130): Frame => up(frameOf(names, 1080, h, pad), lift);

export const F = {
  india: fit(["India"], 40, 1000, -200),
  meghalaya: fit(["Meghalaya", "Assam"], 120),
  ladakh: fit(["Ladakh"], 120),
  north: fit(["Himachal Pradesh", "Punjab", "Haryana"], 120),
  raj: fit(["Rajasthan"], 110),
  heart: fit(["Uttar Pradesh", "Madhya Pradesh", "Rajasthan"], 70),
  mp: fit(["Madhya Pradesh"], 120),
  east: fit(["Bihar", "Jharkhand", "West Bengal"], 90),
  sikkim: fit(["Sikkim", "Meghalaya"], 170),
  ne: fit(["Arunachal Pradesh", "Manipur", "Sikkim", "Nagaland", "Assam"], 70),
  south: fit(["Maharashtra", "Telangana", "Goa", "Kerala"], 80),
} satisfies Record<string, Frame>;

export const painted = (names: string[]): Record<string, StateFx> => Object.fromEntries(names.map((n) => [n, { fill: COLOUR[n]! }]));
export const greyed = (names: string[], k = 1): Record<string, StateFx> => Object.fromEntries(names.map((n) => [n, { fill: GREY_C, k }]));

/** The map with the camera at `frame`. */
export const MapView: React.FC<{ frame: Frame; states: Record<string, StateFx>; dim?: number; t?: number; children?: React.ReactNode }> = ({ frame, states, dim = 0.4, t = 0, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim}>
    <g data-probe="skip"><SeaRipples t={t} gap={56} /><CoastSurf t={t} k={0.8} /></g>
    {children}
  </IndiaMap>
);

/** A chalk blackboard on two strings (screen pixels, its middle at x, y): `text` writes on left to right as `write` goes
 * 0 -> 1; `hit` punches it on a word; `wipe` 0 -> 1 rubs it out. */
export const Blackboard: React.FC<{ x: number; y: number; k: number; text: string; write?: number; hit?: number; wipe?: number; w?: number; h?: number; size?: number }> = ({ x, y, k, text, write = 1, hit, wipe = 0, w = 860, h = 230, size }) => {
  if (k <= 0) return null;
  const fs = size ?? Math.max(48, Math.min(84, (w - 90) / Math.max(1, text.length * 0.5)));
  const q = Math.max(0, Math.min(1, write)) * (1 - Math.max(0, Math.min(1, wipe)));
  const drop = (1 - Math.min(1, k)) * -260;
  return (
    <Alive x={x} y={y - h / 2} k={k} hit={hit} idle={0.4}>
      <g transform={`translate(${x} ${y + drop})`}>
        <line x1={-w * 0.3} y1={-h / 2} x2={0} y2={-h / 2 - 90} stroke={INK} strokeWidth={5} />
        <line x1={w * 0.3} y1={-h / 2} x2={0} y2={-h / 2 - 90} stroke={INK} strokeWidth={5} />
        <circle cx={0} cy={-h / 2 - 92} r={10} fill="#b8894f" stroke={INK} strokeWidth={4} />
        <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} rx={14} fill={INK} opacity={0.4} />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="#8a5a32" stroke={INK} strokeWidth={STROKE} />
        <rect x={-w / 2 + 18} y={-h / 2 + 18} width={w - 36} height={h - 36} rx={8} fill="#2f4a3a" />
        <defs><clipPath id={`bb${Math.round(x)}${Math.round(y)}`}><rect x={-w / 2} y={-h / 2} width={w * q} height={h} /></clipPath></defs>
        <g clipPath={`url(#bb${Math.round(x)}${Math.round(y)})`}>
          <Txt x={0} y={6} size={fs} fill="#f4f1e6" weight={700}>{text}</Txt>
        </g>
        {q > 0 && q < 1 ? <circle cx={-w / 2 + w * q} cy={20} r={10} fill="#ffffff" /> : null}
      </g>
    </Alive>
  );
};

/** A question mark in a white disc (screen pixels). */
export const Question: React.FC<{ x: number; y: number; k: number; r?: number; bob?: number }> = ({ x, y, k, r = 46, bob = 0 }) => {
  if (k <= 0) return null;
  const s = 0.92 + 0.08 * Math.min(1, k) + 0.15 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <circle cx={5} cy={7} r={r} fill={INK} opacity={0.35} />
      <circle r={r} fill="#ffffff" stroke={INK} strokeWidth={7} />
      <Txt x={0} y={4} size={r * 1.4} fill="#e8453c" weight={900}>?</Txt>
    </g>
  );
};

/** A question mark pinned on a state's middle. */
export const QOn: React.FC<{ at: LL; k: number; r?: number; bob?: number }> = ({ at, k, r, bob }) => {
  const xy = useAt()(at);
  return xy ? <Question x={xy[0]} y={xy[1]} k={k} r={r} bob={bob} /> : null;
};

/** A screen point for a map point. */
export const At: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

/** A rain cloud (screen pixels) drifting with `t`, drizzling when `rain` > 0. */
export const Cloud: React.FC<{ x: number; y: number; s: number; t: number; rain?: number; o?: number }> = ({ x, y, s, t, rain = 0, o = 1 }) => (
  <g transform={`translate(${x + 14 * Math.sin(t / 40)} ${y}) scale(${s})`} opacity={o} data-probe="skip">
    {rain > 0 ? [-50, -20, 10, 40, 70].map((dx, i) => {
      const ph = ((t * 6 + i * 23) % 70);
      return <line key={i} x1={dx} y1={40 + ph} x2={dx - 8} y2={62 + ph} stroke="#9fd4ff" strokeWidth={6} strokeLinecap="round" opacity={rain * (1 - ph / 70)} />;
    }) : null}
    <ellipse cx={4} cy={40} rx={110} ry={16} fill={INK} opacity={0.25} />
    <circle cx={-50} cy={10} r={44} fill="#e9eef3" stroke={INK} strokeWidth={6} />
    <circle cx={10} cy={-14} r={58} fill="#f4f7fa" stroke={INK} strokeWidth={6} />
    <circle cx={66} cy={12} r={40} fill="#e9eef3" stroke={INK} strokeWidth={6} />
    <rect x={-90} y={10} width={190} height={40} rx={20} fill="#e9eef3" />
    <line x1={-88} y1={50} x2={100} y2={50} stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);

/** A palace roof (screen pixels, its foot at x, y) rising with `k`. */
export const Palace: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (k <= 0 ? null : (
  <g transform={`translate(${x} ${y + (1 - Math.min(1, k)) * 60}) scale(${Math.min(1, k)})`} data-probe="skip">
    <rect x={-60} y={-50} width={120} height={50} fill="#f4ead2" stroke="#1d1a2b" strokeWidth={5} />
    <path d="M -80 -50 L 0 -100 L 80 -50 Z" fill="#e8453c" stroke="#1d1a2b" strokeWidth={5} strokeLinejoin="round" />
    <path d="M -50 -100 L 0 -130 L 50 -100 Z" fill="#ffc43d" stroke="#1d1a2b" strokeWidth={5} strokeLinejoin="round" />
    <rect x={-14} y={-34} width={28} height={34} fill="#6b4a2f" />
  </g>
));

export default MapView;
