// The Caspian, shared by every beat of v-20261214-11: one Mercator map of the sea and its five shores (Natural Earth,
// simplified), each shore country's colour and flag, the five slices of water (each country's side of simplified
// dividing lines drawn from where its land borders meet the coast; a picture of "split between neighbours", not
// surveyed lines), and small helpers to stand a thing on a [lon, lat].
import React from "react";
import { WorldMap, useAt, MapRoute } from "../../flat/map";
import { CoastZone } from "../../flat/seazones";
import { Alive } from "../../flat/life";
import { INK } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";

export type LL = [number, number];
export const SEA = "#2f7fb0";
export const VIEW = { center: [50.7, 40.0] as LL, scale: 4500 };
export const NEAR = ["Russia", "Kazakhstan", "Turkmenistan", "Iran", "Azerbaijan", "Georgia", "Armenia", "Uzbekistan", "Turkey", "Iraq", "Afghanistan"];

export const SHORES = ["Russia", "Kazakhstan", "Turkmenistan", "Iran", "Azerbaijan"] as const;
export type Shore = (typeof SHORES)[number];
export const COL: Record<Shore, string> = { Russia: "#d8473a", Kazakhstan: "#28b3cc", Turkmenistan: "#2f9e55", Iran: "#f0b443", Azerbaijan: "#8c63c9" };
/** each shore's flag (the flag table's names) */
const flag = {} as Record<Shore, string>;
flag.Russia = "Russia";
flag.Kazakhstan = "Kazakhstan";
flag.Turkmenistan = "Turkmenistan";
flag.Iran = "Iran";
flag.Azerbaijan = "Azerbaijan";
/** where each country's flag pin stands on its own coast */
export const COAST: Record<Shore, LL> = { Russia: [47.6, 44.2], Kazakhstan: [52.3, 45.6], Turkmenistan: [53.4, 39.9], Iran: [51.3, 36.75], Azerbaijan: [49.4, 40.3] };
/** the way each slice slides when the water cracks (toward its shore), px */
export const PUSH: Record<Shore, LL> = { Russia: [-22, -8], Kazakhstan: [18, -20], Turkmenistan: [24, 10], Iran: [4, 24], Azerbaijan: [-24, 8] };

// where the land borders meet the coast, and three points where the simplified lines meet on the water
const RK: LL = [49.23, 46.34], RA: LL = [48.57, 41.85], KT: LL = [52.49, 41.78], TI: LL = [53.92, 37.34], IA: LL = [48.88, 38.44];
const J1: LL = [50.0, 42.7], J2: LL = [51.4, 40.9], J3: LL = [51.0, 39.2];
export const LINES: LL[][] = [[RK, [50.3, 44.0], J1], [RA, J1], [J1, J2], [KT, J2], [J2, J3], [IA, J3], [TI, J3]];
export const SLICE: Record<Shore, LL[]> = {
  Russia: [[45, 48], [49.23, 48], RK, [50.3, 44.0], J1, RA, [45, 41.85]],
  Kazakhstan: [[49.23, 48], [56, 48], [56, 41.78], KT, J2, J1, [50.3, 44.0], RK],
  Turkmenistan: [KT, [56, 41.78], [56, 35.5], [53.92, 35.5], TI, J3, J2],
  Iran: [[45, 35.5], [53.92, 35.5], TI, J3, IA, [45, 38.44]],
  Azerbaijan: [[45, 41.85], RA, J1, J2, J3, IA, [45, 38.44]],
};
/** the whole Caspian's water, for zones that stay on it */
export const BOX: LL[] = [[45.5, 36], [55.6, 36], [55.6, 47.6], [45.5, 47.6]];
export const AKTAU: LL = [51.17, 43.65];

/** The map: the sea and its neighbours, the five shores tinted (`flagK` fills each with its flag, `trace` runs round it). */
export const CaspianMap: React.FC<{
  w: number; h: number; flagK?: Partial<Record<Shore, number>>; trace?: Partial<Record<Shore, number>>; lift?: Partial<Record<Shore, number>>;
  tint?: number; children?: React.ReactNode; view?: { center: LL; scale: number };
}> = ({ w, h, flagK = {}, trace = {}, lift = {}, tint = 0.55, children, view = VIEW }) => {
  const colors = Object.fromEntries(SHORES.map((n) => [n, {
    fill: COL[n], k: Math.max(tint, flagK[n] ?? 0), flag: (flagK[n] ?? 0) > 0.05 ? flag[n] : undefined, trace: trace[n], lift: lift[n],
  }]));
  return (
    <WorldMap w={w} h={h} kind="flat" center={view.center} scale={view.scale} only={NEAR} detail="50m" political={0.5} sea={SEA} colors={colors}>
      {children}
    </WorldMap>
  );
};

/** Draw something at a [lon, lat] on the current map. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** The water cut into five slices, one per shore, each in its country's colour; `k` grows them out from the coasts,
 * `gap` (0..1) slides each toward its shore, `o` their strength. */
export const Slices: React.FC<{ k?: number; at?: Partial<Record<Shore, number>>; gap?: number; o?: number; hit?: number; out?: number; only?: Shore[] }> = ({ k = 1, at, gap = 0, o = 0.7, hit, out, only }) => (
  <g>
    {(only ?? SHORES).map((n) => (
      <g key={n} transform={`translate(${PUSH[n][0] * gap} ${PUSH[n][1] * gap})`}>
        <CoastZone names={[n]} colors={{ [n]: COL[n] }} width={520} k={at ? undefined : k} at={at?.[n] !== undefined ? [at[n]!] : undefined}
          area={SLICE[n]} opacity={o} hit={hit} out={out} />
      </g>
    ))}
  </g>
);

/** The simplified dividing lines on the water, each drawn on from its own frame (`at`) or all on `k`. */
export const Lines: React.FC<{ k?: number; at?: number[]; t: number; color?: string; width?: number; shift?: number }> = ({ k = 1, at, t, color = "#fff6dc", width = 9, shift = 0 }) => (
  <g>
    {LINES.map((l, i) => {
      const kk = at ? Math.max(0, Math.min(1, (t - at[i]!) / 14)) : k;
      const via = shift && i < 2 ? l.map(([x, y]) => [x + shift * (i === 0 ? 1 : -1), y] as LL) : l;
      return kk > 0 ? <g key={i}><MapRoute via={via} k={kk} color={INK} width={width + 8} dash={false} /><MapRoute via={via} k={kk} color={color} width={width} dash={false} /></g> : null;
    })}
  </g>
);

/** A flag on a short pole, planted at (x, y), popping on `k`, waving, punching on `hit`. */
export const FlagPin: React.FC<{ x: number; y: number; name: Shore; k?: number; hit?: number; out?: number; s?: number }> = ({ x, y, name, k = 1, hit, out, s = 1 }) => (
  <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.6} seed={`fp${name}`} shadow={40 * s}>
    <line x1={x} y1={y} x2={x} y2={y - 120 * s} stroke={INK} strokeWidth={8 * s} strokeLinecap="round" />
    <rect x={x - 3} y={y - 123 * s} width={96 * s + 6} height={64 * s + 6} rx={6} fill={INK} />
    <FlagArt name={name} x={x} y={y - 120 * s} w={96 * s} h={64 * s} />
    <circle cx={x} cy={y} r={9 * s} fill={INK} />
  </Alive>
);

const props = { SEA, VIEW, SHORES, COL, COAST, LINES, SLICE, BOX, AKTAU, CaspianMap, On, Slices, Lines, FlagPin };
export default props;
