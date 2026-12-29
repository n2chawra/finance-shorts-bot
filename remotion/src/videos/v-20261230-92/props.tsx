// Shared pieces for v-20261230-92 (no pump in the house: the town's water tower pushes the shower up two floors): the
// camera, the shower riser behind the alcove's tiles, the shower's jet drawn over a peeled wall, and the light.
import React from "react";
import { Easing, interpolate } from "remotion";
import { INK, type Motion } from "../../flat/kit";
import { COPPER, WATER } from "../../flat/home/pipe";
import { Spray } from "../../flat/home/effects";
import { B } from "../../flat/home/bathroom";
import { WallPeel, peelOpen, type Rect } from "../../flat/home/reveal";

export type Key = { f: number; z: number; cx: number; cy: number };
/** A camera that eases to each key over `dur` frames from the key's frame, and drifts a hair in between. */
export function cam(m: Motion, keys: Key[], dur0 = 24): { zoom: number; cx: number; cy: number } {
  const dur = Math.max(40, dur0 + 12);
  const ease = Easing.bezier(0.45, 0, 0.25, 1);   // in-and-out: the camera starts gently and lands
  const ks = [...keys].sort((a, b) => a.f - b.f);
  let cur = ks[0]!;
  let z = cur.z, cx = cur.cx, cy = cur.cy;
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!;
    if (m.t < k.f) break;
    const q = interpolate(m.t, [k.f, k.f + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
    z = cur.z + (k.z - cur.z) * q; cx = cur.cx + (k.cx - cur.cx) * q; cy = cur.cy + (k.cy - cur.cy) * q;
    cur = { f: k.f, z, cx, cy };
  }
  return { zoom: z + 0.006 * Math.sin(m.t / 50), cx: cx + 6 * Math.sin(m.t / 70), cy: cy + 4 * Math.cos(m.t / 60) };
}

/** the alcove's tiles that peel off the shower's riser */
export const TILES: Rect = { x: 110, y: 410, w: 230, h: 480 };
export const tilesOpen = (k: number): string => peelOpen(TILES, k, "right");
export const RX = 200;   // the riser's x: straight down behind the head and the valve

/** what is behind the tiles: the stud bay, the copper riser with the valve body, water racing up it */
export const Riser: React.FC<{ t: number; flow: number; shudder?: number; y0?: number; y1?: number }> = ({ t, flow, shudder = 0, y0 = TILES.y - 60, y1 = 2000 }) => {
  const sx = shudder * 3 * Math.sin(t * 2.7);
  return (
    <g>
      <rect x={-300} y={y0} width={1680} height={y1 - y0} fill="#3a3238" />
      {[TILES.x - 10, TILES.x + TILES.w - 26].map((x) => <rect key={x} x={x} y={y0} width={36} height={y1 - y0} fill="#c99e62" stroke={INK} strokeWidth={5} />)}
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={TILES.x + 30} y1={y0 + 40 + i * 70} x2={TILES.x + TILES.w - 30} y2={y0 + 70 + i * 70} stroke="#e8c96a" strokeWidth={5} opacity={0.35} />)}
      <g transform={`translate(${sx} 0)`}>
        <rect x={RX - 17} y={y0} width={34} height={y1 - y0} fill={INK} />
        <rect x={RX - 12} y={y0} width={24} height={y1 - y0} fill={COPPER} />
        <rect x={RX - 7} y={y0} width={14} height={y1 - y0} fill={WATER} opacity={0.35 + 0.55 * flow} />
        {flow > 0 ? Array.from({ length: Math.ceil((y1 - y0) / 90) }, (_, i) => {
          const u = ((t * 9 * flow + i * 90) % (y1 - y0));
          return <rect key={i} x={RX - 5} y={y1 - u - 30} width={10} height={34} rx={5} fill="#e8f6ff" opacity={0.9 * flow} />;
        }) : null}
        <rect x={RX - 34} y={B.valve.y - 40} width={68} height={80} rx={12} fill="#b98a4a" stroke={INK} strokeWidth={5} />
        <rect x={RX - 40} y={B.head.y + 20} width={80} height={24} rx={8} fill="#b98a4a" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};

/** the tiles peeling off the riser: `front` is the bathroom clipped to the tiles */
export const TilePeel: React.FC<{ k: number; front: React.ReactNode; behind: React.ReactNode }> = ({ k, front, behind }) => (
  <g>
    <defs><clipPath id="v92-tiles"><rect x={TILES.x} y={TILES.y} width={TILES.w} height={TILES.h} /></clipPath></defs>
    <WallPeel rect={TILES} k={k} front={<g clipPath="url(#v92-tiles)">{front}</g>} behind={<g clipPath="url(#v92-tiles)">{behind}</g>} back="#cfe6e3" />
  </g>
);

/** the shower head and its jet, drawn over everything: `force` 0 trickle … 1 blasting past the curtain */
export const ShowerJet: React.FC<{ t: number; force: number; k?: number }> = ({ t, force, k = 1 }) => {
  const h = B.head;
  return (
    <g>
      <path d={`M${h.x - 4},${h.y - 70} L${h.x - 4},${h.y - 10}`} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <path d={`M${h.x - 4},${h.y - 70} L${h.x - 4},${h.y - 10}`} stroke="#c8d0d8" strokeWidth={12} strokeLinecap="round" />
      <path d={`M${h.x - 40},${h.y} L${h.x + 40},${h.y} L${h.x + 26},${h.y - 26} L${h.x - 26},${h.y - 26} Z`} fill="#d7dde4" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <Spray x={h.x} y={h.y + 4} angle={90 - 40 * force} spread={22 + 40 * force} reach={220 + 520 * force} k={k * (0.25 + 0.75 * force)} t={t} seed="v92-jet" n={Math.round(18 + 30 * force)} />
    </g>
  );
};
export default ShowerJet;

/** a point `u` 0..1 of the way along a polyline */
export const along = (pts: [number, number][], u: number): [number, number] => {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]));
  let d = Math.max(0, Math.min(1, u)) * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]! || i === seg.length - 1) { const k = seg[i]! ? Math.min(1, d / seg[i]!) : 0; const a = pts[i]!, b = pts[i + 1]!; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
    d -= seg[i]!;
  }
  return pts[pts.length - 1]!;
};

/** a surge of bright water running along a pipe: a head with a fading tail, from `k` 0 (start) to 1 (end) */
export const Surge: React.FC<{ pts: [number, number][]; k: number; w?: number }> = ({ pts, k, w = 26 }) => (
  k <= 0 || k >= 1.2 ? null : <g data-probe="skip">
    {Array.from({ length: 10 }, (_, i) => { const [x, y] = along(pts, k - i * 0.03); return <circle key={i} cx={x} cy={y} r={(w * (1 - i / 12)) / 1.4} fill="#e6f6ff" opacity={(1 - i / 10) * 0.9 * Math.min(1, (1.2 - k) * 5)} />; })}
  </g>
);
