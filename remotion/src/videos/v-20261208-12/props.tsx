// Shared pieces for "Merge Russia and China: which country gets trapped inside?" (device: erase and redraw). Northern
// Asia on the channel's vintage map drawn equal-area looking down on the North Pole (the kit's "arctic" map), so
// Canada laid over Russia and China is at true scale; the shared border rubbed out by an eraser, the merged country in
// one colour, its neighbours tested one by one, Mongolia sealed inside.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Ball, Block, Glow, INK, Limb } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";

export type LL = [number, number];
export type Cam = { center: LL; scale: number };

export const SEA = "#5f9fae";
export const MERGED = "#c8553d";
export const RU_FILL = "#3b5fae";
export const CN_FILL = "#d93a2b";

const NEAR = ["Russia", "China", "Mongolia", "Kazakhstan", "Kyrgyzstan", "Uzbekistan", "Turkmenistan", "Tajikistan", "Afghanistan", "Pakistan",
  "India", "Nepal", "Bhutan", "Bangladesh", "Myanmar", "Laos", "Vietnam", "Thailand", "Cambodia", "North Korea", "South Korea", "Japan",
  "Taiwan", "Philippines", "Malaysia", "Indonesia", "Iran", "Iraq", "Turkey", "Georgia", "Azerbaijan", "Armenia", "Ukraine", "Belarus",
  "Poland", "Lithuania", "Latvia", "Estonia", "Finland", "Norway", "Sweden", "Denmark", "Germany", "Canada", "United States of America",
  "Greenland", "Iceland", "Syria", "Saudi Arabia", "Oman", "Yemen", "United Arab Emirates", "Romania", "Moldova", "Czechia", "Slovakia",
  "Hungary", "Austria", "Netherlands", "Belgium", "France", "United Kingdom", "Ireland", "Italy", "Switzerland", "Bulgaria", "Greece",
  "Serbia", "Croatia", "Bosnia and Herz.", "Slovenia", "Albania", "Montenegro", "Kosovo", "Macedonia", "North Macedonia", "Jordan", "Israel",
  "Lebanon", "Kuwait", "Qatar", "Egypt", "Sri Lanka", "Brunei", "Timor-Leste", "Papua New Guinea", "Lesotho", "South Africa", "San Marino",
  "Vatican", "Luxembourg", "Portugal", "Spain"];

export const ASIA: Cam = { center: [106, 50], scale: 820 };
export const BORDER_CAM: Cam = { center: [118, 48], scale: 1050 };
export const RUSSIA: Cam = { center: [95, 62], scale: 560 };
export const CHINA: Cam = { center: [104, 36], scale: 900 };
export const WIDE: Cam = { center: [85, 50], scale: 470 };
export const ARCTIC: Cam = { center: [100, 72], scale: 900 };
export const HAINAN: Cam = { center: [110, 22], scale: 1500 };
export const WEST: Cam = { center: [62, 48], scale: 800 };
export const KOREA: Cam = { center: [127.5, 40], scale: 1700 };
export const MONGOLIA: Cam = { center: [103, 47], scale: 1250 };

const mx = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));
export const camMix = (a: Cam, b: Cam, k: number): Cam => ({
  center: [mx(a.center[0], b.center[0], k), mx(a.center[1], b.center[1], k)],
  scale: Math.exp(mx(Math.log(a.scale), Math.log(b.scale), k)),
});

/** Russia and China before the merge (their flags) or after (one colour, `m` 0 → 1). */
export const pairColors = (m: number, extra: Partial<Fill> = {}, rExtra: Partial<Fill> = {}, cExtra: Partial<Fill> = {}): Record<string, Fill> => (
  m >= 1
    ? { Russia: { fill: MERGED, k: 1, ...extra, ...rExtra }, China: { fill: MERGED, k: 1, ...extra, ...cExtra } }
    : { Russia: { fill: RU_FILL, k: 1, flag: "Russia", ...extra, ...rExtra }, China: { fill: CN_FILL, k: 1, flag: "China", ...extra, ...cExtra } }
);

/** Wave crests drifting on the sea. */
export const SeaMarks: React.FC<{ o?: number }> = ({ o = 0.4 }) => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 34; r++) for (let c = 0; c < 18; c++) {
    const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 50, y = r * 62 - 40 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  return <g fill="none" stroke="#e8f4f2" strokeWidth={6} strokeLinecap="round" opacity={o}>{marks}</g>;
};

/** Aksai Chin, disputed with India: left unshaded (plain land, dashed) on this video's map, per the channel profile. */
export const AKSAI: LL[] = [[77.9, 35.5], [79.4, 35.95], [80.3, 35.5], [80.2, 34.6], [79.3, 34.2], [78.3, 34.5]];

/** Northern Asia on the equal-area north-pole map, `cam` framing it. */
export const AMap: React.FC<{ cam: Cam; colors?: Record<string, Fill>; hide?: string[]; children?: React.ReactNode }> = ({ cam, colors = {}, hide = [], children }) => (
  <WorldMap w={1080} h={1920} kind="arctic" lon0={100} center={cam.center} scale={cam.scale} look="vintage" political={0.3}
    sea={SEA} only={NEAR} hide={["Taiwan", ...hide]} detail={cam.scale > 1100 ? "50m" : "110m"} colors={colors}>
    <SeaMarks />
    <Area ring={AKSAI} fill="#e8d4a2" o={1} dash />
    {children}
  </WorldMap>
);

export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

const pathOf = (xy: [number, number][]) => xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

export const Area: React.FC<{ ring: LL[]; fill: string; o?: number; dash?: boolean }> = ({ ring, fill, o = 1, dash }) => {
  const at = useAt();
  const xy = ring.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 3 || o <= 0) return null;
  return <path d={pathOf(xy) + " Z"} fill={fill} opacity={o} stroke={INK} strokeWidth={3} strokeDasharray={dash ? "10 8" : undefined} strokeLinejoin="round" />;
};

/** A line through `via`, drawn up to `k`. */
export const Line: React.FC<{ via: LL[]; k?: number; color: string; width: number; glow?: number; ink?: boolean }> = ({ via, k = 1, color, width, glow = 0, ink = true }) => {
  const at = useAt();
  if (k <= 0) return null;
  const xy = via.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 2) return null;
  const d = pathOf(xy), kk = Math.min(1, k);
  return (
    <g>
      {glow > 0 ? <path d={d} fill="none" stroke="#fff6c8" strokeWidth={width * 3} opacity={0.5 * glow} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" /> : null}
      {ink ? <path d={d} fill="none" stroke={INK} strokeWidth={width + 7} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" /> : null}
      <path d={d} fill="none" stroke={color} strokeWidth={width} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** The Russia-China border east of Mongolia (Argun, Amur, Ussuri; simplified), west to east then south. */
export const BORDER: LL[] = [[116.7, 49.85], [117.8, 49.5], [119.3, 50.3], [120.2, 51.9], [121.0, 53.1], [123.5, 53.5], [125.6, 53.0], [127.3, 50.7],
  [129.5, 49.4], [131.0, 47.7], [133.0, 48.2], [134.7, 48.3], [134.2, 47.4], [133.9, 46.3], [133.1, 45.1], [131.9, 45.3], [131.0, 44.9], [131.2, 43.4],
  [130.9, 42.9], [130.6, 42.4]];
/** The short western stretch in the Altai, west of Mongolia. */
export const BORDER_W: LL[] = [[87.3, 49.15], [87.85, 49.17]];

/** Where along a path a fraction `k` sits (screen px), for an eraser riding it. */
export const usePointOn = (via: LL[], k: number): [number, number] | null => {
  const at = useAt();
  const xy = via.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 2) return null;
  const seg = xy.slice(1).map((p, i) => Math.hypot(p[0] - xy[i]![0], p[1] - xy[i]![1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, k)) * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]!) { const u = d / (seg[i]! || 1); return [xy[i]![0] + (xy[i + 1]![0] - xy[i]![0]) * u, xy[i]![1] + (xy[i + 1]![1] - xy[i]![1]) * u]; }
    d -= seg[i]!;
  }
  return xy[xy.length - 1]!;
};

/** A big pink eraser at (x, y), tilted, rubbing with `t`. */
export const Eraser: React.FC<{ x: number; y: number; s: number; t: number; k?: number; rub?: number }> = ({ x, y, s, t, k = 1, rub = 0 }) => {
  if (k <= 0) return null;
  const j = Math.sin(t * 1.4) * 10 * rub;
  return (
    <g transform={`translate(${x + j} ${y - (1 - Math.min(1, k)) * 300}) rotate(-28)`} opacity={Math.min(1, k * 2)}>
      <Block x={-s * 0.9} y={-s * 0.45} w={s * 1.8} h={s * 0.9} fill="#f39bb0" r={s * 0.12} />
      <Block x={-s * 0.9} y={-s * 0.45} w={s * 0.7} h={s * 0.9} fill="#3d6fb6" r={s * 0.12} />
      <Glow x={0} y={s * 0.5} r={s * 0.6} color="#ffffff" o={0.25 * rub} />
    </g>
  );
};

/** Eraser crumbs left behind along the path up to `k`. */
export const Crumbs: React.FC<{ via: LL[]; k: number; t: number }> = ({ via, k, t }) => {
  const at = useAt();
  const xy = via.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (k <= 0 || xy.length < 2) return null;
  const n = Math.floor(xy.length * Math.min(1, k));
  return (
    <g>
      {xy.slice(0, n).map((p, i) => <ellipse key={i} cx={p[0] + ((i * 37) % 30) - 15} cy={p[1] + ((i * 53) % 24) - 12 + Math.sin((t + i * 9) / 10) * 2} rx={9} ry={5} fill="#f39bb0" stroke={INK} strokeWidth={2} opacity={0.9} />)}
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

/** A padlock at (x, y), size `s`. */
export const Padlock: React.FC<{ x: number; y: number; s: number; k?: number }> = ({ x, y, s, k = 1 }) => {
  if (k <= 0) return null;
  const q = Math.min(1.12, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${q})`}>
      <path d={`M${-s * 0.32},${-s * 0.1} V${-s * 0.45} A${s * 0.32},${s * 0.32} 0 0 1 ${s * 0.32},${-s * 0.45} V${-s * 0.1}`} fill="none" stroke={INK} strokeWidth={s * 0.2} />
      <path d={`M${-s * 0.32},${-s * 0.1} V${-s * 0.45} A${s * 0.32},${s * 0.32} 0 0 1 ${s * 0.32},${-s * 0.45} V${-s * 0.1}`} fill="none" stroke="#9aa3ad" strokeWidth={s * 0.12} />
      <Block x={-s * 0.5} y={-s * 0.15} w={s} h={s * 0.75} fill="#e0b13a" r={s * 0.1} />
      <Ball x={0} y={s * 0.15} r={s * 0.1} fill={INK} shadow={false} sw={0} />
      <Limb a={[0, s * 0.18]} b={[0, s * 0.38]} w={s * 0.08} color={INK} sw={0} />
    </g>
  );
};

/** A palm tree at (x, y), size `s`, swaying with `t`, grown by `k`. */
export const Palm: React.FC<{ x: number; y: number; s: number; t: number; k?: number }> = ({ x, y, s, t, k = 1 }) => {
  if (k <= 0) return null;
  const q = Math.min(1.08, k), sw = Math.sin(t / 14 + x) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${q}) rotate(${sw})`}>
      <path d={`M0,0 Q${s * 0.1},${-s * 0.5} ${-s * 0.05},${-s}`} fill="none" stroke="#7a5230" strokeWidth={s * 0.12} strokeLinecap="round" />
      {[-150, -110, -70, -30, 10].map((a, i) => (
        <path key={i} d={`M${-s * 0.05},${-s} q${Math.cos((a * Math.PI) / 180) * s * 0.3},${Math.sin((a * Math.PI) / 180) * s * 0.3 - s * 0.1} ${Math.cos((a * Math.PI) / 180) * s * 0.55},${Math.sin((a * Math.PI) / 180) * s * 0.55 + s * 0.15}`}
          fill="none" stroke="#3f8f3a" strokeWidth={s * 0.12} strokeLinecap="round" />
      ))}
    </g>
  );
};

/** An ice floe at (x, y), drifting with `t`. */
export const Floe: React.FC<{ x: number; y: number; s: number; t: number; k?: number }> = ({ x, y, s, t, k = 1 }) => {
  if (k <= 0) return null;
  const dx = Math.sin(t / 30 + y) * 8;
  return <path transform={`translate(${x + dx} ${y}) scale(${Math.min(1, k)})`} d={`M${-s},0 L${-s * 0.6},${-s * 0.45} L${s * 0.5},${-s * 0.5} L${s},${-s * 0.05} L${s * 0.4},${s * 0.35} L${-s * 0.7},${s * 0.3} Z`} fill="#f3f8fb" stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
};

/** A small polar bear walking, facing right. */
export const Bear: React.FC<{ x: number; y: number; s: number; t: number; k?: number }> = ({ x, y, s, t, k = 1 }) => {
  if (k <= 0) return null;
  const st = Math.sin(t / 5) * s * 0.06;
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1, k)})`}>
      {[-0.32, -0.12, 0.15, 0.35].map((dx, i) => <Limb key={i} a={[dx * s, -s * 0.2]} b={[dx * s + (i % 2 ? st : -st), 0]} w={s * 0.13} color="#f4f1ea" sw={3} />)}
      <ellipse cx={0} cy={-s * 0.32} rx={s * 0.48} ry={s * 0.24} fill="#f4f1ea" stroke={INK} strokeWidth={3} />
      <Ball x={s * 0.5} y={-s * 0.42} r={s * 0.16} fill="#f4f1ea" sw={3} shadow={false} />
      <Ball x={s * 0.64} y={-s * 0.4} r={s * 0.04} fill={INK} sw={0} shadow={false} />
    </g>
  );
};

export default AMap;
