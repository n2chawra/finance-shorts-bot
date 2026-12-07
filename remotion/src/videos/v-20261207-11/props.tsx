// Shared pieces for "Why is Point Nemo a spacecraft graveyard?" (device: flood or grow, three circles growing
// across the sea). The South Pacific on the channel's vintage map, drawn as the polar map (azimuthal equal-area
// round the South Pole, Point Nemo's meridian pointing up), so equal distances look equal: Ducie Island to the
// north, Motu Nui by Easter Island to the north-east, Maher Island on Antarctica's coast to the south. The circles
// are true great circles round each land, their radius computed from the coordinates (never typed).
import React from "react";
import { useCurrentFrame } from "remotion";
import { INK, Txt } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";

export type LL = [number, number];
export type Cam = { center: LL; scale: number };

export const SEA = "#2f6a86";
export const NIGHT = "#173a52";
export const ICE = "#f2f7fb";
export const GOLD = "#f2b134";
export const RED = "#e8453c";
export const SIGN = "#f6e2a8";

export const NEMO: LL = [-123.393, -48.877];
export const DUCIE: LL = [-124.78, -24.67];
export const MOTU: LL = [-109.45, -27.2];
export const EASTER: LL = [-109.35, -27.12];
export const MAHER: LL = [-126.37, -72.97];

const rad = Math.PI / 180;
/** Great-circle distance between two points, in radians. */
export const arc = (a: LL, b: LL) => {
  const [l1, p1] = [a[0] * rad, a[1] * rad], [l2, p2] = [b[0] * rad, b[1] * rad];
  const h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2;
  return 2 * Math.asin(Math.sqrt(h));
};
/** The circle's radius: the distance from Point Nemo to its nearest land. */
export const R = arc(NEMO, DUCIE);
/** The point `d` radians from `c` on bearing `brg` degrees. */
export const dest = (c: LL, d: number, brg: number): LL => {
  const p1 = c[1] * rad, l1 = c[0] * rad, b = brg * rad;
  const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b));
  const l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
  return [l2 / rad, p2 / rad];
};
export const circle = (c: LL, d: number, n = 96): LL[] => Array.from({ length: n + 1 }, (_, i) => dest(c, d, (360 * i) / n));
export const between = (a: LL, b: LL, k: number): LL => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/** The framings. */
export const WIDE: Cam = { center: [-115, -50], scale: 1300 };
export const MID: Cam = { center: [-121, -46], scale: 2100 };
export const CLOSE: Cam = { center: NEMO, scale: 4200 };
export const NORTH: Cam = { center: [-124, -34], scale: 2300 };
export const NE: Cam = { center: [-115, -36], scale: 2300 };
export const SOUTHC: Cam = { center: [-125, -60], scale: 2000 };
export const OCEAN: Cam = { center: [-125, -45], scale: 900 };

const mix = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));
export const camMix = (a: Cam, b: Cam, k: number): Cam => ({
  center: [mix(a.center[0], b.center[0], k), mix(a.center[1], b.center[1], k)],
  scale: Math.exp(mix(Math.log(a.scale), Math.log(b.scale), k)),
});

const SOUTH = ["Antarctica", "Chile", "Argentina", "Peru", "Bolivia", "Uruguay", "Brazil", "Paraguay", "Ecuador", "Colombia",
  "New Zealand", "Australia", "Fiji", "Falkland Is.", "Pitcairn Is.", "Fr. Polynesia"];

/** Wave crests drifting on the night sea. */
export const SeaMarks: React.FC<{ o?: number }> = ({ o = 0.35 }) => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 34; r++) for (let c = 0; c < 18; c++) {
    const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 50, y = r * 62 - 40 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  return <g fill="none" stroke="#cfe7ef" strokeWidth={6} strokeLinecap="round" opacity={o}>{marks}</g>;
};

/** The South Pacific, looking down on the pole, Point Nemo's meridian up. */
export const NMap: React.FC<{ cam: Cam; colors?: Record<string, Fill>; marks?: boolean; children?: React.ReactNode }> = ({ cam, colors = {}, marks = true, children }) => (
  <WorldMap w={1080} h={1920} kind="polar" lon0={-123.4} center={cam.center} scale={cam.scale} look="vintage" political={0.35}
    sea={SEA} only={SOUTH} detail={cam.scale > 2000 ? "50m" : "110m"} colors={{ Antarctica: { fill: ICE, k: 1 }, ...colors }}>
    {marks ? <SeaMarks /> : null}
    {children}
  </WorldMap>
);

/** Draw something at a place on the current map. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** A line on the map through `pts` (lon/lat), drawn up to `k` of its length. */
export const GeoLine: React.FC<{ pts: LL[]; k?: number; color?: string; width?: number; dash?: string; fill?: string; fillO?: number }> = ({ pts, k = 1, color = "#ffffff", width = 8, dash, fill, fillO = 0 }) => {
  const at = useAt();
  const xy = pts.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 2 || k <= 0) return null;
  const n = Math.max(2, Math.round(xy.length * Math.min(1, k)));
  const d = xy.slice(0, n).map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  return (
    <g>
      {fill && k >= 1 ? <path d={d + " Z"} fill={fill} opacity={fillO} /> : null}
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} opacity={0.45} />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
    </g>
  );
};

/** A great circle of radius `d` round `c`, growing out from its centre as `k` goes 0 → 1. */
export const GrowCircle: React.FC<{ c: LL; d: number; k: number; color: string; glow?: number }> = ({ c, d, k, color, glow = 0 }) => {
  if (k <= 0) return null;
  const pts = circle(c, d * Math.min(1, k));
  return (
    <g>
      <GeoLine pts={pts} color={color} width={12 + 8 * glow} fill={color} fillO={0.3} />
    </g>
  );
};

/** A tiny coral island: a pink reef ring round a lagoon with a palm, popping up as `k` goes 0 → 1. */
export const CoralIsland: React.FC<{ x: number; y: number; s: number; k: number; t: number }> = ({ x, y, s, k, t }) => {
  if (k <= 0) return null;
  const kk = Math.min(1.15, k);
  const sway = Math.sin(t / 12) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${kk})`}>
      <ellipse cx={0} cy={0} rx={s} ry={s * 0.6} fill="#f0a8a0" stroke={INK} strokeWidth={5} />
      <ellipse cx={0} cy={0} rx={s * 0.6} ry={s * 0.32} fill="#7fd0d8" stroke={INK} strokeWidth={4} />
      <ellipse cx={-s * 0.75} cy={-s * 0.15} rx={s * 0.28} ry={s * 0.2} fill="#e8d4a2" stroke={INK} strokeWidth={4} />
      <path d={`M ${-s * 0.75} ${-s * 0.15} q ${4} ${-s * 0.5} ${sway} ${-s * 0.9}`} fill="none" stroke="#7a5230" strokeWidth={8} strokeLinecap="round" />
      {[-50, -10, 30, 70, 110].map((a) => (
        <path key={a} d={`M ${-s * 0.75 + sway} ${-s * 1.05} q ${Math.cos((a * Math.PI) / 180) * 30} ${-14} ${Math.cos((a * Math.PI) / 180) * 60} ${12}`} fill="none" stroke="#3f9a4a" strokeWidth={10} strokeLinecap="round" />
      ))}
    </g>
  );
};

/** A stone statue (a moai) standing on an island, rising as `k` goes 0 → 1. */
export const Moai: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  const h = s * Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M ${-s * 0.28} 0 L ${-s * 0.3} ${-h * 0.75} Q ${-s * 0.3} ${-h} ${-s * 0.05} ${-h} L ${s * 0.2} ${-h} Q ${s * 0.3} ${-h * 0.95} ${s * 0.28} ${-h * 0.7} L ${s * 0.26} 0 Z`} fill="#8a8178" stroke={INK} strokeWidth={5} />
      <rect x={-s * 0.22} y={-h * 0.72} width={s * 0.4} height={h * 0.08} fill="#4a4038" />
      <path d={`M ${s * 0.06} ${-h * 0.62} l ${s * 0.12} ${h * 0.18} l ${-s * 0.12} 0`} fill="#6e655c" stroke={INK} strokeWidth={3} />
      <rect x={-s * 0.14} y={-h * 0.3} width={s * 0.3} height={h * 0.05} fill="#4a4038" />
    </g>
  );
};

/** A small sailing boat seen from above-side, heading `angle` degrees. */
export const Boat: React.FC<{ x: number; y: number; s: number; angle?: number; t: number; k?: number }> = ({ x, y, s, angle = 0, t, k = 1 }) => {
  if (k <= 0) return null;
  const bob = Math.sin(t / 8) * 3;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${Math.min(1, k)})`}>
      <path d={`M ${-s * 0.6} 0 L ${s * 0.6} 0 L ${s * 0.4} ${s * 0.25} L ${-s * 0.45} ${s * 0.25} Z`} fill="#b5482f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <line x1={0} y1={0} x2={0} y2={-s * 0.95} stroke={INK} strokeWidth={6} />
      <path d={`M 4 ${-s * 0.9} Q ${s * (0.5 + 0.06 * Math.sin(angle * 0.0174))} ${-s * 0.45} 4 ${-s * 0.05} Z`} fill="#fbf4e2" stroke={INK} strokeWidth={5} />
      <path d={`M -4 ${-s * 0.75} L ${-s * 0.4} ${-s * 0.1} L -4 ${-s * 0.1} Z`} fill="#f0e6cc" stroke={INK} strokeWidth={5} />
      <path d={`M ${-s * 0.7} ${s * 0.28} q ${s * 0.2} ${s * 0.08} ${s * 0.4} 0`} fill="none" stroke="#e8f6ff" strokeWidth={4} opacity={0.8} />
    </g>
  );
};

/** A cargo ship (side view, bow right when `dir` is 1) with coloured containers. */
export const Freighter: React.FC<{ x: number; y: number; s: number; t: number; dir?: 1 | -1; k?: number; crew?: number }> = ({ x, y, s, t, dir = 1, k = 1, crew = 0 }) => {
  if (k <= 0) return null;
  const bob = Math.sin(t / 10) * 3;
  const cols = ["#d9452f", "#2f6fb0", "#f2b134", "#3f9a4a", "#d9452f"];
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${dir * Math.min(1, k)} ${Math.min(1, k)})`}>
      <path d={`M ${-s * 0.6} ${-s * 0.1} L ${s * 0.55} ${-s * 0.1} L ${s * 0.68} ${-s * 0.22} L ${s * 0.5} ${s * 0.12} L ${-s * 0.55} ${s * 0.12} Z`} fill="#2c3440" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {cols.map((c, i) => <rect key={i} x={-s * 0.4 + i * s * 0.17} y={-s * 0.26} width={s * 0.15} height={s * 0.16} fill={c} stroke={INK} strokeWidth={3} />)}
      <rect x={-s * 0.58} y={-s * 0.42} width={s * 0.14} height={s * 0.32} fill="#f1eee8" stroke={INK} strokeWidth={4} />
      {crew > 0 ? [0, 1].map((i) => (
        <g key={i} opacity={Math.min(1, crew)}>
          <circle cx={-s * 0.54 + i * s * 0.07} cy={-s * 0.5} r={s * 0.035} fill="#f0c9a0" stroke={INK} strokeWidth={2.5} />
          <line x1={-s * 0.54 + i * s * 0.07} y1={-s * 0.54} x2={-s * 0.54 + i * s * 0.07 + Math.sin(t / 4 + i) * s * 0.04} y2={-s * 0.63} stroke="#f0c9a0" strokeWidth={5} strokeLinecap="round" />
        </g>
      )) : null}
    </g>
  );
};

/** A plane seen from above, nose along `angle`. */
export const Plane: React.FC<{ x: number; y: number; s: number; angle: number; k?: number }> = ({ x, y, s, angle, k = 1 }) => (k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${Math.min(1, k)})`}>
    <path d={`M ${s * 0.5} 0 Q ${s * 0.45} ${-s * 0.06} ${s * 0.3} ${-s * 0.06} L ${-s * 0.45} ${-s * 0.05} L ${-s * 0.5} 0 L ${-s * 0.45} ${s * 0.05} L ${s * 0.3} ${s * 0.06} Q ${s * 0.45} ${s * 0.06} ${s * 0.5} 0 Z`} fill="#f4f4f4" stroke={INK} strokeWidth={4} />
    <path d={`M ${s * 0.1} ${-s * 0.05} L ${-s * 0.1} ${-s * 0.5} L ${-s * 0.2} ${-s * 0.5} L ${-s * 0.1} ${-s * 0.05} Z M ${s * 0.1} ${s * 0.05} L ${-s * 0.1} ${s * 0.5} L ${-s * 0.2} ${s * 0.5} L ${-s * 0.1} ${s * 0.05} Z`} fill="#dfe3e8" stroke={INK} strokeWidth={4} />
    <path d={`M ${-s * 0.38} ${-s * 0.04} L ${-s * 0.48} ${-s * 0.2} L ${-s * 0.5} ${-s * 0.04} Z M ${-s * 0.38} ${s * 0.04} L ${-s * 0.48} ${s * 0.2} L ${-s * 0.5} ${s * 0.04} Z`} fill="#dfe3e8" stroke={INK} strokeWidth={3} />
  </g>
));

/** The Point Nemo marker: a big red pin with its name; `name` 0..1 writes the label on. */
export const NemoPin: React.FC<{ x: number; y: number; k: number; hit?: number; t: number; glow?: number }> = ({ x, y, k, t, glow = 0 }) => {
  if (k <= 0) return null;
  const kk = Math.min(1.15, k);
  const b = Math.sin(t / 10) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${kk * 1.7})`}>
      {glow > 0 ? <circle cx={0} cy={0} r={70 + 20 * glow} fill="#ffd84a" opacity={0.25 * glow} /> : null}
      <ellipse cx={0} cy={4} rx={26} ry={9} fill={INK} opacity={0.35} />
      <path d={`M 0 ${b} C -14 ${-30 + b} -38 ${-52 + b} -38 ${-80 + b} A 38 38 0 1 1 38 ${-80 + b} C 38 ${-52 + b} 14 ${-30 + b} 0 ${b} Z`} fill={RED} stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={-80 + b} r={15} fill="#ffffff" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** A note on the sign's figure line: "{km} KM", with the figure from params. */
export const kmText = (km: string) => `${km} KM`;

/** Fine print that says the map is simplified. */
export const Credit: React.FC = () => <Txt x={540} y={1840} size={24} fill="#ffffff" deco>MAP SIMPLIFIED</Txt>;
export default NMap;
