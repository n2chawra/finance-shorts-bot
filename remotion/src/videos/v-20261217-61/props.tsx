// Shared pieces for "Delhi Moscow ki line par ho, to Ladakh kahan pahunchega?" (what_if_swap, shape the-slide-north).
// Device: the top of the world seen from above the North Pole (the kit's equal-area "arctic" map, India's meridian
// pointing down so north is up over India), India's official outline carried straight north by flat/india.tsx
// IndiaShift until Delhi sits on Moscow's latitude, latitude rings (polar.tsx LatRing) tying the moved places to
// Leh, Anchorage, Reykjavik and the Arctic Circle. India is only ever drawn by flat/india.tsx. Every figure on screen
// comes from params.fig; the coordinates below are map positions, never shown.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Block, INK, STROKE, Txt, rng } from "../../flat/kit";
import { Graticule, WorldMap, useAt, useMap, type Fill } from "../../flat/map";
import { IndiaOutline, IndiaShift, indiaShiftPoint, lerpFrame, northRot } from "../../flat/india";

export { lerpFrame, indiaShiftPoint };
export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SAFF = "#f08a3c", GOLD = "#ffd84a", ICE = "#bfe9ff", RUS = "#d9dfe8", NIGHT = "#0d2033", SEA = "#2a5677";
export const LON0 = 77;
/** How far the hook already nudges India north (the day beat carries it on from here). */
export const HOOK_K = 0.06;

export const DELHI: LL = [77.21, 28.62];
export const MOSCOW: LL = [37.62, 55.75];
/** Delhi on Moscow's latitude, straight north on its own meridian. */
export const TO: LL = [77.21, 55.75];
export const KANYA: LL = [77.51, 8.08];
export const LEH: LL = [77.58, 34.16];
export const SRINAGAR: LL = [74.8, 34.08];
export const ANCHORAGE: LL = [-149.9, 61.22];
export const REYK: LL = [-21.9, 64.14];
export const TIP: LL = [74.66, 37.05];

/** Where a home point of India sits once India has slid (k 0 -> 1). */
export const moved = (p: LL, k = 1): LL => indiaShiftPoint(p, DELHI, TO, k);

export const F = {
  hook: { center: [66, 45] as LL, scale: 1300 },
  hookLad: { center: [72, 42] as LL, scale: 1550 },
  hookEnd: { center: [64, 48] as LL, scale: 1200 },
  europe: { center: [40, 52] as LL, scale: 1050 },
  moved: { center: [72, 50] as LL, scale: 1500 },
  day: { center: [76, 54] as LL, scale: 2300 },
  dayWide: { center: [60, 54] as LL, scale: 1450 },
  kanya: { center: [77, 36] as LL, scale: 3400 },
  kanyaClose: { center: [77.4, 35.6] as LL, scale: 4800 },
  pole: { center: [81.79, 74.72] as LL, scale: 900 },
  north: { center: [40, 68] as LL, scale: 1050 },
  tip: { center: [74, 63] as LL, scale: 2600 },
  tipClose: { center: [72, 64.5] as LL, scale: 2300 },
  arctic: { center: [72, 66] as LL, scale: 2000 },
  russia: { center: [76, 54] as LL, scale: 1350 },
  home: { center: [78, 30] as LL, scale: 1500 },
};

/** The map: the top of the world from above the pole on an engraved sea; India only through `children`
 * (IndiaOutline at home and IndiaShift for the moved one). */
export const Arctic: React.FC<{ frame: Frame; colors?: Record<string, Fill>; children?: React.ReactNode; home?: number; homeFill?: Record<string, string> }> = ({ frame, colors = {}, children, home = 1, homeFill = {} }) => {
  const t = useCurrentFrame();
  return (
    <g>
      <rect x={-600} y={-600} width={2280} height={3120} fill={SEA} />
      {Array.from({ length: 160 }, (_, i) => {
        const x = (i * 197) % 1200 - 60 + 12 * Math.sin(t / 25 + i), y = ((i * 131) % 2000) - 40 + 8 * Math.cos(t / 30 + i);
        return <path key={i} data-probe="skip" d={`M ${x} ${y} q 14 -12 28 0 q 14 12 28 0`} fill="none" stroke="#5f97c2" strokeWidth={5} strokeLinecap="round" opacity={0.4} />;
      })}
      <WorldMap w={1080} h={1920} kind="arctic" lon0={LON0} clip={86} center={frame.center} scale={frame.scale} detail="110m" hide={["India"]} land="#a9b4bd" sea="none"
        colors={{ Russia: { fill: RUS }, ...colors }}>
        <Graticule step={10} color="#ffffff" width={2} k={0.3} />
        {home > 0 ? <IndiaOutline sheet="#f3ead6" fill={homeFill} lines k={home} /> : null}
        {children}
      </WorldMap>
    </g>
  );
};

/** India slid north by `k` (0 home, 1 Delhi on Moscow's latitude). */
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

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A pill tag with words at (x, y). */
export const Tag: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; fg?: string; size?: number }> = ({ x, y, k, text, bg = GOLD, fg = INK, size = 52 }) => {
  if (k <= 0) return null;
  const W = text.length * size * 0.62 + 80, H = size * 1.6;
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
export const Badge: React.FC<{ x: number; y: number; k: number; t: number; mark?: string; fill?: string }> = ({ x, y, k, t, mark = "?", fill = "#2a9d8f" }) => {
  if (k <= 0) return null;
  const s = Math.min(1, k) * (1 + 0.04 * Math.sin(t / 8));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={8} cy={12} r={80} fill={INK} opacity={0.35} />
      <circle cx={0} cy={0} r={80} fill={fill} stroke={INK} strokeWidth={STROKE + 2} />
      <Txt x={0} y={8} size={110} fill="#ffffff" weight={900}>{mark}</Txt>
    </g>
  );
};

/** An up arrow that bounces between y0 (bottom) and y1 (top) at x. */
export const UpArrow: React.FC<{ x: number; y0: number; y1: number; k: number; t: number; color?: string }> = ({ x, y0, y1, k, t, color = GOLD }) => {
  if (k <= 0) return null;
  const kk = Math.min(1, k), top = y0 + (y1 - y0) * kk, b = 6 * Math.sin(t / 6);
  return (
    <g>
      <line x1={x} y1={y0} x2={x} y2={top - b} stroke={INK} strokeWidth={22} strokeLinecap="round" opacity={0.5} />
      <line x1={x} y1={y0} x2={x} y2={top - b} stroke={color} strokeWidth={14} strokeLinecap="round" />
      <path d={`M ${x - 34} ${top - b + 30} L ${x} ${top - b - 14} L ${x + 34} ${top - b + 30} Z`} fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/** The polar cap beyond a latitude (`lat`, e.g. the Arctic Circle) darkened to night as `k` goes 0 -> 1. */
export const NightCap: React.FC<{ lat: number; k: number }> = ({ lat, k }) => {
  const { proj } = useMap();
  if (k <= 0) return null;
  const pts: string[] = [];
  for (let lon = -180; lon <= 180; lon += 3) {
    const xy = proj([lon, lat]);
    if (xy) pts.push(`${pts.length ? "L" : "M"}${xy[0].toFixed(1)},${xy[1].toFixed(1)}`);
  }
  return <path data-probe="skip" d={`${pts.join(" ")} Z`} fill="#071226" opacity={0.72 * Math.min(1, k)} />;
};

/** Star positions in the upper sky (seeded, deterministic). */
export const rngStars = (n: number): [number, number, number][] => {
  const r = rng("stars-61");
  return Array.from({ length: n }, () => [60 + r() * 900, 80 + r() * 700, 3 + r() * 4] as [number, number, number]);
};
export default Arctic;
