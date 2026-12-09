// Shared pieces for v-20261209-11 ("Russia has {fact2} time zones. One country has more"): the find-yours map
// coloured by the script's time-zone table (four categories, words from the table, never typed here), clocks, a
// question mark and a helper that stands things on [lon, lat].
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { Choropleth, type TableData } from "../../flat/choropleth";
import { Alive } from "../../flat/life";

export const SEA = "#2c6a88";
/** one, two, three to five, six or more: calm sand to deep red */
export const COLORS = ["#efe2bf", "#6cc2b6", "#f2a541", "#d9483b"];
export const FLAG_FILL: Record<string, string> = {
  Russia: "#d52b1e", "United States of America": "#3c3b6e", France: "#0055a4", China: "#de2910", Brazil: "#009c3b",
  Australia: "#012169", "New Zealand": "#012169", "United Kingdom": "#012169",
};

export const dataOf = (p: SceneProps): TableData => (p.beat.params as { data?: TableData }).data ?? { values: {} };
export const figOf = (p: SceneProps): Record<string, string> => (p.beat.params as { fig?: Record<string, string> }).fig ?? {};

export function without(d: TableData, names: string[]): TableData {
  const v = { ...d.values };
  for (const n of names) delete v[n];
  return { ...d, values: v };
}

/** The coloured map: `flagged` countries drawn in their flag (traced, lifted) instead of their table colour. */
export const TZMap: React.FC<{
  w: number; h: number; center: [number, number]; scale: number; data: TableData; fill?: number;
  flagged?: Record<string, Partial<Fill>>; focus?: string[]; dim?: number; hit?: number; children?: React.ReactNode; extra?: Record<string, Fill>; kind?: "world" | "flat";
}> = ({ w, h, center, scale, data, fill = 1, flagged = {}, focus, dim = 0, hit, children, extra = {}, kind = "flat" }) => {
  const det = scale > 900 ? "50m" : "110m";
  const colors: Record<string, Fill> = { ...extra };
  for (const [n, f] of Object.entries(flagged)) colors[n] = { fill: FLAG_FILL[n] ?? "#d9483b", k: 1, flag: n, ...f };
  return (
    <WorldMap kind={kind} w={w} h={h} center={center} scale={scale} lon0={center[0]} sea={SEA} detail={det} colors={colors}>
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

/** A wall clock: face, twelve ticks, two hands turning on the story clock. */
export const Clock: React.FC<{ x: number; y: number; r?: number; k?: number; t: number; hit?: number; out?: number; seed?: string; tint?: string }> = ({ x, y, r = 44, k = 1, t, hit, out, seed, tint = "#fffaf0" }) => {
  const mn = (t * 9) % 360, hr = (t * 0.75 + (seed ? seed.length * 40 : 0)) % 360;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} seed={seed ?? `clock${x}`} ring="#ffffff" ringR={r} shadow={r * 1.4}>
      <circle cx={x + 5} cy={y + 7} r={r} fill={INK} opacity={0.3} />
      <circle cx={x} cy={y} r={r} fill={tint} stroke={INK} strokeWidth={STROKE} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return <line key={i} x1={x + Math.sin(a) * r * 0.72} y1={y - Math.cos(a) * r * 0.72} x2={x + Math.sin(a) * r * 0.86} y2={y - Math.cos(a) * r * 0.86} stroke={INK} strokeWidth={i % 3 ? 2.5 : 5} strokeLinecap="round" />;
      })}
      <line x1={x} y1={y} x2={x + Math.sin((hr * Math.PI) / 180) * r * 0.45} y2={y - Math.cos((hr * Math.PI) / 180) * r * 0.45} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + Math.sin((mn * Math.PI) / 180) * r * 0.7} y2={y - Math.cos((mn * Math.PI) / 180) * r * 0.7} stroke="#d9483b" strokeWidth={4.5} strokeLinecap="round" />
      <circle cx={x} cy={y} r={6} fill={INK} />
    </Alive>
  );
};

/** A big question mark that drops in and bobs. */
export const QMark: React.FC<{ x: number; y: number; size?: number; k?: number; hit?: number; t: number }> = ({ x, y, size = 160, k = 1, hit, t }) => (
  <Alive x={x} y={y} k={k} hit={hit} seed="qmark" ring="#ffd84a" ringR={size * 0.5} shadow={size * 0.6}>
    <g transform={`translate(0 ${Math.sin(t / 9) * 8})`}>
      <text x={x + 6} y={y + 8} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill={INK} opacity={0.35}>?</text>
      <text x={x} y={y} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill="#ffd84a" stroke={INK} strokeWidth={STROKE}>?</text>
    </g>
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
    <path d={`M ${x - r * 0.55} ${y - r * 0.2} A ${r * 0.6} ${r * 0.6} 0 0 1 ${x - r * 0.15} ${y - r * 0.6}`} fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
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

const props = { TZMap, On, Clock, QMark, Glass, camMix };
export default props;
