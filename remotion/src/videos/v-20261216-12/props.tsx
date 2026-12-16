// Shared pieces of v-20261216-12 (Mexico and Brazil: the jungle decides): the Latin America day map, the Pan-American
// road south from Mexico City to where it stops in the Darién, rainforest trees planted on the map by [lon, lat], and a
// small truck that rides the road.
import React, { useContext } from "react";
import { INK } from "../../flat/kit";
import { MapCtx, WorldMap } from "../../flat/map";

export type LL = [number, number];

/** Mexico City → Central America → Panama City → Yaviza, where the highway ends (index 7), then on toward Brazil. */
export const ROAD: LL[] = [[-99.1, 19.4], [-96.7, 17.1], [-90.5, 14.6], [-89.2, 13.7], [-86.3, 12.1], [-84.1, 9.9], [-79.5, 9.0], [-77.7, 8.2], [-76.7, 8.1], [-74.1, 4.7], [-60.0, -3.1]];
export const GAP = 7;
export const DARIEN: LL = [-77.4, 7.9];

export const LatMap: React.FC<{ center: LL; scale: number; colors?: Parameters<typeof WorldMap>[0]["colors"]; children?: React.ReactNode }> = ({ center, scale, colors, children }) => (
  <WorldMap w={1080} h={1920} kind="flat" center={center} scale={scale} political={0.55} land="#efe3c4" sea="#7fc3df" border="#5b5140" colors={colors}>
    {children}
  </WorldMap>
);

/** A rainforest tree (trunk, three-lobed crown) at (x, y) standing `h` px tall, growing on `k`, swaying with `t`. */
export const Tree: React.FC<{ x: number; y: number; h: number; k: number; t: number; seed?: number; dark?: number }> = ({ x, y, h, k, t, seed = 0, dark = 0 }) => {
  if (k <= 0) return null;
  const kk = Math.min(1, k), hh = h * kk;
  const sway = Math.sin(t / 22 + seed) * 3;
  const g = dark > 0 ? "#2f7a3a" : "#3f9a45", g2 = dark > 0 ? "#22602c" : "#2f7f38";
  return (
    <g transform={`translate(${x} ${y}) rotate(${sway})`}>
      <rect x={-hh * 0.06} y={-hh * 0.55} width={hh * 0.12} height={hh * 0.55} fill="#7a5230" stroke={INK} strokeWidth={3} />
      <circle cx={-hh * 0.18} cy={-hh * 0.6} r={hh * 0.24} fill={g2} stroke={INK} strokeWidth={3} />
      <circle cx={hh * 0.18} cy={-hh * 0.62} r={hh * 0.24} fill={g2} stroke={INK} strokeWidth={3} />
      <circle cx={0} cy={-hh * 0.82} r={hh * 0.28} fill={g} stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** A patch of rainforest round [lon, lat]: `n` trees scattered `spread` px wide, each growing on its own frame after `at`. */
export const Jungle: React.FC<{ at: LL; n: number; spread: number; h: number; from: number; t: number; dark?: number; swell?: number }> = ({ at, n, spread, h, from, t, dark = 0, swell = 1 }) => {
  const map = useContext(MapCtx);
  const c = map?.proj(at);
  if (!c) return null;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = i * 2.39996, r = spread * 0.5 * Math.sqrt((i + 0.5) / n);
    return { x: c[0] + Math.cos(a) * r, y: c[1] + Math.sin(a) * r * 0.6, i };
  }).sort((p, q) => p.y - q.y);
  return <g>{pts.map((p) => <Tree key={p.i} x={p.x} y={p.y} h={h * swell} k={(t - from - p.i * 1.2) / 8} t={t} seed={p.i} dark={dark} />)}</g>;
};

/** A small cargo truck pointing along +x at (x, y), `s` 1 ≈ 110 px long; `bump` jolts it, `wheel` spins its wheels. */
export const Truck: React.FC<{ x: number; y: number; angle?: number; s?: number; bump?: number; wheel?: number; sink?: number }> = ({ x, y, angle = 0, s = 1, bump = 0, wheel = 0, sink = 0 }) => {
  const flip = Math.abs(((angle % 360) + 360) % 360 - 180) < 90 ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y + bump}) rotate(${flip < 0 ? angle + 180 : angle}) scale(${s * (flip < 0 ? -1 : 1)} ${s})`}>
      <ellipse cx={0} cy={22} rx={60} ry={9} fill={INK} opacity={0.25} />
      <rect x={-55} y={-38} width={74} height={52} rx={6} fill="#e8b33a" stroke={INK} strokeWidth={5} />
      <path d="M 19 -24 L 42 -24 L 56 -6 L 56 14 L 19 14 Z" fill="#d9483b" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={28} y={-18} width={16} height={12} fill="#cfe9f5" stroke={INK} strokeWidth={3} />
      {[-34, 36].map((wx) => (
        <g key={wx} transform={`translate(${wx} ${16 + sink}) rotate(${wheel})`}>
          <circle r={13} fill="#2b2b2b" stroke={INK} strokeWidth={3} />
          <line x1={-8} y1={0} x2={8} y2={0} stroke="#888" strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};

/** A [lon, lat] point in frame pixels, inside a map. */
export function useXY(ll: LL): [number, number] {
  const map = useContext(MapCtx);
  const p = map?.proj(ll);
  return p ? [p[0], p[1]] : [540, 960];
}

const props = { ROAD, GAP, DARIEN };
export default props;
