// Shared pieces for "What if Canada joined the European Union?" (device: paint and wrap). The North Atlantic on the
// channel's vintage map drawn as an equal-area view looking down on the North Pole (the kit's "arctic" map), so
// Canada and Europe are compared at their true areas; the union's 27 members in its blue, Canada painted in.
import React from "react";
import { useCurrentFrame } from "remotion";
import { INK } from "../../flat/kit";
import { Lift, WorldMap, useAt, type Fill } from "../../flat/map";

export type LL = [number, number];
export type Cam = { center: LL; scale: number };

export const SEA = "#4f8fa6";
export const EU_BLUE = "#2b55b8";
export const EU_GOLD = "#ffcc00";
export const CA_RED = "#e2574c";
export const US_FILL = "#a9c1e2";

export const EU = ["Austria", "Belgium", "Bulgaria", "Croatia", "Cyprus", "Czechia", "Denmark", "Estonia", "Finland", "France",
  "Germany", "Greece", "Hungary", "Ireland", "Italy", "Latvia", "Lithuania", "Luxembourg", "Malta", "Netherlands", "Poland",
  "Portugal", "Romania", "Slovakia", "Slovenia", "Spain", "Sweden"];

const NEAR = [...EU, "Canada", "United States of America", "Greenland", "Iceland", "Norway", "United Kingdom", "Switzerland",
  "Russia", "Ukraine", "Belarus", "Turkey", "Morocco", "Algeria", "Tunisia", "Libya", "Egypt", "Mexico", "Serbia",
  "Bosnia and Herz.", "Montenegro", "Albania", "North Macedonia", "Kosovo", "Moldova", "Cuba", "Kazakhstan", "Georgia", "Syria",
  "Iraq", "Iran", "Saudi Arabia", "Western Sahara", "Mauritania", "Mali", "Niger", "Chad", "Sudan", "Israel", "Jordan", "Lebanon",
  "Guatemala", "Belize", "Honduras", "Bahamas", "Haiti", "Dominican Rep.", "Jamaica", "Azerbaijan", "Armenia", "Turkmenistan",
  "Uzbekistan", "Mongolia", "China", "Japan"];

export const ATLANTIC: Cam = { center: [-40, 58], scale: 640 };
export const EUROPE: Cam = { center: [14, 51], scale: 1700 };
export const CANADA: Cam = { center: [-96, 62], scale: 1250 };
export const NORTHC: Cam = { center: [-82, 77], scale: 1500 };
export const AMERICA: Cam = { center: [-98, 50], scale: 1000 };
export const OVER: Cam = { center: [12, 55], scale: 900 };

const mix = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));
export const camMix = (a: Cam, b: Cam, k: number): Cam => {
  let dl = b.center[0] - a.center[0];
  if (dl > 180) dl -= 360;
  if (dl < -180) dl += 360;
  return { center: [a.center[0] + dl * Math.max(0, Math.min(1, k)), mix(a.center[1], b.center[1], k)], scale: Math.exp(mix(Math.log(a.scale), Math.log(b.scale), k)) };
};

/** The union's members in its blue (each fading in at `k`, or `kOf(name, i)`). */
export const euColors = (kOf: (name: string, i: number) => number, extra: Partial<Fill> = {}): Record<string, Fill> =>
  Object.fromEntries(EU.map((n, i) => [n, { fill: EU_BLUE, k: kOf(n, i), ...extra }]));

/** Wave crests drifting on the sea. */
export const SeaMarks: React.FC<{ o?: number }> = ({ o = 0.45 }) => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 34; r++) for (let c = 0; c < 18; c++) {
    const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 50, y = r * 62 - 40 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  return <g fill="none" stroke="#e8f4f2" strokeWidth={6} strokeLinecap="round" opacity={o}>{marks}</g>;
};

/** The North Atlantic on the equal-area north-pole map, `cam` framing it. */
export const AMap: React.FC<{ cam: Cam; colors?: Record<string, Fill>; hide?: string[]; children?: React.ReactNode }> = ({ cam, colors = {}, hide = [], children }) => (
  <WorldMap w={1080} h={1920} kind="arctic" lon0={-40} center={cam.center} scale={cam.scale} look="vintage" political={0.3}
    sea={SEA} only={NEAR} hide={hide} detail={cam.scale > 1800 ? "50m" : "110m"} colors={colors}>
    <SeaMarks />
    {children}
  </WorldMap>
);

export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** A five-pointed gold star at (x, y), radius `r`, twinkling with `t`. */
export const Star: React.FC<{ x: number; y: number; r: number; t?: number; k?: number }> = ({ x, y, r, t = 0, k = 1 }) => {
  if (k <= 0) return null;
  const s = Math.min(1.15, k) * (1 + 0.08 * Math.sin(t / 7 + x * 0.01));
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = (i % 2 ? r * 0.42 : r) * s;
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ");
  return <polygon points={pts} fill={EU_GOLD} stroke={INK} strokeWidth={Math.max(2, r * 0.12)} strokeLinejoin="round" />;
};

/** Twelve gold stars in a ring of radius `R` round (x, y). */
export const StarRing: React.FC<{ x: number; y: number; R: number; r: number; t: number; k?: number; ry?: number }> = ({ x, y, R, r, t, k = 1, ry }) => (
  <g>{Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    return <Star key={i} x={x + Math.sin(a) * R} y={y - Math.cos(a) * (ry ?? R)} r={r} t={t + i * 3} k={Math.max(0, Math.min(1.1, k * 12 - i))} />;
  })}</g>
);

/** A paint roller (handle and drum) at (x, y), rolling with `t`. */
export const Roller: React.FC<{ x: number; y: number; s: number; t: number; color?: string }> = ({ x, y, s, t, color = EU_BLUE }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(t / 6) * 3})`}>
    <rect x={-s * 0.5} y={-s * 0.18} width={s} height={s * 0.36} rx={s * 0.12} fill={color} stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((i) => <line key={i} x1={-s * 0.4 + ((t * 4 + i * s * 0.3) % (s * 0.8))} y1={-s * 0.16} x2={-s * 0.4 + ((t * 4 + i * s * 0.3) % (s * 0.8))} y2={s * 0.16} stroke="#5f86de" strokeWidth={5} />)}
    <path d={`M ${s * 0.5} 0 L ${s * 0.65} 0 L ${s * 0.65} ${-s * 0.5} L 0 ${-s * 0.5} L 0 ${-s * 0.9}`} fill="none" stroke="#6b4a2a" strokeWidth={10} strokeLinejoin="round" />
    <rect x={-s * 0.06} y={-s * 1.4} width={s * 0.12} height={s * 0.55} rx={s * 0.05} fill="#d9452f" stroke={INK} strokeWidth={5} />
  </g>
);

/** The screen angle of north at a place on the current map (degrees, as `rotate` takes it). */
const useNorth = () => {
  const at = useAt();
  return (p: LL) => {
    const a = at(p), b = at([p[0], Math.min(89.9, p[1] + 1)]);
    return a && b ? (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + 90 : 0;
  };
};

export const CA_HOME: LL = [-98, 61];
/** Canada's own shape at true area, slid from home to `to` as `k` goes 0 → 1, kept turned to the map's north. */
export const TrueLift: React.FC<{ to: LL; k: number; fill?: string; flag?: string; label?: string }> = ({ to, k, fill = EU_BLUE, flag, label }) => {
  const north = useNorth();
  const kk = Math.max(0, Math.min(1, k));
  const here: LL = [CA_HOME[0] + (to[0] - CA_HOME[0]) * kk, CA_HOME[1] + (to[1] - CA_HOME[1]) * kk];
  return <Lift name="Canada" to={to} k={kk} fill={fill} flag={flag} label={label} rot={north(here)} />;
};

export default AMap;
