// Shared pieces for v-20261223-12 ("What if every country got the places named after it?", device: route and race).
// The world map (Natural Earth projection), the namesakes as pieces of land carried across it to the country they are
// named after: whole countries with `Slide` (New Caledonia, Papua New Guinea, Indonesia's half of New Guinea) and
// states the country table lacks as simplified outlines with `SlideRing` (New South Wales, New Mexico, Nova Scotia,
// Georgia). Outlines are simplified ("Maps simplified" is in the description); no figure is typed here.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Glow, INK, STROKE } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import type { Ring } from "../../flat/slidering";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SEA = "#5f9fae";
export const GOLD = "#ffd84a";
export const RED = "#e5383b";

/** Simplified outlines ([lon, lat]) of the states the map's country table doesn't have on its own. */
export const NSW: Ring = [[141.0, -29.0], [148.95, -28.99], [150.0, -28.6], [151.0, -28.9], [152.0, -28.3], [153.55, -28.2], [153.6, -29.4],
  [153.1, -30.9], [152.5, -32.5], [151.3, -33.8], [150.8, -35.0], [150.1, -36.3], [149.98, -37.5], [148.2, -36.8], [147.0, -36.0], [145.0, -35.8],
  [143.5, -35.3], [142.0, -34.3], [141.0, -34.0]];
export const NEW_MEXICO: Ring = [[-109.05, 37.0], [-103.0, 37.0], [-103.0, 32.0], [-106.62, 32.0], [-106.53, 31.78], [-108.21, 31.78], [-108.21, 31.33], [-109.05, 31.33]];
export const NOVA_SCOTIA: Ring = [[-66.0, 43.8], [-65.3, 43.5], [-64.3, 44.4], [-63.3, 44.7], [-61.5, 45.1], [-61.0, 45.3], [-61.5, 45.6], [-62.5, 45.6],
  [-63.3, 45.75], [-64.0, 45.9], [-64.4, 45.3], [-65.0, 45.0], [-65.9, 44.5], [-66.2, 44.1]];
export const GEORGIA_US: Ring = [[-85.6, 35.0], [-83.1, 35.0], [-83.0, 34.5], [-81.4, 33.1], [-80.9, 32.05], [-81.45, 30.7], [-82.0, 30.55], [-82.2, 30.4],
  [-84.86, 30.7], [-85.0, 31.0], [-85.1, 32.0], [-84.9, 32.6]];
export const BRITISH_COLUMBIA: Ring = [[-139.0, 60.0], [-120.0, 60.0], [-120.0, 53.8], [-114.0, 49.0], [-123.3, 49.0], [-125.5, 49.8], [-128.0, 51.5],
  [-130.0, 54.7], [-133.0, 57.5], [-137.5, 59.2]];
export const WALES: Ring = [[-3.08, 53.43], [-3.4, 53.35], [-4.2, 53.3], [-4.7, 53.4], [-4.6, 53.15], [-4.3, 52.9], [-4.8, 52.8], [-4.1, 52.6],
  [-4.1, 52.3], [-4.6, 52.1], [-5.3, 51.9], [-5.1, 51.7], [-4.2, 51.6], [-3.3, 51.4], [-2.65, 51.6], [-2.7, 51.85], [-3.1, 52.0], [-3.0, 52.4],
  [-3.1, 52.9], [-2.75, 53.05]];

/** Where each piece lands: beside the country it is named after. */
export const TO = {
  nsw: [-13.5, 51.5] as LL,
  newMexico: [-102.5, 24.5] as LL,
  novaScotia: [-9.8, 57.6] as LL,
  newCaledonia: [1.8, 58.6] as LL,
  png: [-17.0, 6.8] as LL,
  westNG: [-25.5, 9.2] as LL,
};
export const HOME = { wales: [-3.8, 52.35] as LL, scotland: [-4.3, 56.9] as LL, guinea: [-10.9, 10.4] as LL, mexico: [-102.5, 23.6] as LL, sydney: [151.2, -33.87] as LL };

export const mixF = (a: Frame, b: Frame, k: number): Frame => {
  const q0 = Math.max(0, Math.min(1, k));
  const q = q0 * q0 * (3 - 2 * q0);
  return {
    center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q],
    scale: a.scale * Math.pow(b.scale / a.scale, q),
  };
};

export const F = {
  nswClose: { center: [147.5, -32.5], scale: 5000 } as Frame,
  australia: { center: [140, -28], scale: 1600 } as Frame,
  world: { center: [70, 15], scale: 420 } as Frame,
  britain: { center: [-7.5, 53.5], scale: 3000 } as Frame,
  britainWide: { center: [-8, 54], scale: 1800 } as Frame,
  usSouthwest: { center: [-105, 30.5], scale: 3000 } as Frame,
  atlantic: { center: [-36, 52], scale: 900 } as Frame,
  pacific: { center: [165.8, -21.4], scale: 10500 } as Frame,
  newGuinea: { center: [142, -5.0], scale: 3400 } as Frame,
  westAfrica: { center: [-14, 9], scale: 2000 } as Frame,
  usSoutheast: { center: [-83.5, 32.8], scale: 4200 } as Frame,
  americas: { center: [-95, 25], scale: 560 } as Frame,
};

/** The world map at frame `f`, the countries in `colors` painted. */
export const World: React.FC<{ f: Frame; colors?: Record<string, Fill>; political?: number; detail?: "110m" | "50m"; children?: React.ReactNode }> = ({
  f, colors = {}, political = 0.35, detail, children,
}) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={political} sea={SEA}
    detail={detail ?? (f.scale > 700 ? "50m" : "110m")} colors={colors}>
    <SeaMarks />
    {children}
  </WorldMap>
);

/** Wave crests drifting across the frame (light, so the open sea never reads as a flat sheet). */
export const SeaMarks: React.FC<{ o?: number }> = ({ o = 0.55 }) => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 34; r++) for (let c = 0; c < 18; c++) {
    const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 50, y = r * 62 - 40 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  return <g fill="none" stroke="#e8f4f2" strokeWidth={6} strokeLinecap="round" opacity={o}>{marks}</g>;
};

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** A dashed great-circle-ish arc from `a` to `b` (screen space, bowed up by `bow` px), drawn to `k`. */
export const Arc: React.FC<{ a: LL; b: LL; k: number; bow?: number; color?: string; width?: number }> = ({ a, b, k, bow = 260, color = "#ffffff", width = 10 }) => {
  const at = useAt();
  const A = at(a), B = at(b);
  if (!A || !B || k <= 0) return null;
  const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 - bow;
  const d = `M${A[0].toFixed(1)},${A[1].toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${B[0].toFixed(1)},${B[1].toFixed(1)}`;
  const kk = Math.min(1, k);
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 6} strokeLinecap="round" pathLength={1} strokeDasharray={`${kk} 1`} opacity={0.35} />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={`${kk} 1`} />
    </g>
  );
};

/** A small flag on a pin above a place, popping up on its word (`flag` is a name the flag table has). */
export const PinFlag: React.FC<{ at: LL; flag: string; k: number; t: number; w?: number }> = ({ at, flag, k, t, w = 96 }) => {
  if (k <= 0) return null;
  const h = (w * 2) / 3, rise = (1 - Math.min(1, k)) * 60;
  return (
    <On at={at} draw={(x, y) => (
      <g opacity={Math.min(1, k * 2)} transform={`translate(0 ${rise})`}>
        <line x1={x} y1={y - 10} x2={x} y2={y - 30 - h - 20} stroke={INK} strokeWidth={5} />
        <g transform={`rotate(${Math.sin(t / 9) * 3} ${x} ${y - 30 - h})`}>
          <rect x={x - 2} y={y - 50 - h} width={w + 4} height={h + 4} fill={INK} opacity={0.3} />
          <FlagArt name={flag} x={x} y={y - 52 - h} w={w} h={h} />
        </g>
      </g>
    )} />
  );
};

/** A big question mark that drops in and bobs. */
export const QMark: React.FC<{ x: number; y: number; k: number; t: number; size?: number; color?: string }> = ({ x, y, k, t, size = 200, color = GOLD }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -300;
  return (
    <g transform={`translate(0 ${drop + Math.sin(t / 9) * 8})`} opacity={Math.min(1, k * 2)}>
      <Glow x={x} y={y - size * 0.35} r={size * 0.6} color={color} o={0.35} />
      <text x={x + 7} y={y + 9} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill="#1b1b2a" opacity={0.35}>?</text>
      <text x={x} y={y} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill={color} stroke="#1b1b2a" strokeWidth={8}>?</text>
    </g>
  );
};

/** A dashed outline of a ring on the map (where a piece used to be). */
export const Hole: React.FC<{ ring: Ring; k: number }> = ({ ring, k }) => {
  const at = useAt();
  const xy = ring.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 3 || k <= 0) return null;
  const d = xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + " Z";
  return <path d={d} fill="#3d6f7c" fillOpacity={0.45 * Math.min(1, k)} stroke="#ffffff" strokeWidth={STROKE} strokeDasharray="14 10" opacity={Math.min(1, k)} />;
};

const props = { NSW, TO };
export default props;

/** Sydney's skyline standing at a screen point: blue-grey towers with lit windows behind the harbour bridge's arch and
 * the Opera House's white shells at the front (the city's own mark), so it reads as Sydney, not as bars. */
export const Skyline: React.FC<{ x: number; y: number; s?: number; k?: number; t: number }> = ({ x, y, s = 1, k = 1, t }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const towers = [[-64, 70, 22], [-40, 108, 26], [-12, 86, 22], [12, 132, 24], [38, 96, 22], [62, 78, 20]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * q})`}>
      <ellipse cx={0} cy={6} rx={120} ry={14} fill={INK} opacity={0.25} />
      {towers.map(([dx, hh, ww], i) => (
        <g key={i}>
          <rect x={dx! - ww! / 2} y={-hh!} width={ww!} height={hh!} fill={["#5d7f99", "#456a86", "#6f93ad"][i % 3]} stroke={INK} strokeWidth={4} />
          {Array.from({ length: Math.floor(hh! / 20) }, (_, j) => <rect key={j} x={dx! - ww! / 2 + 5} y={-hh! + 8 + j * 20} width={ww! - 10} height={6} fill={Math.sin(t / 7 + i * 2 + j) > 0.2 ? "#ffd84a" : "#a9c1d0"} />)}
        </g>
      ))}
      <path d="M-110,-4 Q-55,-70 0,-4" fill="none" stroke={INK} strokeWidth={11} />
      <path d="M-110,-4 Q-55,-70 0,-4" fill="none" stroke="#8d9aa1" strokeWidth={6} />
      <line x1={-112} y1={-4} x2={4} y2={-4} stroke={INK} strokeWidth={6} />
      <g transform="translate(40 0)">
        <path d="M-48,0 Q-40,-58 -10,-62 Q-22,-30 -14,0 Z" fill="#ffffff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M-22,0 Q-12,-72 22,-76 Q8,-36 14,0 Z" fill="#f4f1ea" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M6,0 Q18,-50 46,-50 Q34,-24 40,0 Z" fill="#ffffff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <rect x={-54} y={-2} width={104} height={12} fill="#d8c9a8" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};

/** A small sailing ship (a hull, two sails and a flag colour). */
export const Ship: React.FC<{ x: number; y: number; s?: number; t: number; flag?: string; flip?: boolean }> = ({ x, y, s = 1, t, flag = "#aa151b", flip }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 8) * 6}) scale(${flip ? -s : s} ${s}) rotate(${Math.sin(t / 11) * 3})`}>
    <path d="M-70,0 L70,0 L50,32 L-50,32 Z" fill="#7a4a24" stroke={INK} strokeWidth={4} />
    <line x1={-10} y1={0} x2={-10} y2={-120} stroke={INK} strokeWidth={5} />
    <line x1={30} y1={0} x2={30} y2={-90} stroke={INK} strokeWidth={5} />
    <path d="M-10,-112 Q25,-80 -10,-20 Z" fill="#f4ecd8" stroke={INK} strokeWidth={3} />
    <path d="M30,-84 Q58,-60 30,-18 Z" fill="#f4ecd8" stroke={INK} strokeWidth={3} />
    <path d="M-10,-120 L-46,-112 L-10,-104 Z" fill={flag} stroke={INK} strokeWidth={2} />
    <path d="M-80,36 q20,-8 40,0 t40,0 t40,0 t40,0" fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.7} transform={`translate(${(t * 2) % 40 - 20} 0)`} />
  </g>
);

/** Reveals `children` inside a circle growing from the screen point (x, y) to radius `r` as `k` goes 0 -> 1 (a flag
 * filling a piece of land from one spot, like paint poured on it). */
export const Wipe: React.FC<{ x: number; y: number; r: number; k: number; children: React.ReactNode }> = ({ x, y, r, k, children }) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  if (k <= 0) return null;
  if (k >= 1) return <>{children}</>;
  return (
    <g>
      <clipPath id={`wp${uid}`}><circle cx={x} cy={y} r={Math.max(1, r * k)} /></clipPath>
      <g clipPath={`url(#wp${uid})`}>{children}</g>
    </g>
  );
};

/** Lifts `children` (a piece of land drawn on the map) `up` px off the map, a soft shadow left on the sea below. */
export const Lifted: React.FC<{ up: number; children: React.ReactNode }> = ({ up, children }) => (
  <g>
    <g transform={`translate(${10 + up * 0.25} ${up * 0.55})`} opacity={0.22} style={{ filter: "brightness(0)" }}>{children}</g>
    <g transform={`translate(0 ${-up})`}>{children}</g>
  </g>
);

/** Dust and chips thrown off a torn coast at screen (x, y) as `p` goes 0 -> 1 (seeded, deterministic). */
export const Debris: React.FC<{ x: number; y: number; p: number; n?: number; spread?: number; seed?: number }> = ({ x, y, p, n = 12, spread = 220, seed = 1 }) => {
  if (p <= 0 || p >= 1) return null;
  const e = 1 - Math.pow(1 - p, 2);
  return (
    <g data-probe="skip">
      {Array.from({ length: n }, (_, i) => {
        const a = ((i * 137.5 + seed * 61) % 360) * (Math.PI / 180), r = spread * (0.45 + ((i * 53 + seed * 17) % 100) / 180);
        const px = x + Math.cos(a) * r * e, py = y + Math.sin(a) * r * e * 0.7 + 160 * p * p;
        return i % 3 ? <circle key={i} cx={px} cy={py} r={(10 + (i % 4) * 5) * (1 - p * 0.6)} fill="#e9e1cf" stroke={INK} strokeWidth={2} opacity={0.85 * (1 - p)} />
          : <path key={i} d={`M${px},${py} l14,-6 l6,14 l-16,4 Z`} fill="#c9a86a" stroke={INK} strokeWidth={2} opacity={1 - p} transform={`rotate(${p * 300 + i * 40} ${px} ${py})`} />;
      })}
    </g>
  );
};

/** How much bigger a lifted piece draws (it is nearer the camera the higher it flies): the same in every beat, so a
 * piece carried from one beat into the next keeps its size. */
export const flyScale = (lift: number): number => 1 + 0.1 * Math.max(0, lift);

/** Scales `children` by `s` about the screen point (x, y). */
export const Grow: React.FC<{ x: number; y: number; s: number; children: React.ReactNode }> = ({ x, y, s, children }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(4)}) translate(${(-x).toFixed(1)} ${(-y).toFixed(1)})`}>{children}</g>
);

/** Soft white clouds drifting past in screen space, `k` fading them in (a piece flying high reads as flight, not as a
 * pan). `dx`, `dy` px a frame; seeded and deterministic. */
export const Clouds: React.FC<{ k: number; t: number; dx?: number; dy?: number; n?: number; seed?: number; o?: number; s?: number }> = ({
  k, t, dx = 3, dy = 4, n = 6, seed = 1, o = 0.75, s = 1,
}) => {
  if (k <= 0) return null;
  const W = 1080 + 700, H = 1920 + 700;
  return (
    <g data-probe="skip" opacity={o * Math.min(1, k)}>
      {Array.from({ length: n }, (_, i) => {
        const x0 = ((i * 397 + seed * 211) % W), y0 = ((i * 631 + seed * 157) % H);
        const sz = s * (0.7 + ((i * 53 + seed * 29) % 100) / 120);
        const x = ((x0 + t * dx * sz) % W + W) % W - 350, y = ((y0 + t * dy * sz) % H + H) % H - 350;
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sz.toFixed(3)})`}>
            <ellipse cx={14} cy={30} rx={150} ry={34} fill="#1b1b2a" opacity={0.12} />
            <circle cx={-70} cy={0} r={52} fill="#ffffff" />
            <circle cx={-10} cy={-28} r={70} fill="#ffffff" />
            <circle cx={60} cy={-6} r={56} fill="#ffffff" />
            <rect x={-122} y={0} width={238} height={44} rx={22} fill="#ffffff" />
            <ellipse cx={-6} cy={34} rx={118} ry={12} fill="#dfe9ee" />
          </g>
        );
      })}
    </g>
  );
};
