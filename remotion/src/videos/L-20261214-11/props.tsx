// "Every Country vs 5 Real Map Rules": the game on the world map, shared by this video's beats. Every country in play
// stands on the map with a face; each round's losers crack and fall off on their words (the elimination kit,
// flat/eliminate.tsx). Who is in and who goes out comes from Python's maths (`cut`: the five rounds over the CIA World
// Factbook tables) through the beat's params (`board.field`, `board.gone`, `board.out`); nothing here decides, counts or
// types a figure. Each round's component (People, Coast, Land, Ties, Survivor) draws its own things acting on the map
// from `params.acts`: crowds, boats measuring coasts, Egypt's outline as a measuring stick, hands across borders.
import React, { useMemo } from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, View, motion, rng, shade } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Lift, WorldMap, country, countries, useAt, useMap } from "../../flat/map";
import { Eliminate, fitView, lerpView, mainCentroid, type ElimRound } from "../../flat/eliminate";
import { CountryDots } from "../../flat/people";
import { CountryFace, ShapeFace, faceSpot, type Mood } from "../../flat/faces";
import { FlagArt, hasFlag } from "../../flat/flags";
import { Breaker } from "../../flat/nature";
import { Char } from "../../flat/cast";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Any = any;
export type LL = [number, number];
export type M = ReturnType<typeof motion>;
type View2 = { center: LL; scale: number };

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };
/** The frame an act's word lands (`null` = from the start of the beat). */
export const atOf = (m: M, ev: Any, dflt = 0): number => (ev ? m.at(String(ev), dflt) : 0);
/** 0 → 1 over `dur` frames from the act's word. */
export const kOf = (m: M, ev: Any, dur = 14): number => (ev ? m.lerp([m.at(String(ev), 0), m.at(String(ev), 0) + dur], [0, 1]) : 1);
/** 1, then 0 over 10 frames from the `out` word. */
export const outOf = (m: M, ev: Any): number => (ev ? 1 - m.lerp([m.at(String(ev), 1e9), m.at(String(ev), 1e9) + 10], [0, 1]) : 1);

/** Names from a param: a list of names, a maths series ({x: names}), or a list of either. */
export function names(v: Any): string[] {
  if (!v) return [];
  if (Array.isArray(v)) return v.flatMap((x) => (typeof x === "string" ? [x] : names(x)));
  if (typeof v === "object" && Array.isArray(v.x)) return v.x.filter((x: Any) => typeof x === "string");
  return [];
}

/** The camera: each key eased in over ~0.9 s from its word; a key is a framing of names (`fit`) or a point and scale. */
export function camAt(m: M, cams: Any[], w: number, h: number, fallback: View2 = { center: [10, 20], scale: 300 }): View2 {
  const view = (k: Any): View2 => (k.fit ? fitView(k.fit, w, h, { pad: k.pad ?? 140 }) : { center: k.c as LL, scale: k.s as number });
  if (!cams.length) return fallback;
  let v = view(cams[0]);
  for (const k of cams.slice(1)) {
    const f = m.at(String(k.at), 0);
    const e = (m.t - f) / 27;
    if (e <= 0) continue;
    v = lerpView(v, view(k), e);
  }
  // a slow drift so the map never stands still between keys
  return { center: [v.center[0] + m.wave(260, 0.25), v.center[1] + m.wave(310, 0.15)], scale: v.scale * (1 + m.t * 0.00012) };
}

/** Where the countries in play are, by name: their main piece's middle. */
export const centre = (n: string): LL | null => {
  const c = country(n, "110m");
  return c ? mainCentroid(c as Any) : null;
};
export const pointOf = (x: Any): LL | null => (Array.isArray(x) ? (x as LL) : typeof x === "string" ? centre(x) : null);

// ------------------------------------------------------------------ routes along real coasts ([lon, lat], west to east)
export const ROUTES: Record<string, LL[]> = {
  algeria: [[-2.2, 35.1], [-1.1, 35.6], [0.1, 35.9], [1.3, 36.5], [2.4, 36.6], [3.1, 36.8], [4.2, 36.9], [5.1, 36.7], [6.2, 37.0], [7.2, 37.1], [8.0, 36.9], [8.6, 36.95]],
  australia: [[115.0, -21.5], [113.6, -26.0], [115.0, -33.6], [118.0, -35.1], [123.5, -33.9], [131.0, -31.6], [138.0, -35.6], [141.0, -38.4], [146.5, -39.1], [150.0, -37.4], [153.2, -30.0], [153.4, -25.0], [150.0, -22.0], [146.0, -18.5], [145.3, -14.8], [142.5, -10.8]],
  brazil: [[-51.0, 4.0], [-48.5, -1.2], [-44.0, -2.6], [-38.5, -3.7], [-35.2, -5.8], [-34.9, -8.0], [-38.5, -13.0], [-39.0, -17.5], [-41.0, -22.0], [-43.2, -22.9], [-48.0, -26.0], [-49.5, -29.0], [-53.4, -33.7]],
  india: [[68.8, 23.0], [70.2, 20.9], [72.8, 19.0], [73.4, 16.0], [74.8, 12.8], [76.3, 9.9], [77.5, 8.1], [79.9, 10.3], [80.3, 13.1], [82.3, 16.6], [85.8, 19.8], [87.2, 21.5]],
  africa: [[-17.0, 14.7], [-13.0, 9.5], [-7.5, 4.4], [-1.0, 5.0], [3.4, 6.4], [8.6, 4.4], [9.5, 0.5], [12.2, -5.9], [13.2, -8.8], [11.8, -17.2], [14.5, -22.9], [18.4, -33.9], [25.6, -33.9], [31.0, -29.8], [35.5, -24.0], [40.5, -15.0], [39.3, -6.8], [39.7, -4.0]],
  nigeria: [[2.7, 6.4], [3.4, 6.4], [4.5, 6.2], [5.6, 5.4], [6.0, 4.3], [7.0, 4.4], [8.3, 4.5], [8.6, 4.6]],
  congo: [[12.2, -5.75], [12.3, -6.0], [12.45, -6.05]],
  poland: [[14.2, 53.9], [15.5, 54.2], [16.9, 54.6], [18.0, 54.8], [18.6, 54.4], [19.6, 54.4]],
  romania: [[29.6, 45.2], [29.0, 44.5], [28.6, 43.8]],
};

/** Where a point is along a [x, y] polyline at `k` (0 → 1), with its heading. */
export function along(P: [number, number][], k: number): { x: number; y: number; a: number; d: string } | null {
  if (P.length < 2) return null;
  const seg = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i]![0], p[1] - P[i]![1]));
  let left = seg.reduce((a, b) => a + b, 0) * clamp01(k);
  const pts: [number, number][] = [P[0]!];
  for (let i = 0; i < seg.length; i++) {
    const [ax, ay] = P[i]!, [bx, by] = P[i + 1]!;
    if (left <= seg[i]! || i === seg.length - 1) {
      const u = clamp01(left / (seg[i]! || 1));
      const x = ax + (bx - ax) * u, y = ay + (by - ay) * u;
      pts.push([x, y]);
      return { x, y, a: (Math.atan2(by - ay, bx - ax) * 180) / Math.PI, d: "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L") };
    }
    pts.push([bx, by]);
    left -= seg[i]!;
  }
  return null;
}

// ------------------------------------------------------------------ things that act on the map

/** A small sailing boat measuring a coast: it sails `route` from `from` to `stop` (shares of the route), a white wake
 * behind it and a yellow measuring line unspooling along the shore; at the end a sign with the coast's figure. */
export const Boat: React.FC<{ route: LL[]; k: number; t: number; label?: string; buoy?: boolean; s?: number }> = ({ route, k, t, label, buoy, s = 1 }) => {
  const at = useAt();
  const P = route.map((p) => at(p)).filter(Boolean) as [number, number][];
  const pos = along(P, k);
  if (!pos || k <= 0) return null;
  const end = P[P.length - 1]!;
  const bob = Math.sin(t / 7) * 3;
  return (
    <g>
      <path d={pos.d} fill="none" stroke={INK} strokeWidth={13 * s} strokeLinecap="round" strokeLinejoin="round" opacity={0.6} />
      <path d={pos.d} fill="none" stroke="#ffd84a" strokeWidth={8 * s} strokeLinecap="round" strokeLinejoin="round" />
      <path d={pos.d} fill="none" stroke={INK} strokeWidth={2.5 * s} strokeDasharray={`${4 * s} ${14 * s}`} />
      {buoy ? (
        <g transform={`translate(${end[0]} ${end[1] + Math.sin(t / 9) * 2})`}>
          <line x1={0} y1={0} x2={0} y2={-46 * s} stroke={INK} strokeWidth={5 * s} />
          <path d={`M0,${-46 * s} L${30 * s},${-37 * s} L0,${-28 * s} Z`} fill="#e8453c" stroke={INK} strokeWidth={3 * s} />
          <circle cx={0} cy={0} r={13 * s} fill="#e8453c" stroke={INK} strokeWidth={4 * s} />
        </g>
      ) : null}
      <g transform={`translate(${pos.x} ${pos.y + bob}) rotate(${pos.a}) scale(${s})`}>
        {[0, 1, 2].map((i) => {
          const u = ((t * 0.05 + i / 3) % 1);
          return <path key={i} d={`M${-26 - u * 60},${-10 - u * 10} Q${-20 - u * 40},0 ${-26 - u * 60},${10 + u * 10}`} fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.8 * (1 - u)} />;
        })}
        <path d="M-26,-9 L22,-9 L32,0 L22,9 L-26,9 Z" fill="#fbf4e2" stroke={INK} strokeWidth={4} />
      </g>
      <g transform={`translate(${pos.x} ${pos.y + bob}) scale(${s})`}>
        <line x1={0} y1={0} x2={0} y2={-52} stroke={INK} strokeWidth={4} />
        <path d="M2,-50 L30,-12 L2,-12 Z" fill="#ffffff" stroke={INK} strokeWidth={3.5} />
        <path d="M-2,-44 L-20,-12 L-2,-12 Z" fill="#e8453c" stroke={INK} strokeWidth={3} />
      </g>
      {label ? <Plaque x={pos.x} y={pos.y - 80 * s} text={label} k={clamp01(k * 3)} /> : null}
    </g>
  );
};

/** A small hanging sign over a point (the figure on a thing in the place), popping in on `k`. */
export const Plaque: React.FC<{ x: number; y: number; text: string; k?: number; color?: string; size?: number }> = ({ x, y, text, k = 1, color = "#fbf4e2", size = 40 }) => {
  if (k <= 0 || !text) return null;
  const w = Math.max(120, text.length * size * 0.62 + 40), h = size * 1.6;
  const s = 0.6 + 0.4 * ease(k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp01(k * 2)}>
      <line x1={0} y1={h / 2} x2={0} y2={h / 2 + 34} stroke={INK} strokeWidth={5} />
      <rect x={-w / 2 + 5} y={-h / 2 + 6} width={w} height={h} rx={12} fill={INK} opacity={0.3} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} fill={color} stroke={INK} strokeWidth={4} />
      <text x={0} y={3} fontFamily="Poppins" fontWeight={800} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={INK}>{text}</text>
    </g>
  );
};

/** A surveyor's tape unrolling from one [lon, lat] to another: a yellow band with ink ticks, its reel riding the end. */
export const Tape: React.FC<{ from: LL; to: LL; k: number; t: number }> = ({ from, to, k, t }) => {
  const at = useAt();
  const A = at(from), B = at(to);
  if (!A || !B || k <= 0) return null;
  const e = ease(k);
  const x = A[0] + (B[0] - A[0]) * e, y = A[1] + (B[1] - A[1]) * e;
  const len = Math.hypot(x - A[0], y - A[1]);
  const ang = (Math.atan2(B[1] - A[1], B[0] - A[0]) * 180) / Math.PI;
  const ticks = Math.floor(len / 28);
  return (
    <g transform={`translate(${A[0]} ${A[1]}) rotate(${ang})`}>
      <rect x={0} y={-15} width={len} height={30} fill="#ffd84a" stroke={INK} strokeWidth={4} />
      {Array.from({ length: ticks }, (_, i) => <line key={i} x1={i * 28 + 14} y1={-15} x2={i * 28 + 14} y2={i % 5 === 0 ? 8 : -2} stroke={INK} strokeWidth={3} />)}
      <g transform={`translate(${len} 0) rotate(${t * 9})`}>
        <circle r={30} fill="#e8453c" stroke={INK} strokeWidth={5} />
        <circle r={9} fill="#fbf4e2" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};

/** Hands reaching from one country to each neighbour, one after another over `dur`, shaking where they meet. */
export const Ties: React.FC<{ from: string; to: Any[]; k0: number; t: number; dur: number; color?: string }> = ({ from, to, k0, t, dur, color = "#8a4fc8" }) => {
  const at = useAt();
  const a = pointOf(from);
  const A = a ? at(a) : null;
  if (!A || t < k0) return null;
  return (
    <g>
      {to.map((x, i) => {
        const b = pointOf(x);
        const B = b ? at(b) : null;
        if (!B) return null;
        const start = k0 + (to.length > 1 ? (i / (to.length - 1)) * dur : 0);
        const k = clamp01((t - start) / 14);
        if (k <= 0) return null;
        const mx = A[0] + (B[0] - A[0]) * 0.5 * ease(k), my = A[1] + (B[1] - A[1]) * 0.5 * ease(k);
        const nx = B[0] - (B[0] - A[0]) * 0.5 * ease(k), ny = B[1] - (B[1] - A[1]) * 0.5 * ease(k);
        const met = k >= 1;
        const shake = met ? Math.sin((t - start) / 2.2) * 5 * Math.exp(-(t - start - 14) / 30) : 0;
        const ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
        return (
          <g key={i}>
            <line x1={A[0]} y1={A[1]} x2={mx} y2={my} stroke={INK} strokeWidth={11} strokeLinecap="round" />
            <line x1={A[0]} y1={A[1]} x2={mx} y2={my} stroke={color} strokeWidth={6} strokeLinecap="round" />
            <line x1={B[0]} y1={B[1]} x2={nx} y2={ny} stroke={INK} strokeWidth={11} strokeLinecap="round" />
            <line x1={B[0]} y1={B[1]} x2={nx} y2={ny} stroke="#f2b544" strokeWidth={6} strokeLinecap="round" />
            <Hand x={mx} y={my + shake} a={ang} color={color} />
            <Hand x={nx} y={ny - shake} a={ang + Math.PI} color="#f2b544" />
          </g>
        );
      })}
    </g>
  );
};

export const Hand: React.FC<{ x: number; y: number; a: number; color: string; s?: number }> = ({ x, y, a, color, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI}) scale(${s})`}>
    <rect x={-22} y={-9} width={16} height={18} rx={4} fill={color} stroke={INK} strokeWidth={3.5} />
    <path d="M-6,-11 Q10,-14 13,-6 L13,6 Q10,12 -6,11 Z" fill="#f4c69a" stroke={INK} strokeWidth={3.5} />
    <path d="M2,-12 Q8,-20 13,-13" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
  </g>
);

/** A snowy mountain pushing up at [lon, lat] as `k` goes 0 → 1, a climber and a flag on top, its height on a sign. */
export const MapPeak: React.FC<{ ll: LL; k: number; t: number; label?: string; flag?: string; s?: number }> = ({ ll, k, t, label, flag = "China", s = 1 }) => {
  const xy = useAt()(ll);
  if (!xy || k <= 0) return null;
  const hgt = 150 * s * ease(k);
  const [x, y] = xy;
  return (
    <g>
      <ellipse cx={x} cy={y + 4} rx={110 * s} ry={18 * s} fill={INK} opacity={0.25} />
      <path d={`M${x - 110 * s},${y} L${x - 20 * s},${y - hgt} L${x},${y - hgt * 0.92} L${x + 25 * s},${y - hgt * 1.02} L${x + 110 * s},${y} Z`} fill="#8a7a6a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${x - 45 * s},${y - hgt * 0.62} L${x - 20 * s},${y - hgt} L${x},${y - hgt * 0.92} L${x + 25 * s},${y - hgt * 1.02} L${x + 52 * s},${y - hgt * 0.6} L${x + 20 * s},${y - hgt * 0.7} L${x - 5 * s},${y - hgt * 0.6} Z`} fill="#ffffff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {k >= 0.98 && hasFlag(flag) ? (
        <g>
          <line x1={x + 25 * s} y1={y - hgt * 1.02} x2={x + 25 * s} y2={y - hgt * 1.02 - 60 * s} stroke={INK} strokeWidth={4} />
          <FlagArt name={flag} x={x + 27 * s} y={y - hgt * 1.02 - 60 * s} w={48 * s} h={32 * s} wave />
        </g>
      ) : null}
      {label ? <Plaque x={x - 150 * s} y={y - hgt * 0.75} text={label} k={clamp01((k - 0.7) * 4)} /> : null}
      {k > 0.2 ? <Char x={x - 30 * s + 40 * s * ease(k)} y={y - hgt * 0.98 * ease(k) + Math.sin(t / 6) * 2} s={34 * s} outfit="tee" face="grin" armR={[150, 20]} /> : null}
    </g>
  );
};

/** A magnifying glass travelling over [lon, lat] points as `k` goes 0 → 1. */
export const Glass: React.FC<{ via: LL[]; k: number; t: number; r?: number }> = ({ via, k, t, r = 110 }) => {
  const at = useAt();
  const P = via.map((p) => at(p)).filter(Boolean) as [number, number][];
  const pos = along(P, ease(k));
  if (!pos || k <= 0) return null;
  const pop = clamp01(k * 6);
  return (
    <g transform={`translate(${pos.x} ${pos.y + Math.sin(t / 10) * 4}) scale(${0.5 + 0.5 * pop})`}>
      <line x1={r * 0.7} y1={r * 0.7} x2={r * 1.45} y2={r * 1.45} stroke={INK} strokeWidth={30} strokeLinecap="round" />
      <line x1={r * 0.75} y1={r * 0.75} x2={r * 1.4} y2={r * 1.4} stroke="#8a5a2b" strokeWidth={18} strokeLinecap="round" />
      <circle r={r} fill="#dff3ff" opacity={0.25} />
      <circle r={r} fill="none" stroke={INK} strokeWidth={16} />
      <circle r={r} fill="none" stroke="#c9ced6" strokeWidth={8} />
      <path d={`M${-r * 0.55},${-r * 0.35} Q${-r * 0.4},${-r * 0.6} ${-r * 0.1},${-r * 0.66}`} stroke="#ffffff" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>
  );
};

/** The five round tokens (a crowd, a wave, a tape, a handshake, a mountain) dropping into a row across the top. */
export const TOKEN_COLORS = ["#d8323c", "#1f7fc4", "#2e9e5b", "#8a4fc8", "#e07a1f"];
export const Tokens: React.FC<{ m: M; at: number; dur: number; x?: number; y?: number; gap?: number; hit?: number }> = ({ m, at, dur, x = 330, y = 120, gap = 150, hit }) => (
  <g>
    {TOKEN_COLORS.map((c, i) => {
      const start = at + (i / 4) * dur;
      const k = m.pop(start);
      if (k <= 0) return null;
      return (
        <Alive key={i} x={x + i * gap} y={y} k={k} hit={hit} seed={`tok${i}`} idle={0.5} ring={c} ringR={60}>
          <circle r={58} fill={INK} opacity={0.3} cx={5} cy={7} />
          <circle r={58} fill={c} stroke={INK} strokeWidth={6} />
          <circle r={46} fill="#fbf4e2" stroke={INK} strokeWidth={4} />
          <TokenIcon i={i} />
        </Alive>
      );
    })}
  </g>
);

const TokenIcon: React.FC<{ i: number }> = ({ i }) => {
  if (i === 0) return (
    <g>{[-18, 0, 18].map((dx, j) => <g key={j}><circle cx={dx} cy={-8 + (j === 1 ? -4 : 0)} r={9} fill={INK} /><rect x={dx - 10} y={4 + (j === 1 ? -4 : 0)} width={20} height={20} rx={8} fill={INK} /></g>)}</g>
  );
  if (i === 1) return <path d="M-32,6 Q-20,-14 -8,6 T16,6 T40,6" transform="translate(-4 0)" fill="none" stroke="#1f7fc4" strokeWidth={9} strokeLinecap="round" />;
  if (i === 2) return (
    <g><rect x={-32} y={-10} width={50} height={20} fill="#ffd84a" stroke={INK} strokeWidth={4} /><circle cx={22} cy={0} r={16} fill="#e8453c" stroke={INK} strokeWidth={4} /></g>
  );
  if (i === 3) return <g><Hand x={-12} y={0} a={0} color="#8a4fc8" s={1.2} /><Hand x={12} y={4} a={Math.PI} color="#f2b544" s={1.2} /></g>;
  return <path d="M-32,22 L-6,-24 L4,-10 L12,-20 L32,22 Z M-14,-10 L-6,-24 L2,-12 Z" fill="#8a7a6a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
};

/** Faces on named countries with a mood from a word on (sweating before their round, grinning with relief). */
export const Moods: React.FC<{ list: { names: string[]; at: number; mood: Mood }[]; detail?: "110m" | "50m" }> = ({ list, detail }) => (
  <g>
    {list.flatMap((l) => l.names.map((n) => <CountryFace key={`${n}${l.at}`} name={n} mood={l.mood} k={1} hit={l.at} detail={detail} max={120} />))}
  </g>
);

/** The open sea never reads as a flat sheet: rows of small wave crests drift across the water, masked off the land. */
export const SeaTexture: React.FC<{ t: number; w: number; h: number; color?: string }> = ({ t, w, h, color = "#ffffff" }) => {
  const { path } = useMap();
  const land = useMemo(() => countries("110m").map((c: Any) => path(c) ?? "").join(" "), [path]);
  const id = "seaMaskL1214";
  const r = rng("seaTexture");
  const crests = useMemo(() => Array.from({ length: 24 * 13 }, (_, i) => [((i % 24) + r() * 0.8) * (w / 24), (Math.floor(i / 24) + r() * 0.8) * (h / 13), r()] as const), [w, h]);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <g data-probe="skip">
      <defs>
        <mask id={id}><rect x={-w} y={-h} width={w * 3} height={h * 3} fill="#fff" /><path d={land} fill="#000" stroke="#000" strokeWidth={14} /></mask>
      </defs>
      <g mask={`url(#${id})`}>
        {crests.map(([x, y, ph], i) => {
          const dx = ((t * 0.9 + ph * 80) % 80) - 40;
          return <path key={i} d={`M${x + dx - 18},${y} Q${x + dx},${y - 10} ${x + dx + 18},${y}`} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" opacity={0.28 + 0.2 * Math.sin(t / 14 + ph * 6)} />;
        })}
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ flags on the countries the lines name

/** The countries a line names, each shown with its whole flag inside its outline on its word (owner, 2026-11-19 and
 * 2026-11-23: a country named on the map wears its flag), then cracking off FLAG_LEAD frames later. */
export const FLAGGED: { flag: string }[] = [
  { flag: "Algeria" }, { flag: "Argentina" }, { flag: "Australia" }, { flag: "Austria" }, { flag: "Belgium" }, { flag: "Bolivia" },
  { flag: "Canada" }, { flag: "Chad" }, { flag: "China" }, { flag: "Colombia" }, { flag: "Denmark" }, { flag: "Egypt" },
  { flag: "Ethiopia" }, { flag: "France" }, { flag: "Germany" }, { flag: "India" }, { flag: "Indonesia" }, { flag: "Iran" },
  { flag: "Ireland" }, { flag: "Japan" }, { flag: "Kazakhstan" }, { flag: "Libya" }, { flag: "Liechtenstein" }, { flag: "Mali" },
  { flag: "Mexico" }, { flag: "Monaco" }, { flag: "Myanmar" }, { flag: "Netherlands" }, { flag: "New Zealand" }, { flag: "Niger" },
  { flag: "Nigeria" }, { flag: "Norway" }, { flag: "Pakistan" }, { flag: "Peru" }, { flag: "Poland" }, { flag: "Romania" },
  { flag: "Russia" }, { flag: "Spain" }, { flag: "Turkey" }, { flag: "United Kingdom" }, { flag: "Brazil" }, { flag: "Saudi Arabia" },
  { flag: "Switzerland" }, { flag: "United States of America" }, { flag: "South Africa" }, { flag: "Angola" }, { flag: "Philippines" },
  { flag: "Chile" }, { flag: "Venezuela" }, { flag: "Cuba" }, { flag: "Tanzania" }, { flag: "Mozambique" }, { flag: "Jamaica" },
  { flag: "Bahamas" }, { flag: "Barbados" }, { flag: "Fiji" }, { flag: "Samoa" }, { flag: "Tonga" }, { flag: "Vanuatu" },
];
const FLAGGED_SET = new Set(FLAGGED.map((f) => f.flag));
export const FLAG_LEAD = 12;

/** A named country's flag, fitted whole inside its outline (clipped to it), from its word until it starts to crack. */
export const NamedFlag: React.FC<{ name: string; from: number; to: number; t: number; detail: "110m" | "50m" }> = ({ name, from, to, t, detail }) => {
  const { path } = useMap();
  const c = country(name, detail);
  if (!c || t < from || t > to || !hasFlag(name)) return null;
  const d = path(c as Any) ?? "";
  const [[x0, y0], [x1, y1]] = path.bounds(c as Any);
  const k = clamp01((t - from) / 5);
  const id = `nf${name.replace(/[^a-zA-Z]/g, "")}${Math.round(from)}`;
  return (
    <g opacity={k}>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <FlagArt name={name} x={x0} y={y0} w={Math.max(4, x1 - x0)} h={Math.max(4, y1 - y0)} cover />
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

// ------------------------------------------------------------------ the board on the map, from the beat's params

export type Board = { field: string[]; rounds: ElimRound[]; gone: Set<string>; style: "crack" | "drop" | "fade" };

/** The elimination board for this beat: everything gone in earlier rounds and earlier beats is sea from the start; the
 * acts' `crack` names go on their words; a `sweep` takes the rest of this round's losers (`board.out`, less those named
 * here or kept for a later beat). `only` keeps just those names on the map. */
export function useBoard(p: SceneProps, m: M): Board | null {
  const P = p.beat.params as Any;
  const b = P.board;
  return useMemo(() => {
    const acts: Any[] = P.acts ?? [];
    const only = acts.find((a) => a.do === "only");
    const field = names(b?.field);
    if (!b && !only) return null;
    const base = field.length ? field : countries("110m").map((c: Any) => c.properties.name as string);
    const gone = new Set<string>([...names(b?.gone), ...names(b?.done)]);
    if (only) for (const n of base) if (!names(only.names).includes(n)) gone.add(n);
    const rounds: ElimRound[] = [{ at: -100000, out: [...gone], dur: 1 }];
    const named = new Set<string>();
    for (const a of acts) {
      if (a.do === "crack") {
        const out = names(a.names).filter((n) => !gone.has(n));
        out.forEach((n) => named.add(n));
        if (out.length) rounds.push({ at: m.at(String(a.at), 0) + FLAG_LEAD, out, dur: a.dur ?? Math.min(24, 6 + out.length * 3), order: a.order });
      }
    }
    for (const a of acts) {
      if (a.do === "sweep") {
        const keep = new Set(names(a.keep));
        const out = names(b?.out).filter((n) => !gone.has(n) && !named.has(n) && !keep.has(n));
        if (out.length) rounds.push({ at: m.at(String(a.at), 0), out, dur: a.dur ?? 40, order: "west" });
      }
    }
    return { field: base, rounds, gone, style: (b?.style ?? "crack") as Board["style"] };
  }, [JSON.stringify(P.board), JSON.stringify(P.acts), JSON.stringify(p.beat.events)]);   // eslint-disable-line react-hooks/exhaustive-deps
}

/** Countries near the camera (a fine map draws only these: all ~240 at the fine detail is too slow). */
export function nearby(center: LL, deg = 40): string[] {
  const rad = Math.PI / 180;
  const dist = (a: LL, b: LL) => Math.acos(Math.min(1, Math.sin(a[1] * rad) * Math.sin(b[1] * rad) + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.cos((a[0] - b[0]) * rad))) / rad;
  return countries("110m").filter((c: Any) => dist(mainCentroid(c) as LL, center) < deg).map((c: Any) => c.properties.name as string);
}

/** The shared look of a round: the map's sea and land tone, the gold of the players. */
export type Look = { sea: string; land: string; gold: string; bg: string; political: number };
export const LOOKS: Record<string, Look> = {
  open: { sea: "#5f9fae", land: "#e8d4a2", gold: "#f2b544", bg: "#4c8d9c", political: 0.25 },
  people: { sea: "#6aa7b8", land: "#ead7a8", gold: "#f2b544", bg: "#58939f", political: 0.25 },
  coast: { sea: "#3f86b0", land: "#e3d1a0", gold: "#f5c04e", bg: "#2f6f96", political: 0.2 },
  land: { sea: "#6b9fa0", land: "#dcc58e", gold: "#e9a93c", bg: "#5a8a8b", political: 0.3 },
  ties: { sea: "#5d8fb0", land: "#e2cfa6", gold: "#f2b544", bg: "#4d7c9c", political: 0.25 },
  survivor: { sea: "#4f8fa3", land: "#e8d4a2", gold: "#ffcc4a", bg: "#3f7c8f", political: 0.2 },
};

/**
 * One beat on the game map: the camera (`params.cams`), the board (losers cracking on their words, faces on), the round
 * sign, plates, crowds, moods, the glass and the tokens; `children(m, ctx)` adds the round's own things inside the map,
 * `over(m)` things over it in frame pixels.
 */
export const GameMap: React.FC<{
  p: SceneProps; look: Look; children?: (m: M, field: string[]) => React.ReactNode; over?: (m: M) => React.ReactNode;
}> = ({ p, look, children, over }) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const W = p.tl.width, H = p.tl.height;
  const acts: Any[] = P.acts ?? [];
  const cam = camAt(m, P.cams ?? [], W, H);
  const fine = P.detail === "fine";
  const board = useBoard(p, m);
  const only = fine ? nearby(cam.center, 35) : undefined;
  const flash = acts.find((a) => a.do === "flash");
  const hi = acts.filter((a) => a.do === "hi" && m.t >= atOf(m, a.at)).flatMap((a) => names(a.names));
  const moods = [
    ...acts.filter((a) => a.do === "worry").map((a) => ({ names: names(a.names), at: atOf(m, a.at), mood: "worried" as Mood })),
    ...acts.filter((a) => a.do === "relief").map((a) => ({ names: names(a.names), at: atOf(m, a.at), mood: "grin" as Mood })),
  ].filter((l) => m.t >= l.at);
  // a country with a mood of its own wears that face until it cracks (the board's own face steps aside)
  const moodNames = new Set(moods.flatMap((l) => l.names));
  const cracking = board ? new Map(board.rounds.flatMap((r) => r.out.map((n) => [n, r.at] as const))) : new Map<string, number>();
  const faceList = board ? board.field.filter((n) => !moodNames.has(n)) : [];
  const moodNow = moods.map((l) => ({ ...l, names: l.names.filter((n) => !(cracking.has(n) && m.t >= (cracking.get(n) ?? 1e9) - 2)) }));
  const tokens = acts.find((a) => a.do === "tokens");
  return (
    <Stage p={p} bg={look.bg} vignette={0.28}>
      <View zoom={1.01 + m.wave(150, 0.006)}>
        <WorldMap w={W} h={H} kind="world" center={cam.center} scale={cam.scale} lon0={P.lon0 ?? 0} look="vintage" political={look.political}
          sea={look.sea} land={look.land} detail={fine ? "50m" : "110m"} only={only}>
          <SeaTexture t={m.t} w={W} h={H} />
          {board ? (
            <Eliminate field={only ? board.field.filter((n) => only.includes(n)) : board.field} rounds={board.rounds} style={board.style}
              fill={look.gold} sea={look.sea} ghost={0.35} hi={hi} hit={flash ? atOf(m, flash.at) : undefined}
              detail={fine ? "50m" : "110m"} faces={faceList} faceMax={fine ? 150 : 110} />
          ) : null}
          {acts.filter((a) => a.do === "crack").flatMap((a, j) => names(a.names).filter((n) => FLAGGED_SET.has(n)).map((n) => (
            <NamedFlag key={`nf${j}${n}`} name={n} from={atOf(m, a.at)} to={atOf(m, a.at) + FLAG_LEAD + 1} t={m.t} detail={fine ? "50m" : "110m"} />
          )))}
          {acts.filter((a) => a.do === "flags").flatMap((a, j) => names(a.names).filter((n) => FLAGGED_SET.has(n)).map((n) => (
            <NamedFlag key={`fl${j}${n}`} name={n} from={atOf(m, a.at)} to={a.out ? atOf(m, a.out) : 1e9} t={m.t} detail={fine ? "50m" : "110m"} />
          )))}
          <Moods list={moodNow} detail={fine ? "50m" : "110m"} />
          {acts.filter((a) => a.do === "crowd").map((a, i) => (
            <CountryDots key={`c${i}`} name={a.name} n={a.n ?? 60} k={kOf(m, a.at, 30)} from={a.from} t={m.t} seed={`${a.name}${i}`} r={fine ? 7 : 5} color="#fff3c4" />
          ))}
          {acts.filter((a) => a.do === "crowds").flatMap((a, j) => names(a.names).map((n, i) => (
            <CountryDots key={`cs${j}${i}`} name={n} n={Math.max(6, 50 - i * 3)} k={m.lerp([atOf(m, a.at) + i * 2, atOf(m, a.at) + i * 2 + 30], [0, 1])} t={m.t} seed={`cs${n}`} r={5} color="#fff3c4" />
          )))}
          {acts.filter((a) => a.do === "thin").flatMap((a, j) => names(a.names).map((n, i) => (
            <CountryDots key={`th${j}${i}`} name={n} n={40} k={1 - 0.75 * kOf(m, a.at, 30)} t={m.t} seed={`cs${n}`} r={5} color="#fff3c4" />
          )))}
          {children ? children(m, board?.field ?? []) : null}
          {acts.filter((a) => a.do === "glass").map((a, i) => (
            <Glass key={`g${i}`} via={a.via} k={m.lerp([atOf(m, a.at), atOf(m, a.at) + (a.dur ?? 60)], [0, 1])} t={m.t} />
          ))}
          {acts.filter((a) => a.do === "lens").map((a, i) => (
            <g key={`l${i}`} opacity={outOf(m, a.out)}><Glass via={[a.focus, a.focus]} k={kOf(m, a.at, 12)} t={m.t} r={150} /></g>
          ))}
          {acts.filter((a) => a.do === "peak").map((a, i) => (
            <MapPeak key={`pk${i}`} ll={a.ll} k={kOf(m, a.at, 24)} t={m.t} label={a.fig ? P.fig?.[a.fig] : undefined} />
          ))}
          {acts.filter((a) => a.do === "tape").map((a, i) => <Tape key={`tp${i}`} from={a.from} to={a.to} k={kOf(m, a.at, 36)} t={m.t} />)}
          {acts.filter((a) => a.do === "ties").map((a, i) => (
            <Ties key={`ti${i}`} from={a.from} to={a.to} k0={atOf(m, a.at)} t={m.t} dur={a.dur ?? 24} />
          ))}
          {acts.filter((a) => a.do === "boat").map((a, i) => (
            <Boat key={`b${i}`} route={ROUTES[a.route] ?? []} t={m.t} buoy={a.route === "algeria" && a.stop !== undefined}
              k={(a.from ?? 0) + ((a.stop ?? 1) - (a.from ?? 0)) * m.lerp([atOf(m, a.at), atOf(m, a.at) + (a.dur ?? 60)], [0, 1])}
              label={a.fig ? P.fig?.[a.fig] : undefined} s={fine ? 1.2 : 0.8} />
          ))}
        </WorldMap>
      </View>
      {tokens ? <Tokens m={m} at={atOf(m, tokens.at)} dur={tokens.dur ?? 30} /> : null}
      {over ? over(m) : null}
      <SourceLine p={p} />
    </Stage>
  );
};

export const tone = (c: string, a: number): string => shade(c, a);


/** Points on a coast where a wave breaks (the shore a line names), [lon, lat]. */
const SURF: Record<string, LL> = { Nigeria: [5.6, 4.6], Australia: [151.3, -33.9], Algeria: [3.1, 36.8] };

export const MapActs: React.FC<{ m: M; acts: Any[]; fig?: Record<string, string>; gold: string; field?: string[] }> = ({ m, acts, fig = {}, gold, field: field0 = [] }) => {
  const at = useAt();
  const { path } = useMap();
  const out: React.ReactNode[] = [];
  acts.forEach((a, i) => {
    const k0 = atOf(m, a.at);
    if (m.t < k0 && a.at) return;
    if (a.do === "swell") {
      // wave crests drifting across the open sea all over the frame
      const r = rng(`swell${i}`);
      const crest = Array.from({ length: 70 }, () => [r() * 1920, r() * 900, r()] as const);
      const k = kOf(m, a.at, 20);
      out.push(
        <g key={`sw${i}`} opacity={0.75 * k} data-probe="skip">
          {crest.map(([x, y, ph], j) => {
            const dx = ((m.t * 1.4 + ph * 300) % 300) - 150;
            return <path key={j} d={`M${x + dx - 26},${y} Q${x + dx},${y - 14} ${x + dx + 26},${y}`} fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(m.t / 12 + ph * 6)} />;
          })}
        </g>,
      );
    } else if (a.do === "surf") {
      const ll = SURF[a.name] ?? centre(a.name);
      const xy = ll ? at(ll) : null;
      if (xy) {
        const period = 40;
        const c = ((m.t - k0) % period) / period;
        out.push(<Breaker key={`sf${i}`} x={xy[0] - 60} y={xy[1] + 40} s={70} t={m.t} crash={c} />);
      }
    } else if (a.do === "rise") {
      const c = country(a.name, "50m");
      const d = c ? path(c as Any) ?? "" : "";
      const k = kOf(m, a.at, 16);
      const lift = 28 * ease(k);
      const f = c ? faceSpot(path as never, c as Any, { max: 150 }) : null;
      out.push(
        <g key={`ri${i}`}>
          <path d={d} fill={INK} opacity={0.3 * k} />
          <g transform={`translate(0 ${-lift})`}>
            <path d={d} fill={gold} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            {f ? <ShapeFace x={f.x} y={f.y} s={f.s} mood="worried" seed={`rise${a.name}`} /> : null}
          </g>
        </g>,
      );
    } else if (a.do === "wrap") {
      // a measuring tape running round the country's border and closing
      const c = country(a.name, "110m");
      const d = c ? path(c as Any) ?? "" : "";
      const k = kOf(m, a.at, 40);
      out.push(
        <g key={`wr${i}`} data-probe="skip">
          <path d={d} fill="none" stroke={INK} strokeWidth={20} pathLength={1} strokeDasharray={`${ease(k)} 2`} strokeLinejoin="round" />
          <path d={d} fill="none" stroke="#ffd84a" strokeWidth={13} pathLength={1} strokeDasharray={`${ease(k)} 2`} strokeLinejoin="round" />
          <path d={d} fill="none" stroke={INK} strokeWidth={3} pathLength={120} strokeDasharray={`0.3 1.7`} opacity={k} />
        </g>,
      );
    } else if (a.do === "lift") {
      // Egypt's outline as the round's measuring stick, carried to `to`, or lifted and set back home on `down`
      const up = kOf(m, a.at, 26);
      const home = centre(a.name) ?? [30, 27];
      const k = a.down ? up * (1 - kOf(m, a.down, 14)) : up;
      const to: LL = a.down ? [home[0], home[1] + 5] : a.to;
      out.push(<g key={`lf${i}`} opacity={0.55}><Lift name={a.name} to={to} k={k} fill="#2e9e5b" /></g>);
    } else if (a.do === "sand") {
      const c = country(a.name, "110m");
      if (c) {
        const [[x0, y0], [x1, y1]] = path.bounds(c as Any);
        const r = rng(`sand${a.name}`);
        const k = kOf(m, a.at, 20);
        out.push(
          <g key={`sa${i}`} opacity={0.85 * k} data-probe="skip">
            {Array.from({ length: 90 }, (_, j) => {
              const sx = x0 + r() * (x1 - x0), sy = y0 + r() * (y1 - y0), sp = 2 + r() * 4;
              const x = x0 + (((sx - x0) + (m.t - k0) * sp) % Math.max(1, x1 - x0));
              return <line key={j} x1={x} y1={sy - 30 * Math.sin(j)} x2={x + 26} y2={sy - 30 * Math.sin(j) - 4} stroke="#d9b36a" strokeWidth={5} strokeLinecap="round" />;
            })}
          </g>,
        );
      }
    } else if (a.do === "gap") {
      const xy = at(a.ll);
      if (xy) {
        const k = kOf(m, a.at, 14);
        out.push(
          <g key={`gp${i}`}>
            <line x1={xy[0] - 70 * k} y1={xy[1]} x2={xy[0]} y2={xy[1]} stroke={INK} strokeWidth={14} />
            <line x1={xy[0] - 70 * k} y1={xy[1]} x2={xy[0]} y2={xy[1]} stroke="#ffd84a" strokeWidth={8} />
            <Plaque x={xy[0] - 35} y={xy[1] - 110} text={fig[a.fig] ?? ""} k={k} color="#ffe9a8" size={46} />
          </g>,
        );
      }
    } else if (a.do === "walker") {
      const xy = at(a.ll);
      if (xy) {
        const u = clamp01((m.t - k0) / 60);
        out.push(<Char key={`wk${i}`} x={xy[0] - 90 + 60 * u} y={xy[1] + 30} s={60} outfit="tee" face="worried" armL={[20 + 20 * Math.sin(m.t / 3), 8]} armR={[20 - 20 * Math.sin(m.t / 3), 8]} />);
      }
    } else if (a.do === "reach") {
      const c = centre(a.name);
      const xy = c ? at(c) : null;
      if (xy) {
        const k = kOf(m, a.at, 18);
        const ang = -0.4;
        const x = xy[0] + Math.cos(ang) * 260 * ease(k), y = xy[1] + Math.sin(ang) * 260 * ease(k);
        out.push(
          <g key={`re${i}`}>
            <line x1={xy[0]} y1={xy[1]} x2={x} y2={y} stroke={INK} strokeWidth={11} strokeLinecap="round" />
            <line x1={xy[0]} y1={xy[1]} x2={x} y2={y} stroke={gold} strokeWidth={6} strokeLinecap="round" />
            <Hand x={x} y={y + Math.sin(m.t / 4) * 4} a={ang} color={gold} s={1.3} />
          </g>,
        );
      }
    } else if (a.do === "isle") {
      // Hans Island, split between Canada and Denmark (Greenland): a rock, the line across it, a flag on each half
      const xy = at(a.ll);
      if (xy) {
        const k = kOf(m, a.at, 14);
        out.push(
          <g key={`is${i}`} transform={`translate(${xy[0]} ${xy[1]}) scale(${ease(k)})`}>
            <ellipse cx={0} cy={0} rx={170} ry={95} fill="#9c8f7c" stroke={INK} strokeWidth={6} />
            <ellipse cx={-20} cy={-20} rx={110} ry={50} fill="#b9ac96" />
            <line x1={-20} y1={-100} x2={30} y2={100} stroke="#e8453c" strokeWidth={9} strokeDasharray="20 12" />
            <line x1={-80} y1={-10} x2={-80} y2={-110} stroke={INK} strokeWidth={6} />
            <FlagArt name="Canada" x={-78} y={-110} w={78} h={52} wave />
            <line x1={80} y1={10} x2={80} y2={-90} stroke={INK} strokeWidth={6} />
            <FlagArt name="Denmark" x={82} y={-90} w={78} h={52} wave />
          </g>,
        );
      }
    } else if (a.do === "flagpin") {
      const xy = at(a.ll);
      if (xy) {
        const k = kOf(m, a.at, 12);
        out.push(
          <g key={`fp${i}`} transform={`translate(${xy[0]} ${xy[1] - 120 * (1 - ease(k))})`} opacity={clamp01(k * 3)}>
            <line x1={0} y1={0} x2={0} y2={-90} stroke={INK} strokeWidth={6} />
            <FlagArt name={a.name} x={2} y={-90} w={84} h={56} wave />
          </g>,
        );
      }
    } else if (a.do === "back") {
      // every country in play rising back up onto the map, west to east, gold again with a calm face
      const field = a.field ? names(a.field) : field0;
      out.push(
        <g key={`bk${i}`}>
          {field.map((n) => {
            const c = country(n, "110m");
            if (!c) return null;
            const lon = (mainCentroid(c as Any) as LL)[0];
            const k = clamp01((m.t - k0 - (lon + 180) / 360 * 40) / 12);
            if (k <= 0) return null;
            const d = path(c as Any) ?? "";
            const f = faceSpot(path as never, c as Any, { max: 100 });
            return (
              <g key={n} opacity={k}>
                <path d={d} fill={gold} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" transform={`translate(0 ${18 * (1 - ease(k))})`} />
                {f && k >= 1 ? <ShapeFace x={f.x} y={f.y} s={f.s} mood="happy" seed={`bk${n}`} /> : null}
              </g>
            );
          })}
        </g>,
      );
    }
  });
  return <g>{out}</g>;
};



const Ledger: React.FC<{ m: M; at: number }> = ({ m, at }) => {
  const k = m.pop(at);
  if (k <= 0) return null;
  const open = clamp01((m.t - at - 6) / 14);
  const x = 1480, y = 560;
  const flip = ((m.t - at) / 9) % 1;
  return (
    <g transform={`translate(${x} ${y + (1 - k) * -300}) rotate(${-4 + Math.sin(m.t / 30) * 1.5})`}>
      <rect x={-196} y={-120} width={400} height={250} rx={12} fill={INK} opacity={0.3} />
      <rect x={-200} y={-128} width={400} height={250} rx={12} fill="#7a2e2e" stroke={INK} strokeWidth={6} />
      <g transform={`scale(${open} 1)`}>
        <rect x={-190} y={-118} width={185} height={230} fill="#fbf4e2" stroke={INK} strokeWidth={4} />
        {TOKEN_COLORS.map((c, i) => (
          <g key={i}>
            <rect x={-176} y={-100 + i * 42} width={26} height={26} rx={6} fill={c} stroke={INK} strokeWidth={3} />
            <line x1={-140} y1={-87 + i * 42} x2={-24} y2={-87 + i * 42} stroke={INK} strokeWidth={5} opacity={0.55} />
          </g>
        ))}
      </g>
      <g transform={`scale(${open} 1)`}>
        <rect x={5} y={-118} width={185} height={230} fill="#fbf4e2" stroke={INK} strokeWidth={4} />
        {Array.from({ length: 6 }, (_, i) => <line key={i} x1={20} y1={-90 + i * 36} x2={170} y2={-90 + i * 36} stroke={INK} strokeWidth={4} opacity={0.4} />)}
      </g>
      {open >= 1 ? (
        <path d={`M5,-118 Q${5 + 170 * (1 - flip)},${-150 + 40 * flip} ${5 + 185 * (1 - 2 * flip)},-118 L${5 + 185 * (1 - 2 * flip)},112 Q${5 + 170 * (1 - flip)},${90} 5,112 Z`}
          fill="#fff8e8" stroke={INK} strokeWidth={3} opacity={0.9} />
      ) : null}
    </g>
  );
};

const NZ: React.FC<{ m: M; crack: number; k: number }> = ({ m, crack, k }) => {
  const { path } = useMap();
  const c = country("New Zealand", "50m");
  if (!c) return null;
  const d = path(c as Any) ?? "";
  const f = faceSpot(path as never, c as Any, { max: 120 });
  const u = clamp01((m.t - crack) / 24);
  const mood = m.t >= crack ? "cry" : m.t >= crack - 30 ? "worried" : "neutral";
  return (
    <g opacity={k * (1 - clamp01((u - 0.6) / 0.4))} transform={`translate(0 ${ease(u) * 260}) rotate(${u * 10} 230 200)`}>
      <path d={d} fill="#f2b544" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {f ? <ShapeFace x={f.x} y={f.y} s={f.s} mood={mood} seed="nz" /> : null}
    </g>
  );
};

const Inset: React.FC<{ m: M; at: number; crack: number }> = ({ m, at, crack }) => {
  const k = m.pop(at);
  if (k <= 0) return null;
  const x = 1360, y = 300, w = 470, h = 420;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`} opacity={clamp01(k * 2)}>
      <rect x={10} y={12} width={w} height={h} rx={18} fill={INK} opacity={0.35} />
      <svg x={0} y={0} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <rect width={w} height={h} fill="#5f9fae" />
        <WorldMap w={w} h={h} kind="flat" fit={["New Zealand"]} pad={60} look="vintage" sea="#5f9fae" only={["New Zealand", "Australia"]} detail="50m">
          <NZ m={m} crack={crack} k={1} />
        </WorldMap>
      </svg>
      <rect x={0} y={0} width={w} height={h} rx={18} fill="none" stroke={INK} strokeWidth={8} />
      <rect x={0} y={0} width={w} height={h} rx={18} fill="none" stroke="#fbf4e2" strokeWidth={3} />
    </g>
  );
};

export const Extras: React.FC<{ m: M; p: SceneProps; acts: Any[] }> = ({ m, acts }) => (
  <g>
    {acts.filter((a) => a.do === "ledger").map((a, i) => <Ledger key={`lg${i}`} m={m} at={atOf(m, a.at)} />)}
    {acts.filter((a) => a.do === "inset").map((a, i) => {
      const cr = acts.find((c) => c.do === "crack" && names(c.names).includes(a.name));
      return <Inset key={`in${i}`} m={m} at={atOf(m, a.at)} crack={cr ? atOf(m, cr.at) : 1e9} />;
    })}
  </g>
);

export default LOOKS;
