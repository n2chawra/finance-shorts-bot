// Shared pieces for v-20261217-12 ("Which big country is the most crowded?", device: find yours): the world map coloured
// by the script's density table (World Bank, people per km² of land; bins and labels made in Python, never typed
// here), countries in their flags when named, people as dots pouring into a country, counter signs whose figure rolls
// up from params.fig, a question mark, a NO cross, a magnifying glass and a camera easer.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, countText } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { Choropleth, type TableData } from "../../flat/choropleth";
import { Alive, Sign } from "../../flat/life";

export type LL = [number, number];
export type Cam = { center: LL; scale: number };

export const SEA = "#2b4a63";
/** pale gold to deep crimson: the emptiest to the most crowded */
export const COLORS = ["#f6e7b4", "#f3c26b", "#ea8a45", "#d2493a", "#7e1530"];
export const FLAG_FILL: Record<string, string> = {
  Bangladesh: "#006a4e", India: "#ff9933", China: "#de2910", "United States of America": "#3c3b6e", Canada: "#d52b1e",
  Australia: "#012169", Mongolia: "#c4272f", "United Kingdom": "#012169", Monaco: "#ce1126",
};
export const US = "United States of America";

export const dataOf = (p: SceneProps): TableData => (p.beat.params as { data?: TableData }).data ?? { values: {} };
export const figOf = (p: SceneProps): Record<string, string> => (p.beat.params as { fig?: Record<string, string> }).fig ?? {};

function without(d: TableData, names: string[]): TableData {
  const v = { ...d.values };
  for (const n of names) delete v[n];
  return { ...d, values: v };
}

/** The coloured map: `flagged` countries drawn in their flag (traced, lifted) instead of their band colour. */
export const DMap: React.FC<{
  w: number; h: number; cam: Cam; data: TableData; fill?: number; sweep?: "west" | "east" | LL;
  flagged?: Record<string, Partial<Fill>>; focus?: string[]; dim?: number; hit?: number; children?: React.ReactNode;
}> = ({ w, h, cam, data, fill = 1, sweep = "west", flagged = {}, focus, dim = 0, hit, children }) => {
  const det = cam.scale > 900 ? "50m" : "110m";
  const colors: Record<string, Fill> = {};
  for (const [n, f] of Object.entries(flagged)) colors[n] = { fill: FLAG_FILL[n] ?? "#d9483b", k: 1, flag: n, ...f };
  return (
    <WorldMap kind="flat" w={w} h={h} center={cam.center} scale={cam.scale} sea={SEA} detail={det} colors={colors}>
      <Choropleth data={without(data, Object.keys(flagged))} k={fill} colors={COLORS} detail={det} focus={focus} dim={dim} hit={hit} sweep={sweep} />
      {children}
    </WorldMap>
  );
};

/** Stand something on a place on the current map. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** A sign on a post whose figure (from params.fig) rolls up as `k` goes 0 → 1. */
export const CountSign: React.FC<{ x: number; y: number; fig: string; k: number; word?: string; show: number; hit?: number; out?: number; w?: number }> = ({ x, y, fig, k, word = "PER KM²", show, hit, out, w = 560 }) => (
  <Sign x={x} y={y} text={`${countText(fig, k)} ${word}`} size={58} w={w} h={120} pole={150} k={show} hit={hit} out={out} />
);

/** A big question mark that drops in and bobs. */
export const QMark: React.FC<{ x: number; y: number; size?: number; k?: number; hit?: number; out?: number; t: number }> = ({ x, y, size = 160, k = 1, hit, out, t }) => (
  <Alive x={x} y={y} k={k} hit={hit} out={out} seed="qmark" ring="#ffd84a" ringR={size * 0.5} shadow={size * 0.6}>
    <g transform={`translate(0 ${Math.sin(t / 9) * 8})`}>
      <text x={x + 6} y={y + 8} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill={INK} opacity={0.35}>?</text>
      <text x={x} y={y} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill="#ffd84a" stroke={INK} strokeWidth={STROKE}>?</text>
    </g>
  </Alive>
);

/** A grey X over a country the line rules out. */
export const Cross: React.FC<{ x: number; y: number; size?: number; k?: number; hit?: number; out?: number }> = ({ x, y, size = 90, k = 1, hit, out }) => (
  <Alive x={x} y={y} k={k} hit={hit} out={out} seed={`x${Math.round(x)}`} shadow={size * 0.6}>
    <circle cx={x} cy={y} r={size * 0.62} fill="#5b5f66" stroke={INK} strokeWidth={STROKE} />
    <path d={`M ${x - size * 0.28} ${y - size * 0.28} L ${x + size * 0.28} ${y + size * 0.28} M ${x + size * 0.28} ${y - size * 0.28} L ${x - size * 0.28} ${y + size * 0.28}`} stroke="#ffffff" strokeWidth={size * 0.14} strokeLinecap="round" />
  </Alive>
);

/** A magnifying glass sliding over the map with a FIND YOURS tag on its handle. */
export const Glass: React.FC<{ x: number; y: number; r?: number; k?: number; hit?: number; out?: number; tag?: string }> = ({ x, y, r = 110, k = 1, hit, out, tag }) => (
  <Alive x={x} y={y} k={k} hit={hit} out={out} seed="glass" shadow={r * 1.2}>
    <line x1={x + r * 0.7} y1={y + r * 0.7} x2={x + r * 1.55} y2={y + r * 1.55} stroke={INK} strokeWidth={34} strokeLinecap="round" />
    <line x1={x + r * 0.75} y1={y + r * 0.75} x2={x + r * 1.5} y2={y + r * 1.5} stroke="#8a5a2b" strokeWidth={22} strokeLinecap="round" />
    <circle cx={x} cy={y} r={r} fill="#ffffff" opacity={0.18} />
    <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={STROKE * 2.4} />
    <circle cx={x} cy={y} r={r} fill="none" stroke="#c9ced6" strokeWidth={STROKE} />
    {tag ? (
      <g>
        <rect x={x - r * 0.2} y={y + r * 1.62} width={r * 2.9} height={72} rx={14} fill="#ffd84a" stroke={INK} strokeWidth={STROKE} />
        <text x={x + r * 1.25} y={y + r * 1.62 + 38} fontFamily="Poppins" fontWeight={900} fontSize={46} textAnchor="middle" dominantBaseline="central" fill={INK}>{tag}</text>
      </g>
    ) : null}
  </Alive>
);

/** Ease a map camera between two framings. */
export function camMix(a: Cam, b: Cam, k: number): Cam {
  const u = Math.max(0, Math.min(1, k));
  const e = u * u * (3 - 2 * u);
  return {
    center: [a.center[0] + (b.center[0] - a.center[0]) * e, a.center[1] + (b.center[1] - a.center[1]) * e],
    scale: Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * e),
  };
}

/** Framings used across the beats. */
export const SOUTH_ASIA: Cam = { center: [88.5, 23.8], scale: 2000 };
/** South Asia with India and China both in frame, the dark country at the middle (the hook lands here, the promise holds it). */
export const NEAR: Cam = { center: [87.5, 26.8], scale: 1500 };
/** Where the promise beat comes to rest (leaned onto China) and the legend beat starts. */
export const NT_END: Cam = { center: [89.5, 29.5], scale: 1500 };
export const BENGAL: Cam = { center: [89.5, 23.2], scale: 2600 };
export const WORLD: Cam = { center: [20, 25], scale: 230 };
export const NORTH_AMERICA: Cam = { center: [-98, 42], scale: 700 };
export const EMPTY: Cam = { center: [40, 10], scale: 260 };
export const MONGOLIA: Cam = { center: [103, 46], scale: 1150 };
export const EUROPE: Cam = { center: [3, 50], scale: 1300 };
export const RIVIERA: Cam = { center: [7, 44.2], scale: 5200 };

/** Middles to stand things on. */
export const BD: LL = [90.2, 23.9];
export const IN: LL = [79, 22.5];
export const CN: LL = [95, 31];
export const MN: LL = [103, 46.8];
export const UK: LL = [-1.8, 52.8];
export const MC: LL = [7.42, 43.74];

const props = { DMap, On, CountSign, QMark, Cross, Glass, camMix };
export default props;

/** A little skyline of towers rising from the ground at (x, y) as `k` goes 0 → 1 (windows lit). */
export const Towers: React.FC<{ x: number; y: number; w: number; k: number; n?: number; seed?: number }> = ({ x, y, w, k, n = 7, seed = 3 }) => {
  if (k <= 0) return null;
  const bw = w / n;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const hh = bw * (1.6 + ((i * 37 + seed * 13) % 23) / 9);
        const ki = Math.max(0, Math.min(1, k * 1.6 - (i / n) * 0.6));
        const h = hh * ki * ki * (3 - 2 * ki);
        if (h < 1) return null;
        const bx = x - w / 2 + i * bw + bw * 0.08;
        return (
          <g key={i}>
            <rect x={bx} y={y - h} width={bw * 0.84} height={h} fill={i % 2 ? "#3d4a66" : "#56607e"} stroke={INK} strokeWidth={4} />
            {Array.from({ length: Math.floor(h / (bw * 0.45)) }, (_, j) => (
              <rect key={j} x={bx + bw * 0.22} y={y - h + bw * 0.18 + j * bw * 0.45} width={bw * 0.4} height={bw * 0.16} fill="#ffd84a" opacity={0.85} />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/** A square-kilometre tile drawn round (x, y): a gold square outline that draws itself on, with tiny people packed in. */
export const KmTile: React.FC<{ x: number; y: number; s: number; k: number; fill?: number }> = ({ x, y, s, k, fill = 0 }) => {
  if (k <= 0) return null;
  const per = 4 * s, len = per * Math.min(1, k);
  const n = Math.round(fill * 64);
  return (
    <g>
      <rect x={x - s / 2} y={y - s / 2} width={s} height={s} fill="#ffd84a" opacity={0.15 * Math.min(1, k)} />
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={x - s / 2 + s * (((i % 8) + 0.5) / 8)} cy={y - s / 2 + s * ((Math.floor(i / 8) + 0.5) / 8)} r={s / 22} fill="#fff6c8" stroke={INK} strokeWidth={2} />
      ))}
      <rect x={x - s / 2} y={y - s / 2} width={s} height={s} fill="none" stroke={INK} strokeWidth={14} strokeDasharray={`${len} ${per}`} />
      <rect x={x - s / 2} y={y - s / 2} width={s} height={s} fill="none" stroke="#ffd84a" strokeWidth={8} strokeDasharray={`${len} ${per}`} />
    </g>
  );
};

/** Bangladesh as "the dark one" before it is named: a colour darker than the table's top band, its border lit. */
export const bdDark = (o: Partial<Fill> = {}): Record<string, Partial<Fill>> => ({ Bangladesh: { fill: "#3a0516", flag: undefined, k: 1, trace: 1, traceColor: "#ffd84a", ...o } });

/** The Himalaya along India's and Bangladesh's northern edge: a row of snow-capped peaks on the map, rising with `k`. */
const RANGE: [number, number, number][] = [[80.5, 29.6, 1], [82.0, 29.3, 1.2], [83.6, 28.9, 1.4], [85.2, 28.6, 1.6], [86.9, 28.1, 2], [88.4, 28.0, 1.5],
  [89.9, 28.2, 1.3], [91.4, 28.3, 1.4], [92.9, 28.6, 1.2], [94.5, 29.0, 1.1], [86.0, 29.6, 1.1], [89.0, 29.6, 1.0], [92.0, 29.8, 0.9], [84.0, 30.3, 0.9],
  [87.5, 30.8, 0.8], [90.5, 31.0, 0.8], [93.5, 30.9, 0.8]];
export const Himalaya: React.FC<{ k?: number; s?: number; t?: number }> = ({ k = 1, s = 1, t = 0 }) => {
  const at = useAt();
  if (k <= 0) return null;
  return (
    <g>
      {RANGE.map(([lon, lat, h], i) => {
        const xy = at([lon, lat]);
        if (!xy) return null;
        const kk = Math.max(0, Math.min(1, k * 1.5 - (i / RANGE.length) * 0.5));
        const H = 120 * h * s * kk, W = 110 * h * s;
        const [x, y] = xy;
        const sway = Math.sin((t + i * 11) / 40) * 1.5;
        return (
          <g key={i} opacity={Math.min(1, kk * 2)}>
            <path d={`M ${x - W / 2} ${y} L ${x + sway} ${y - H} L ${x + W / 2} ${y} Z`} fill="#8b6a55" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d={`M ${x + sway} ${y - H} L ${x + W / 2} ${y} L ${x + W * 0.12} ${y} Z`} fill="#6e5242" />
            <path d={`M ${x - W * 0.17 + sway * 0.7} ${y - H * 0.66} L ${x + sway} ${y - H} L ${x + W * 0.17 + sway * 0.7} ${y - H * 0.66} L ${x + W * 0.05} ${y - H * 0.72} L ${x - W * 0.05} ${y - H * 0.62} Z`} fill="#ffffff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};
