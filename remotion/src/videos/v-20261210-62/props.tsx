// Shared pieces for "Mexico aur poora Central America India mein samayega?" Device (the leftover): Mexico's own shape
// and the seven Central American countries lifted onto India's official map (flat/india.tsx, the only India outline)
// at true scale with their flags (flat/map.tsx Lift); India's land is painted gold underneath, so whatever stays
// uncovered shows as gold. Every figure comes from params.fig.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { Lift } from "../../flat/map";
import { IndiaMap, INDIA_STATES, SeaRipples, StateUnion, frameOf, lerpFrame } from "../../flat/india";

export { lerpFrame };
export type LL = [number, number];
export type Frame = { center: LL; scale: number };
export const SAFF = "#f08a3c", GOLD = "#ffcf3a", TEAL = "#2a9d8f", MX = "#2f8f5b", CA = "#4f86c6", NIGHT = "#13314a";

export const lerpN = (t: number, xs: number[], ys: number[]) => {
  const k: number[] = [];
  xs.forEach((x, i) => k.push(i ? Math.max(x, (k[i - 1] ?? x) + 0.01) : x));
  return interpolate(t, k, ys, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

export const MID: LL = [79.4, 22.6];
export const SX = 1 / Math.cos((MID[1] * Math.PI) / 180);
const IND = frameOf(["India"], 1080, 1360, 60);
const up = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - (px * 180) / Math.PI / f.scale], scale: f.scale });
export const F = {
  india: up({ center: IND.center, scale: IND.scale * 1.05 }, 90),
  wide: up({ center: [MID[0] + 4, MID[1] - 2], scale: IND.scale * 0.8 }, 60),
  north: up({ center: [79, 25], scale: IND.scale * 1.35 }, 60),
  south: up({ center: [83, 22], scale: IND.scale * 1.25 }, 60),
};

/** Where Mexico lies on India, and its tilt. */
export const MEX: LL = [78.6, 21.8];
export const MEX_ROT = 58;
/** The seven, each with its hovering spot in the line over the Bay of Bengal and its slot in India's uncovered land. */
export const SEVEN: { name: string; hi: string; line: LL; slot: LL }[] = [
  { name: "Guatemala", hi: "ग्वाटेमाला", line: [86, 19], slot: [84.3, 22.3] },
  { name: "Panama", hi: "पनामा", line: [97, 9], slot: [93.4, 26.2] },
  { name: "Honduras", hi: "होंडुरास", line: [88.5, 16.5], slot: [85.0, 19.9] },
  { name: "Nicaragua", hi: "निकारागुआ", line: [91, 14], slot: [72.6, 25.6] },
  { name: "El Salvador", hi: "अल सल्वाडोर", line: [93, 12.5], slot: [71.0, 22.6] },
  { name: "Costa Rica", hi: "कोस्टा रिका", line: [95, 11], slot: [76.4, 33.6] },
  { name: "Belize", hi: "बेलीज़", line: [84, 21.5], slot: [87.6, 23.6] },
];
export const mix = (a: LL, b: LL, k: number): LL => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/** India's official map, all of India painted gold underneath (so uncovered land shows), sea ripples. */
export const IndiaView: React.FC<{ frame: Frame; gold?: number; children?: React.ReactNode }> = ({ frame, gold = 1, children }) => {
  const t = useCurrentFrame();
  return (
    <IndiaMap w={1080} h={1920} frame={frame} dim={0.45} sheet="#f1e6cd">
      <SeaRipples t={t} gap={80} />
      <g opacity={gold}><StateUnion names={[...INDIA_STATES]} fill={GOLD} /></g>
      {children}
    </IndiaMap>
  );
};

/** A country of the Americas lifted onto India at `at`, `up` px above its shadow, with its flag. */
export const Shape: React.FC<{ name: string; at: LL; up?: number; fill: string; o?: number; rot?: number; flagK?: number }> = ({ name, at, up: u = 0, fill, o = 1, rot = 0, flagK = 1 }) => {
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {u > 2 ? <g opacity={0.3}><Lift name={name} to={[at[0] + 0.4, at[1] - 0.5]} k={1} fill={INK} rot={rot} sx={SX} /></g> : null}
      <g transform={`translate(0 ${-u})`}><Lift name={name} to={at} k={1} fill={fill} flag={name} flagK={flagK} rot={rot} sx={SX} /></g>
    </g>
  );
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

export const Sign: React.FC<{ x: number; y: number; k: number; value: string; unit?: string; fill?: string; rot?: number }> = ({ x, y, k, value, unit, fill = SAFF, rot = -4 }) => {
  if (k <= 0) return null;
  const W = unit ? 600 : 380, H = 170, s = 1 + (1 - Math.min(1, k)) * 0.9;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${s}) rotate(${rot})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 9} y={-H / 2 + 12} width={W} height={H} rx={26} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={26} fill={fill} sw={STROKE} shadow={false} />
      <rect x={-W / 2 + 14} y={-H / 2 + 14} width={W - 28} height={H - 28} rx={18} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="12 9" />
      <Txt x={0} y={4} size={unit ? 80 : 110} fill="#ffffff" weight={900}>{unit ? `${value} ${unit}` : value}</Txt>
    </g>
  );
};

export const Tag: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; fg?: string; size?: number }> = ({ x, y, k, text, bg = GOLD, fg = INK, size = 54 }) => {
  if (k <= 0) return null;
  const W = text.length * size * 0.6 + 80, H = size * 1.6;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${Math.min(1, k)})`}>
      <rect x={-W / 2 + 6} y={-H / 2 + 8} width={W} height={H} rx={H / 2} fill={INK} opacity={0.35} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={H / 2} fill={bg} sw={STROKE} shadow={false} />
      <Txt x={0} y={2} size={size} fill={fg} weight={800}>{text}</Txt>
    </g>
  );
};

export const Question: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => {
  if (k <= 0) return null;
  const s = Math.min(1, k) * (1 + 0.04 * Math.sin(t / 8));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={8} cy={12} r={90} fill={INK} opacity={0.35} />
      <circle cx={0} cy={0} r={90} fill={TEAL} stroke={INK} strokeWidth={STROKE + 2} />
      <Txt x={0} y={8} size={130} fill="#ffffff" weight={900}>?</Txt>
    </g>
  );
};

export default IndiaView;
