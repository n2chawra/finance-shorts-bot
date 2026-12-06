// Shared pieces for "If Earth stopped spinning, would your country survive?" (device: zoom from space). The whole
// world on the channel's vintage map hanging in space (Natural Earth projection), framings from space down to a
// region and back, and the story's pieces: stars, the equator line, the water bulge band, flow arrows, polar seas
// that roll in as `MapWater`, the drained sea floor (the map's sea turned to sand), a brake lever, a lighthouse.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Ball, Block, INK, Limb, rng } from "../../flat/kit";
import { WorldMap, useAt, useMap, type Fill } from "../../flat/map";
import { MapWater } from "../../flat/water";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SPACE = "#0c1230";
export const SEA = "#5f9fae";
export const SEABED = "#d8b878";
export const WATER_DEEP = "#3f86a8";

/** The whole world from space, and closer framings. */
export const WORLD: Frame = { center: [0, 8], scale: 300 };
export const EQUATOR_F: Frame = { center: [-25, 2], scale: 640 };
export const ATLANTIC_F: Frame = { center: [-30, 38], scale: 560 };
export const NORTH_F: Frame = { center: [-25, 55], scale: 560 };
export const SOUTH_F: Frame = { center: [-55, -42], scale: 620 };
export const NY_F: Frame = { center: [-74, 41.5], scale: 1700 };
export const NY: LL = [-74.0, 40.7];

export const mixF = (a: Frame, b: Frame, k: number): Frame => {
  const kk = Math.max(0, Math.min(1, k));
  return { center: [a.center[0] + (b.center[0] - a.center[0]) * kk, a.center[1] + (b.center[1] - a.center[1]) * kk], scale: a.scale * Math.pow(b.scale / a.scale, kk) };
};

const STARS = (() => {
  const r = rng("stars-spin");
  return Array.from({ length: 140 }, () => ({ x: r() * 1080, y: r() * 1920, s: 1.5 + r() * 3.5, p: r() * 60 }));
})();

/** Stars twinkling in deep space. */
export const Stars: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <g>
      {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#ffffff" opacity={0.35 + 0.45 * (0.5 + 0.5 * Math.sin((t + s.p) / 9))} />)}
    </g>
  );
};

/** The world on the vintage map; `sea` is the map's sea (sand once the sea floor is dry). */
export const EMap: React.FC<{ f: Frame; lon0?: number; sea?: string; colors?: Record<string, Fill>; children?: React.ReactNode }> = ({ f, lon0 = 0, sea = SEA, colors = {}, children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} lon0={lon0} kind="world" look="vintage" political={0.3} detail="110m" sea={sea} colors={colors}>
    {children}
  </WorldMap>
);

/** Draw something at a [lon, lat] on the current map. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** A line of latitude from lon a to b, as an SVG path on the current map. */
const latPath = (proj: ReturnType<typeof useMap>["proj"], lat: number, a: number, b: number, step = 3): string => {
  const pts: string[] = [];
  for (let lon = a; lon <= b + 0.01; lon += step) {
    const xy = proj([lon, lat]);
    if (xy) pts.push(`${pts.length ? "L" : "M"}${xy[0].toFixed(1)},${xy[1].toFixed(1)}`);
  }
  return pts.join(" ");
};

/** The equator drawn round the map as `k` goes 0 → 1, glowing; `w` its width. */
export const Equator: React.FC<{ k: number; lon0?: number; w?: number; color?: string; glow?: number }> = ({ k, lon0 = 0, w = 10, color = "#ffd84a", glow = 0.5 }) => {
  const { proj } = useMap();
  if (k <= 0) return null;
  const d = latPath(proj, 0, lon0 - 179.5, lon0 + 179.5);
  return (
    <g data-probe="skip">
      <path d={d} fill="none" stroke={color} strokeOpacity={0.35 * glow} strokeWidth={w * 3} pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} strokeLinecap="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={w} pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} strokeLinecap="round" />
    </g>
  );
};

/** The band of water heaped up round the equator: between `lat` north and south, swelling with `k`, wobbling. */
export const BulgeBand: React.FC<{ k: number; lat?: number; lon0?: number; t: number; o?: number }> = ({ k, lat = 14, lon0 = 0, t, o = 1 }) => {
  const { proj } = useMap();
  if (k <= 0 || o <= 0) return null;
  const h = lat * Math.min(1.2, k);
  const top: string[] = [], bot: string[] = [];
  for (let lon = lon0 - 179.5; lon <= lon0 + 179.6; lon += 4) {
    const wob = Math.sin((lon + t * 3) / 14) * 1.6;
    const a = proj([lon, h + wob]), b = proj([lon, -h - wob]);
    if (a) top.push(`${a[0].toFixed(1)},${a[1].toFixed(1)}`);
    if (b) bot.unshift(`${b[0].toFixed(1)},${b[1].toFixed(1)}`);
  }
  if (top.length < 2) return null;
  return (
    <g opacity={o} data-probe="skip">
      <path d={`M${top.join(" L")} L${bot.join(" L")} Z`} fill="#7cc3d8" fillOpacity={0.55} stroke="#e8f8ff" strokeWidth={5} strokeDasharray="18 10" strokeDashoffset={-t * 2} />
    </g>
  );
};

/** A polar sea rolling in over the top (`north`) or bottom of the world down to latitude `edge`, as `k` goes 0 → 1. */
export const PolarSea: React.FC<{ north: boolean; edge: number; k: number; t: number; lon0?: number; seed?: number }> = ({ north, edge, k, t, lon0 = 0, seed = 0 }) => {
  const ring: LL[] = [];
  const far = north ? 89.5 : -89.5;
  for (let lon = lon0 - 179.5; lon <= lon0 + 179.6; lon += 4) ring.push([lon, edge + Math.sin(lon / 9) * 1.5]);
  for (let lon = lon0 + 179.5; lon >= lon0 - 179.6; lon -= 6) ring.push([lon, far]);
  return <MapWater area={ring} from={[lon0, far]} k={k} t={t} deep={WATER_DEEP} seed={seed} band={40} />;
};

/** A big flow arrow drawn on the map from one [lon, lat] to another. */
export const MapArrow: React.FC<{ from: LL; to: LL; k: number; t: number; color?: string; w?: number }> = ({ from, to, k, t, color = "#e8f8ff", w = 26 }) => {
  const at = useAt();
  const a = at(from), b = at(to);
  if (!a || !b || k <= 0) return null;
  const kk = Math.min(1, k);
  const x = a[0] + (b[0] - a[0]) * kk, y = a[1] + (b[1] - a[1]) * kk;
  const ang = Math.atan2(y - a[1], x - a[0]);
  const head = (r: number, s: number) => `${x + Math.cos(ang) * r},${y + Math.sin(ang) * r} ${x + Math.cos(ang + s) * w * 1.4},${y + Math.sin(ang + s) * w * 1.4}`;
  return (
    <g data-probe="skip">
      <line x1={a[0]} y1={a[1]} x2={x} y2={y} stroke={INK} strokeWidth={w + 8} strokeLinecap="round" />
      <line x1={a[0]} y1={a[1]} x2={x} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray="30 18" strokeDashoffset={-t * 3} />
      <polygon points={`${head(w * 1.6, 0)} ${head(0, Math.PI / 2).split(" ")[1]} ${head(0, -Math.PI / 2).split(" ")[1]}`} fill={color} stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** A brake lever on a base, pulled from up (0) to down (1); sparks fly on `spark`. */
export const Brake: React.FC<{ x: number; y: number; pull: number; spark: number; s?: number }> = ({ x, y, pull, spark, s = 1 }) => {
  const a = -30 + 75 * Math.max(0, Math.min(1, pull));
  const r = rng("sparks");
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Block x={-90} y={-30} w={180} h={60} fill="#6a6f7a" r={10} />
      <g transform={`rotate(${a})`}>
        <Limb a={[0, 0]} b={[0, -230]} w={20} color="#c9ced6" />
        <Ball x={0} y={-240} r={36} fill="#d9452f" />
      </g>
      <Ball x={0} y={0} r={22} fill="#3a3f48" />
      {spark > 0 ? Array.from({ length: 10 }, (_, i) => {
        const ang = r() * Math.PI * 2, d = (30 + r() * 140) * spark;
        return <line key={i} x1={0} y1={0} x2={Math.cos(ang) * d} y2={Math.sin(ang) * d - 20} stroke="#ffd84a" strokeWidth={6} strokeLinecap="round" opacity={1 - spark * 0.6} />;
      }) : null}
    </g>
  );
};

/** A small striped lighthouse with a turning beam aimed at `aim` degrees. */
export const Lighthouse: React.FC<{ x: number; y: number; s?: number; aim: number; k?: number }> = ({ x, y, s = 1, aim, k = 1 }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * Math.min(1, k)})`}>
      <path d={`M 0 -150 L 300 ${-150 - 70} L 300 ${-150 + 70} Z`} fill="#fff3a8" opacity={0.45} transform={`rotate(${aim} 0 -150)`} />
      <path d="M -34 0 L -22 -130 L 22 -130 L 34 0 Z" fill="#f4f0e6" stroke={INK} strokeWidth={5} />
      <path d="M -30 -40 L -27 -75 L 27 -75 L 30 -40 Z" fill="#d9452f" />
      <rect x={-26} y={-158} width={52} height={30} fill="#ffe27a" stroke={INK} strokeWidth={5} />
      <path d="M -32 -158 L 0 -186 L 32 -158 Z" fill="#d9452f" stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** A small passenger jet heading right. */
export const Jet: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -60 0 Q 0 -14 60 -4 Q 70 0 60 4 Q 0 14 -60 0 Z" fill="#f4f6fa" stroke={INK} strokeWidth={4} />
    <path d="M -6 -2 L -30 -40 L -16 -40 L 18 -2 Z" fill="#c9ced6" stroke={INK} strokeWidth={3} />
    <path d="M -50 -2 L -62 -24 L -52 -24 L -38 -2 Z" fill="#c9ced6" stroke={INK} strokeWidth={3} />
  </g>
);



/** The sea's colour drying to the sea floor's as `k` goes 0 → 1. */
export const dryingSea = (k: number): string => {
  const a = [0x5f, 0x9f, 0xae], b = [0xd8, 0xb8, 0x78], kk = Math.max(0, Math.min(1, k));
  return `#${a.map((v, i) => Math.round(v + (b[i]! - v) * kk).toString(16).padStart(2, "0")).join("")}`;
};
export default EMap;

/** A nebula of drifting dust behind the stars, so deep space is never a flat sheet. */
export const Nebula: React.FC<{ o?: number }> = ({ o = 0.55 }) => (
  <g data-probe="skip" pointerEvents="none">
    <defs>
      <filter id="nebula12" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves={3} seed={5} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.35  0 0 0 0 0.85  0 0 0 1.6 -0.45" />
      </filter>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} filter="url(#nebula12)" opacity={o} />
  </g>
);
