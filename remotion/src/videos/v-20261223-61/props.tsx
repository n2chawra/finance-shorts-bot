// Shared pieces for "Agar India Portugal ki jagah ho, Kanyakumari kahan pahunchega?" (what_if_swap, shape the-tip-lands).
// Device: a pale world map (Natural Earth, India's meridian upright, parallels straight), India's official outline
// carried straight north on its own meridian by flat/india.tsx IndiaShift until Delhi sits on Lisbon's latitude, its
// home left as a dashed ghost so the viewer reads where each moved place lands on today's India (Mumbai over Delhi,
// Kanyakumari just under Mumbai). India is only ever drawn by flat/india.tsx. Every figure on screen comes from
// params.fig; the coordinates below are map positions, never shown.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { Graticule, WorldMap, useAt, useMap, type Fill } from "../../flat/map";
import { IndiaOutline, IndiaShift, indiaShiftPoint, lerpFrame, northRot } from "../../flat/india";

export { lerpFrame, indiaShiftPoint };
export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SAFF = "#f08a3c", GOLD = "#ffd84a", SKY = "#5aa9d6", SEA = "#2f6f9f", NIGHT = "#0d2033", PRT = "#e8453c", GREEN = "#2a9d8f";
export const LON0 = 60;

export const DELHI: LL = [77.21, 28.62];
export const LISBON: LL = [-9.14, 38.73];
/** Delhi on Lisbon's latitude, straight north on its own meridian. */
export const TO: LL = [77.21, 38.73];
export const KANYA: LL = [77.54, 8.08];
export const MUMBAI: LL = [72.88, 19.07];
export const GOA: LL = [74.0, 15.4];
export const KERALAM: LL = [76.4, 10.4];

/** Where a home point of India sits once India has slid (k 0 -> 1). */
export const moved = (p: LL, k = 1): LL => indiaShiftPoint(p, DELHI, TO, k);

export const F = {
  hook: { center: [77, 22] as LL, scale: 1750 },
  hookWide: { center: [36, 34] as LL, scale: 620 },
  kanya: { center: [77.5, 11] as LL, scale: 3600 },
  climb: { center: [77, 27] as LL, scale: 1500 },
  climbWide: { center: [70, 31] as LL, scale: 1000 },
  mumbai: { center: [74.5, 27.5] as LL, scale: 3300 },
  north: { center: [76, 28.5] as LL, scale: 2600 },
  south: { center: [77, 22] as LL, scale: 2600 },
  southWide: { center: [78, 24] as LL, scale: 1700 },
  tip: { center: [75.5, 18.6] as LL, scale: 4600 },
  tipMid: { center: [75.5, 18.8] as LL, scale: 3400 },
  home: { center: [80, 22] as LL, scale: 1500 },
  homeWide: { center: [50, 30] as LL, scale: 800 },
  goa: { center: [75, 16.5] as LL, scale: 3800 },
  goaMid: { center: [77, 19] as LL, scale: 2300 },
};

/** The map: a pale world on a deep-blue sea with soft swell; India only through `children` (IndiaOutline at home
 * when `home` > 0 and IndiaShift for the moved one). */
export const Map: React.FC<{ frame: Frame; colors?: Record<string, Fill>; children?: React.ReactNode; home?: number; homeFill?: Record<string, string> }> = ({ frame, colors = {}, children, home = 1, homeFill = {} }) => {
  const t = useCurrentFrame();
  return (
    <g>
      <rect x={-600} y={-600} width={2280} height={3120} fill={SEA} />
      {Array.from({ length: 150 }, (_, i) => {
        const x = (i * 197) % 1200 - 60 + 12 * Math.sin(t / 25 + i), y = ((i * 131) % 2000) - 40 + 8 * Math.cos(t / 30 + i);
        return <path key={i} data-probe="skip" d={`M ${x} ${y} q 14 -12 28 0 q 14 12 28 0`} fill="none" stroke="#7fb3d9" strokeWidth={5} strokeLinecap="round" opacity={0.35} />;
      })}
      <WorldMap w={1080} h={1920} kind="world" lon0={LON0} center={frame.center} scale={frame.scale} detail="110m" hide={["India"]} land="#d9d2bf" sea="none" colors={colors}>
        <Graticule step={10} color="#ffffff" width={2} k={0.25} />
        {home > 0 ? <IndiaOutline sheet="#f3ead6" fill={homeFill} lines k={home} /> : null}
        {children}
      </WorldMap>
    </g>
  );
};

/** India slid north by `k` (0 home, 1 Delhi on Lisbon's latitude). */
export const Moved: React.FC<{ k: number; lift?: number; ghost?: number; edge?: number; fill?: string; o?: number }> = ({ k, lift = 0, ghost = 0, edge = 0, fill = SAFF, o = 1 }) => (
  <IndiaShift from={DELHI} to={TO} k={k} lift={lift} ghost={ghost} edge={edge} fill={fill} o={o} />
);

/** Children placed at a map point in screen pixels, with the angle north points there. */
export const OnMap: React.FC<{ at: LL; children: (x: number, y: number, north: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  const { proj } = useMap();
  if (!xy) return null;
  return <>{children(xy[0], xy[1], northRot(proj as unknown as (p: LL) => LL | null, at))}</>;
};

/** A straight line across the frame at a map latitude (Natural Earth keeps parallels straight), drawn on with `k`
 * from the left, dashed; `x0` where it starts. */
export const LatLine: React.FC<{ lat: number; k: number; color?: string; width?: number; x0?: number; dash?: boolean }> = ({ lat, k, color = GOLD, width = 10, x0 = -60, dash = true }) => {
  const { proj } = useMap();
  if (k <= 0) return null;
  const a = proj([LON0, lat]);
  if (!a) return null;
  const y = a[1], x1 = x0 + (1160 - x0) * Math.min(1, k);
  return (
    <g data-probe="skip">
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={INK} strokeWidth={width + 6} opacity={0.35} strokeLinecap="round" strokeDasharray={dash ? "34 20" : undefined} />
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash ? "34 20" : undefined} />
    </g>
  );
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A pill tag with words at (x, y). */
export const Tag: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; fg?: string; size?: number }> = ({ x, y, k, text, bg = GOLD, fg = INK, size = 56 }) => {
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

/** The "काल्पनिक" (hypothetical) tag. */
export const Hypo: React.FC<{ k?: number; t: number; y?: number }> = ({ k = 1, t, y = 250 }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(560 ${y}) rotate(${-3 + Math.sin(t / 20) * 1})`} opacity={Math.min(1, k)}>
      <rect x={-200} y={-52} width={400} height={104} rx={20} fill={NIGHT} opacity={0.75} />
      <rect x={-200} y={-52} width={400} height={104} rx={20} fill="none" stroke={GOLD} strokeWidth={6} strokeDasharray="16 10" />
      <Txt x={0} y={4} size={62} fill={GOLD} weight={900}>काल्पनिक</Txt>
    </g>
  );
};

/** A round badge with a mark ("?") that breathes. */
export const Badge: React.FC<{ x: number; y: number; k: number; t: number; mark?: string; fill?: string; r?: number }> = ({ x, y, k, t, mark = "?", fill = GREEN, r = 80 }) => {
  if (k <= 0) return null;
  const s = Math.min(1, k) * (1 + 0.04 * Math.sin(t / 8));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={8} cy={12} r={r} fill={INK} opacity={0.35} />
      <circle cx={0} cy={0} r={r} fill={fill} stroke={INK} strokeWidth={STROKE + 2} />
      <Txt x={0} y={r * 0.1} size={r * 1.35} fill="#ffffff" weight={900}>{mark}</Txt>
    </g>
  );
};

/** An arrow that grows from (x, y0) to (x, y1) and bounces; points up when y1 < y0, down otherwise. */
export const VArrow: React.FC<{ x: number; y0: number; y1: number; k: number; t: number; color?: string; width?: number }> = ({ x, y0, y1, k, t, color = GOLD, width = 14 }) => {
  if (k <= 0) return null;
  const kk = Math.min(1, k), dir = y1 < y0 ? -1 : 1, tip = y0 + (y1 - y0) * kk + dir * 6 * Math.sin(t / 6);
  return (
    <g>
      <line x1={x} y1={y0} x2={x} y2={tip} stroke={INK} strokeWidth={width + 8} strokeLinecap="round" opacity={0.5} />
      <line x1={x} y1={y0} x2={x} y2={tip} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <path d={`M ${x - 34} ${tip - dir * 30} L ${x} ${tip + dir * 14} L ${x + 34} ${tip - dir * 30} Z`} fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

export const smooth = (x: number) => x * x * (3 - 2 * x);
export default Map;

export const HYD: LL = [78.47, 17.38];
export const AGRA: LL = [78.01, 27.18];
export const CHENNAI: LL = [80.28, 13.09];
export const BHOPAL: LL = [77.40, 23.25];

/** A city pin with its Devanagari tag beside it (dx, dy from the pin). */
export const CityPin: React.FC<{ at: LL; k: number; text: string; color?: string; bg?: string; dx?: number; dy?: number; hit?: number; size?: number }> = ({ at, k, text, color = "#e8453c", bg = "#ffffff", dx = 0, dy = -95, size = 58 }) => {
  if (k <= 0) return null;
  return (
    <OnMap at={at}>{(x, y) => (
      <g>
        <circle cx={x + 4} cy={y + 6} r={24 * Math.min(1, k)} fill={INK} opacity={0.35} />
        <circle cx={x} cy={y} r={22 * Math.min(1, k)} fill={color} stroke={INK} strokeWidth={6} />
        <Tag x={x + dx} y={y + dy} k={k} text={text} bg={bg} size={size} />
      </g>
    )}</OnMap>
  );
};

/** The big "?" that hides the moved India's southern tip until the tip beat (`k` 0..1, `o` fades it). */
export const TipQ: React.FC<{ k: number; t: number; tipK?: number; r?: number }> = ({ k, t, tipK = 1, r = 92 }) => (
  k > 0 ? <OnMap at={moved(KANYA, tipK)}>{(x, y) => <Badge x={x} y={y - 40} k={k} t={t} mark="?" fill={GREEN} r={r} />}</OnMap> : null
);
