// Ireland and Côte d'Ivoire, shared by every beat of v-20261222-12: one night Mercator map from Ireland down to the Gulf
// of Guinea, and the two tricolours drawn by the kit (flat/flags.tsx) at their official proportions: Ireland's twice as
// long as it is high (Irish Defence Forces), Côte d'Ivoire's 3:2 (Flags of the World).
import React from "react";
import { WorldMap, useAt } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { Alive, INK } from "../../flat/kit";

export type LL = [number, number];
export type Cam = { center: LL; scale: number };
export const SEA = "#1b2a4a";
export const IE = "Ireland";
export const CI = "Côte d'Ivoire";
export const DUBLIN: LL = [-6.26, 53.35];
export const ABIDJAN: LL = [-4.03, 5.33];
export const camMix = (a: Cam, b: Cam, k: number): Cam => ({
  center: [a.center[0] + (b.center[0] - a.center[0]) * k, a.center[1] + (b.center[1] - a.center[1]) * k],
  scale: a.scale * Math.pow(b.scale / a.scale, k),
});
export const DUB: Cam = { center: [-6.26, 52.4], scale: 4200 };
export const EUROPE: Cam = { center: [2, 47], scale: 1500 };
export const WEST_AFRICA: Cam = { center: [-5.5, 7.2], scale: 3000 };
export const BOTH: Cam = { center: [-4, 30], scale: 1050 };

/** The night map; `colors` as WorldMap's. */
export const NightMap: React.FC<{ w: number; h: number; cam: Cam; colors?: Record<string, { fill: string; flag?: string; k?: number; trace?: number; paint?: number; from?: LL }>; children?: React.ReactNode }> = ({ w, h, cam, colors = {}, children }) => (
  <WorldMap w={w} h={h} kind="flat" look="vintage" center={cam.center} scale={cam.scale} detail="50m" political={0.35} sea={SEA} colors={colors}>
    {children}
  </WorldMap>
);

/**
 * A tricolour on a pole. `kind` "ie" is Ireland's (2:1), "ci" Côte d'Ivoire's (3:2). `flip` 0..1 turns it over on
 * its pole like a page (the far side shows the colours mirrored); `w` is its length in px; `x`, `y` the pole's foot,
 * `pole` its height. `stretch` 0..1 eases a flipped Irish flag from 2:1 to 3:2 (it becomes the other flag).
 */
export const PoleFlag: React.FC<{ x: number; y: number; kind: "ie" | "ci"; w?: number; pole?: number; flip?: number; stretch?: number; k?: number; hit?: number; out?: number; t: number; seed?: string }> = ({
  x, y, kind, w = 420, pole = 520, flip = 0, stretch = 0, k = 1, hit, out, t, seed,
}) => {
  const ratio = kind === "ie" ? 2 - 0.5 * Math.max(0, Math.min(1, stretch)) : 1.5;
  const h = w / ratio;
  const turn = Math.max(0, Math.min(1, flip));
  const sx = Math.cos(turn * Math.PI);
  const wave = 4 * Math.sin(t / 7);
  const top = y - pole;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.3} seed={seed ?? `pf${kind}${x}`} shadow={60}>
      <line x1={x} y1={y} x2={x} y2={top - 20} stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <circle cx={x} cy={top - 24} r={14} fill="#ffd84a" stroke={INK} strokeWidth={5} />
      {/* the cloth turns over like a card about its own middle, staying on the pole's right: once past half-way its
          colours read reversed, orange at the pole (the other country's order), never Ireland seen from behind */}
      <g transform={`translate(${x} ${top}) skewY(${wave * 0.4}) translate(${w / 2} 0) scale(${Math.max(0.04, Math.abs(sx))} 1) translate(${-w / 2} 0)`}>
        <rect x={-4} y={-4} width={w + 8} height={h + 8} fill={INK} />
        {sx >= 0 ? <FlagArt name={kind === "ie" ? IE : CI} x={0} y={0} w={w} h={h} />
          : <g transform={`translate(${w} 0) scale(-1 1)`}><FlagArt name={kind === "ie" ? IE : CI} x={0} y={0} w={w} h={h} /></g>}
      </g>
    </Alive>
  );
};

/** A thing at a [lon, lat]: `children(x, y)` draws it there. */
export const At: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

/** A big question mark at (x, y), `s` px tall, spinning by `spin` degrees. */
export const Q: React.FC<{ x: number; y: number; s?: number; spin?: number; k?: number; hit?: number; out?: number }> = ({ x, y, s = 200, spin = 0, k = 1, hit, out }) => (
  <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.5} seed={`q${x}${y}`}>
    <g transform={`translate(${x} ${y}) rotate(${spin})`}>
      <circle r={s * 0.55} fill="#ffd84a" stroke={INK} strokeWidth={8} />
      <text x={0} y={s * 0.3} fontFamily="Poppins" fontWeight={900} fontSize={s * 0.8} textAnchor="middle" fill={INK}>?</text>
    </g>
  </Alive>
);

/** A red cross drawn over (x, y), `r` px across, as `k` goes 0 → 1. */
export const Cross: React.FC<{ x: number; y: number; r?: number; k: number }> = ({ x, y, r = 70, k }) => k <= 0 ? null : (
  <g stroke="#e0352b" strokeWidth={22} strokeLinecap="round">
    <line x1={x - r} y1={y - r} x2={x - r + 2 * r * Math.min(1, k * 2)} y2={y - r + 2 * r * Math.min(1, k * 2)} />
    {k > 0.5 ? <line x1={x + r} y1={y - r} x2={x + r - 2 * r * Math.min(1, (k - 0.5) * 2)} y2={y - r + 2 * r * Math.min(1, (k - 0.5) * 2)} /> : null}
  </g>
);

export const INKC = INK;
const props = { SEA, IE, CI, DUBLIN, ABIDJAN, camMix, NightMap, PoleFlag, At, Q, Cross };
export default props;
