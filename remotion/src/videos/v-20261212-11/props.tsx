// Shared pieces for v-20261212-11 ("Which European country touches Brazil? Find yours"): the find-yours map coloured
// by the script's land-neighbour table (five bands, words from the table, never typed here), pins that drop on a
// country's neighbours while a sign rolls its count up, a question mark, a magnifier and a camera easer.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, countText } from "../../flat/kit";
import { MapPin, WorldMap, useAt, type Fill } from "../../flat/map";
import { Choropleth, type TableData } from "../../flat/choropleth";
import { Alive, Sign } from "../../flat/life";

export const SEA = "#2f6f8f";
/** none, one or two, three to five, six to nine, ten or more: pale sand to deep red */
export const COLORS = ["#f1e6c8", "#8fd0bd", "#f2c14e", "#ec7a3a", "#c42f3b"];
export const FLAG_FILL: Record<string, string> = {
  Brazil: "#009c3b", "United States of America": "#3c3b6e", Russia: "#d52b1e", China: "#de2910", France: "#0055a4",
  Australia: "#012169", Japan: "#ffffff", Iceland: "#02529c", "United Kingdom": "#012169", Germany: "#dd0000",
  "Dem. Rep. Congo": "#007fff", Tanzania: "#1eb53a", India: "#ff9933",
};

export const dataOf = (p: SceneProps): TableData => (p.beat.params as { data?: TableData }).data ?? { values: {} };
export const figOf = (p: SceneProps): Record<string, string> => (p.beat.params as { fig?: Record<string, string> }).fig ?? {};

function without(d: TableData, names: string[]): TableData {
  const v = { ...d.values };
  for (const n of names) delete v[n];
  return { ...d, values: v };
}

/** The coloured map: `flagged` countries drawn in their flag (traced, lifted) instead of their band colour. */
export const NbMap: React.FC<{
  w: number; h: number; center: [number, number]; scale: number; data: TableData; fill?: number;
  flagged?: Record<string, Partial<Fill>>; focus?: string[]; dim?: number; hit?: number; children?: React.ReactNode;
}> = ({ w, h, center, scale, data, fill = 1, flagged = {}, focus, dim = 0, hit, children }) => {
  const det = scale > 900 ? "50m" : "110m";
  const colors: Record<string, Fill> = {};
  for (const [n, f] of Object.entries(flagged)) colors[n] = { fill: FLAG_FILL[n] ?? "#d9483b", k: 1, flag: n, ...f };
  return (
    <WorldMap kind="flat" w={w} h={h} center={center} scale={scale} lon0={center[0]} sea={SEA} detail={det} colors={colors}>
      <Choropleth data={without(data, Object.keys(flagged))} k={fill} colors={COLORS} detail={det} focus={focus} dim={dim} hit={hit} />
      {children}
    </WorldMap>
  );
};

/** Stand something on a place on the current map. */
export const On: React.FC<{ at: [number, number]; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** Pins dropping one by one on `spots` from frame `from` over `span` frames; `k` of the count is how many have landed. */
export function dropK(t: number, from: number, span: number, n: number): number {
  if (t < from) return 0;
  return Math.min(n, Math.floor(((t - from) / Math.max(1, span)) * n) + 1) / n;
}
export const Pins: React.FC<{ spots: [number, number][]; t: number; from: number; span: number; color?: string; r?: number; hit?: number; out?: number }> = ({ spots, t, from, span, color = "#ffd84a", r = 22, hit, out }) => (
  <>
    {spots.map((s, i) => {
      const at = from + (span * i) / spots.length;
      return <MapPin key={i} at={s} k={t >= at ? Math.min(1, (t - at) / 6) : 0} color={color} r={r} hit={hit} out={out} />;
    })}
  </>
);

/** A sign on a post whose count rolls up with the pins (countText on the figure from params). */
export const CountSign: React.FC<{ x: number; y: number; fig: string; k: number; word: string; show: number; hit?: number; out?: number; w?: number }> = ({ x, y, fig, k, word, show, hit, out, w = 560 }) => (
  <Sign x={x} y={y} text={`${countText(fig, k)} ${word}`} size={60} w={w} h={120} pole={150} k={show} hit={hit} out={out} />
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

/** A tick that pops in where the question mark was. */
export const Tick: React.FC<{ x: number; y: number; size?: number; k?: number; hit?: number }> = ({ x, y, size = 150, k = 1, hit }) => (
  <Alive x={x} y={y} k={k} hit={hit} seed="tick" ring="#7be07b" ringR={size * 0.55} shadow={size * 0.6}>
    <circle cx={x} cy={y} r={size * 0.5} fill="#2fa84f" stroke={INK} strokeWidth={STROKE * 1.2} />
    <path d={`M ${x - size * 0.24} ${y} L ${x - size * 0.06} ${y + size * 0.18} L ${x + size * 0.26} ${y - size * 0.2}`} fill="none" stroke="#ffffff" strokeWidth={size * 0.11} strokeLinecap="round" strokeLinejoin="round" />
  </Alive>
);

/** A magnifying glass sliding over the map. */
export const Glass: React.FC<{ x: number; y: number; r?: number; k?: number; hit?: number }> = ({ x, y, r = 110, k = 1, hit }) => (
  <Alive x={x} y={y} k={k} hit={hit} seed="glass" shadow={r * 1.2}>
    <line x1={x + r * 0.7} y1={y + r * 0.7} x2={x + r * 1.55} y2={y + r * 1.55} stroke={INK} strokeWidth={34} strokeLinecap="round" />
    <line x1={x + r * 0.75} y1={y + r * 0.75} x2={x + r * 1.5} y2={y + r * 1.5} stroke="#8a5a2b" strokeWidth={22} strokeLinecap="round" />
    <circle cx={x} cy={y} r={r} fill="#ffffff" opacity={0.18} />
    <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={STROKE * 2.4} />
    <circle cx={x} cy={y} r={r} fill="none" stroke="#c9ced6" strokeWidth={STROKE} />
  </Alive>
);

/** A grey X over a country the line says is left out. */
export const Cross: React.FC<{ x: number; y: number; size?: number; k?: number; hit?: number }> = ({ x, y, size = 70, k = 1, hit }) => (
  <Alive x={x} y={y} k={k} hit={hit} seed={`x${x}`} shadow={size * 0.6}>
    <circle cx={x} cy={y} r={size * 0.62} fill="#5b5f66" stroke={INK} strokeWidth={STROKE} />
    <path d={`M ${x - size * 0.28} ${y - size * 0.28} L ${x + size * 0.28} ${y + size * 0.28} M ${x + size * 0.28} ${y - size * 0.28} L ${x - size * 0.28} ${y + size * 0.28}`} stroke="#ffffff" strokeWidth={size * 0.14} strokeLinecap="round" />
  </Alive>
);

/** Ease a map camera between two framings. */
export function camMix(a: { center: [number, number]; scale: number }, b: { center: [number, number]; scale: number }, k: number) {
  const u = Math.max(0, Math.min(1, k));
  const e = u * u * (3 - 2 * u);
  return {
    center: [a.center[0] + (b.center[0] - a.center[0]) * e, a.center[1] + (b.center[1] - a.center[1]) * e] as [number, number],
    scale: Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * e),
  };
}

/** Where the pins stand: a point inside each neighbour (lon, lat). */
export const SPOT: Record<string, [number, number]> = {
  "French Guiana": [-53, 4], Suriname: [-56, 4.2], Guyana: [-59, 5.2], Venezuela: [-66, 7], Colombia: [-73, 4], Peru: [-75, -9],
  Bolivia: [-64.5, -17], Paraguay: [-58, -23], Argentina: [-64, -34], Uruguay: [-56, -32.8], Chile: [-70.5, -28], Ecuador: [-78, -1.5],
  Canada: [-100, 56], Mexico: [-102, 23.5],
  Ireland: [-8, 53.2], Denmark: [9.3, 56.1], Poland: [19.2, 52], Czechia: [15.4, 49.8], Austria: [14.2, 47.6], Switzerland: [8.2, 46.8],
  France: [2.4, 46.6], Luxembourg: [6.1, 49.75], Belgium: [4.6, 50.6], Netherlands: [5.6, 52.3],
  Pakistan: [69.5, 29.5], Nepal: [84, 28.3], Bhutan: [90.4, 27.4], Bangladesh: [90.2, 23.8], Myanmar: [96, 21.5], China: [96, 33],
  Norway: [12, 64], Finland: [26, 63.5], Estonia: [25.5, 58.7], Latvia: [24.8, 56.9], Lithuania: [23.9, 55.3], Belarus: [28, 53.6],
  Ukraine: [31.5, 49], Georgia: [43.5, 42.2], Azerbaijan: [47.8, 40.3], Kazakhstan: [67, 48], Mongolia: [103, 46.8], "North Korea": [127, 40.3],
  Russia: [100, 60], Vietnam: [105.6, 21.2], Laos: [102.5, 19.8], India: [79, 22.5], Afghanistan: [66, 34], Tajikistan: [71, 38.8], Kyrgyzstan: [74.7, 41.4],
};
export const spots = (names: string[]) => names.map((n) => SPOT[n]!).filter(Boolean);

const props = { NbMap, On, Pins, CountSign, QMark, Tick, Glass, Cross, camMix };
export default props;
