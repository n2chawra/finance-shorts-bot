// "The World If Every Country Was Sized By Its Land Borders": the small pieces its places share. The story's one thing
// is a border as a red rope: it hangs between striped posts, unrolls off a reel, runs along a road, a wall or a river.
// Every length comes from Python (the table "bord" and the maths `cut`) through a beat's params (`params.fig`, the
// table's own text); nothing here types, counts or decides a figure.
import React from "react";
import { INK, Tag, motion, shade } from "../../flat/kit";
import { FlagArt, hasFlag } from "../../flat/flags";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Any = any;
export type M = ReturnType<typeof motion>;

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };

/** Names as a plate shows them. */
const SHORT: Record<string, string> = {
  "United States of America": "USA", "United Kingdom": "UK", "Bosnia and Herz.": "Bosnia", "Côte d'Ivoire": "Ivory Coast",
  "Marshall Is.": "Marshall Is.", "Dem. Rep. Congo": "DR Congo", "Netherlands": "Netherlands",
};
export const short = (n: string) => SHORT[n] ?? n;

/** The frame an act starts (`at: null` = from the beat's first frame; a missing word = never). */
export const frameOf = (m: M, a: Any): number => (a?.at == null ? -1000 : m.at(String(a.at), 1e9));
export const actsOf = (acts: Any[], name: string): Any[] => acts.filter((a) => a.do === name);
/** The frame the first act called `name` starts (never, when the beat has none). */
export const fOf = (m: M, acts: Any[], name: string): number => { const a = acts.find((x) => x.do === name); return a ? frameOf(m, a) : 1e9; };
/** 0 → 1 over `dur` frames from the act called `name`. */
export const kAct = (m: M, acts: Any[], name: string, dur = 14): number => clamp01((m.t - fOf(m, acts, name)) / dur);
export const on = (m: M, acts: Any[], name: string): boolean => m.t >= fOf(m, acts, name);

/** A level that moves through every act called `name` in turn, each easing it to its `to` over `dur` frames. */
export function level(m: M, acts: Any[], start: number, name = "rise", dur = 40): number {
  let v = start;
  for (const a of actsOf(acts, name)) {
    if (typeof a.to !== "number") continue;
    v += (a.to - v) * ease((m.t - frameOf(m, a)) / (a.dur ?? dur));
  }
  return v;
}

/** Water seen side on: a rolling surface at `y` with a foam line, see-through so what it took shows as a ghost. */
export const Water: React.FC<{ y: number; t: number; x0?: number; w?: number; bottom?: number; deep?: string; amp?: number; o?: number }> = ({
  y, t, x0 = -200, w = 2400, bottom = 1200, deep = "#2f7fa8", amp = 7, o = 0.8,
}) => {
  const pts: string[] = [];
  for (let x = x0; x <= x0 + w; x += 40) pts.push(`${x},${(y + amp * Math.sin(x / 90 + t / 9) + amp * 0.5 * Math.sin(x / 37 - t / 6)).toFixed(1)}`);
  const top = `M${pts.join(" L")}`;
  return (
    <g data-probe="skip">
      <path d={`${top} L${x0 + w},${bottom} L${x0},${bottom} Z`} fill={deep} opacity={o} />
      <path d={`${top} L${x0 + w},${y + 46} L${x0},${y + 46} Z`} fill={shade(deep, 0.25)} opacity={0.45} />
      <path d={top} fill="none" stroke="#f4fbfb" strokeWidth={7} strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, i) => {
        const x = x0 + ((i * 271 + t * 1.3) % w), yy = y + 70 + (i % 4) * 58;
        return yy < bottom ? <path key={i} d={`M${x - 26},${yy} Q${x},${yy - 9} ${x + 26},${yy}`} fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={0.3} /> : null;
      })}
    </g>
  );
};

/** A wooden height post hammered into the ground at (x, y): it drops, thuds, and carries a country's figure on its plate. */
export const HeightPost: React.FC<{ x: number; y: number; h?: number; text: string; k: number; hit?: number; w?: number }> = ({ x, y, h = 170, text, k, hit, w = 250 }) => {
  if (k <= 0) return null;
  const e = ease(k);
  return (
    <g transform={`translate(0 ${(1 - e) * -200})`} opacity={clamp01(k * 3)}>
      <rect x={x - 9} y={y - h} width={18} height={h} fill="#8a5a2e" stroke={INK} strokeWidth={5} />
      <Tag x={x - w / 2} y={y - h - 78} w={w} h={78} text={text} size={44} bg="#fbf4e2" k={clamp01(k * 1.4)} hit={hit} />
    </g>
  );
};

/** A flag on a pole standing at (x, y): it runs up the pole as `k` goes 0 → 1 and slides back down with `down`. */
export const FlagPole: React.FC<{ x: number; y: number; h?: number; name: string; k: number; down?: number; w?: number }> = ({ x, y, h = 190, name, k, down = 0, w = 96 }) => {
  if (k <= 0) return null;
  const fh = (w * 2) / 3;
  const up = ease(k) * (1 - ease(down));
  const fy = y - fh - (h - fh) * up;
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y - h - 8} stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x} y2={y - h - 8} stroke="#d9d2c0" strokeWidth={5} strokeLinecap="round" />
      <circle cx={x} cy={y - h - 10} r={8} fill="#ffd84a" stroke={INK} strokeWidth={4} />
      {hasFlag(name) ? <g><FlagArt name={name} x={x + 4} y={fy} w={w} h={fh} wave /><rect x={x + 4} y={fy} width={w} height={fh} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} /></g>
        : <rect x={x + 4} y={fy} width={w} height={fh} fill="#f2b544" stroke={INK} strokeWidth={4} />}
    </g>
  );
};

/** Bubbles rising from where something went under. */
export const Bubbles: React.FC<{ x: number; y: number; t: number; from: number; top: number; n?: number }> = ({ x, y, t, from, top, n = 7 }) => {
  if (t < from) return null;
  return (
    <g data-probe="skip">
      {Array.from({ length: n }, (_, i) => {
        const age = ((t - from) * 2.2 + i * 31) % 150;
        const yy = y - age;
        return yy > top ? <circle key={i} cx={x + Math.sin(age / 12 + i) * 16 + (i - n / 2) * 9} cy={yy} r={5 + (i % 3) * 3} fill="none" stroke="#e9fbff" strokeWidth={3} opacity={0.8} /> : null;
      })}
    </g>
  );
};

/** A soft cloud bank drifting on the story clock. */
export const Cloud: React.FC<{ x: number; y: number; s?: number; t: number; o?: number; speed?: number }> = ({ x, y, s = 1, t, o = 0.9, speed = 0.3 }) => {
  const xx = x + t * speed;
  return (
    <g opacity={o} data-probe="skip">
      {[[0, 0, 70], [70, -22, 86], [150, 0, 64], [60, 22, 90]].map(([dx, dy, r], i) => <ellipse key={i} cx={xx + dx! * s} cy={y + dy! * s} rx={r! * s} ry={r! * s * 0.55} fill="#ffffff" />)}
    </g>
  );
};

/** Sky, far ranges and a sun for the side-on scenes; `high` (0 → 1) thins the air toward the roof of the world. */
export const Sky: React.FC<{ t: number; high?: number; w?: number; h?: number; sun?: number }> = ({ t, high = 0, w = 1920, h = 1080, sun = 0 }) => {
  const top = shade("#8fd0ec", -0.25 * high), low = shade("#dff3f7", -0.08 * high);
  return (
    <g data-probe="skip">
      <defs><linearGradient id="skyL1225" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={low} /></linearGradient></defs>
      <rect x={-400} y={-400} width={w + 800} height={h + 800} fill="url(#skyL1225)" />
      <circle cx={1480} cy={250} r={70 + 30 * sun} fill="#fff3b8" opacity={0.55 + 0.45 * sun} />
      <Cloud x={-200 + ((t * 0.25) % 400)} y={170} s={1.2} t={0} o={0.75} />
      <Cloud x={900} y={300} s={0.9} t={t} o={0.6} speed={0.18} />
    </g>
  );
};

/** The camera's zoom from the beat's shot sizes (`params.camera`): each key eased in over ~0.8 s from its word, plus a slow creep. */
const ZOOM: Record<string, number> = { wide: 0.94, medium: 1.02, close: 1.16, extreme: 1.26 };
export function zoomOf(m: M, camera: Any[] | undefined): number {
  const keys = camera ?? [];
  let z = ZOOM[String(keys[0]?.size)] ?? 1;
  for (const c of keys.slice(1)) z += ((ZOOM[String(c.size)] ?? 1) - z) * ease((m.t - (c.at ? m.at(String(c.at), 1e9) : (c.sec ?? 0) * 30)) / 24);
  return z + m.t * 0.00016;
}

export const RED = "#e8453c";

/** A border rope sagging between two points, its slack swinging; `k` pays it out from the first point. */
export const Rope: React.FC<{ a: [number, number]; b: [number, number]; k?: number; t: number; sag?: number; w?: number; color?: string }> = ({ a, b, k = 1, t, sag = 26, w = 12, color = RED }) => {
  if (k <= 0) return null;
  const e = clamp01(k), pts: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const u = (i / 24) * e;
    pts.push(`${(a[0] + (b[0] - a[0]) * u).toFixed(1)},${(a[1] + (b[1] - a[1]) * u + Math.sin(Math.PI * u) * (sag + Math.sin(t / 13) * sag * 0.25)).toFixed(1)}`);
  }
  const d = `M${pts.join(" L")}`;
  return (
    <g data-probe="skip" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + 8} /><path d={d} stroke={color} strokeWidth={w} /><path d={d} stroke="#ffd9c9" strokeWidth={w * 0.32} strokeDasharray="9 13" />
    </g>
  );
};

/** A striped border post hammered in at (x, y), with the country's flag on a small board. */
export const Post: React.FC<{ x: number; y: number; h?: number; k: number; name?: string; s?: number }> = ({ x, y, h = 190, k, name, s = 1 }) => {
  if (k <= 0) return null;
  const e = Math.min(1.12, k), n = 5;
  return (
    <g transform={`translate(${x} ${y + (1 - e) * -240}) scale(${s})`} opacity={clamp01(k * 3)}>
      <ellipse cx={0} cy={2} rx={40} ry={10} fill={INK} opacity={0.25} />
      {Array.from({ length: n }, (_, i) => <rect key={i} x={-15} y={-h + (i * h) / n} width={30} height={h / n + 1} fill={i % 2 ? "#fbf4e2" : RED} />)}
      <rect x={-15} y={-h} width={30} height={h} fill="none" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={-h - 6} r={18} fill="#ffd84a" stroke={INK} strokeWidth={5} />
      {name && hasFlag(name) ? <g><rect x={-62} y={-h + 18} width={124} height={86} rx={8} fill="#fbf4e2" stroke={INK} strokeWidth={6} /><FlagArt name={name} x={-52} y={-h + 27} w={104} h={69} wave={false} /></g> : null}
    </g>
  );
};

/** A surveyor's measuring wheel on its stick, rolling: (x, y) is where the wheel touches the ground. */
export const Wheel: React.FC<{ x: number; y: number; roll: number; hand: [number, number]; r?: number }> = ({ x, y, roll, hand, r = 34 }) => (
  <g>
    <line x1={x} y1={y - r} x2={hand[0]} y2={hand[1]} stroke={INK} strokeWidth={14} strokeLinecap="round" /><line x1={x} y1={y - r} x2={hand[0]} y2={hand[1]} stroke="#ffd84a" strokeWidth={7} strokeLinecap="round" />
    <circle cx={x} cy={y - r} r={r} fill="#fbf4e2" stroke={INK} strokeWidth={7} />
    {[0, 60, 120].map((a) => { const q = ((a + (roll / r) * 57.3) * Math.PI) / 180; return <line key={a} x1={x - Math.cos(q) * r} y1={y - r - Math.sin(q) * r} x2={x + Math.cos(q) * r} y2={y - r + Math.sin(q) * r} stroke={RED} strokeWidth={5} />; })}
    <circle cx={x} cy={y - r} r={7} fill={INK} />
  </g>
);

/** Legs' and arms' swing for someone walking: feed `armL`/`armR` and a bounce for y. */
export const stride = (t: number, on = true): { armL: [number, number]; bob: number } => (on ? { armL: [Math.sin(t / 4) * 34, Math.sin(t / 4) * 34 + 14], bob: Math.abs(Math.sin(t / 4)) * -9 } : { armL: [8, 12], bob: 0 });

/** A lorry side on, wheels turning. */
export const Truck: React.FC<{ x: number; y: number; t: number; color?: string; s?: number }> = ({ x, y, t, color = "#f2b544", s = 1 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 2) * 1.5}) scale(${s})`}>
    <rect x={-120} y={-104} width={150} height={84} rx={6} fill={color} stroke={INK} strokeWidth={6} /><path d="M34,-84 h44 l28,34 v30 h-72 Z" fill="#fbf4e2" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M48,-74 h26 l18,22 h-44 Z" fill="#8fd0ec" stroke={INK} strokeWidth={4} />
    {[-80, -34, 70].map((dx) => <g key={dx}><circle cx={dx} cy={-14} r={20} fill="#33303f" stroke={INK} strokeWidth={5} /><line x1={dx - Math.cos(t / 3) * 12} y1={-14 - Math.sin(t / 3) * 12} x2={dx + Math.cos(t / 3) * 12} y2={-14 + Math.sin(t / 3) * 12} stroke="#d9d2c0" strokeWidth={5} /></g>)}
  </g>
);

/** A pine, leaning by `fall` degrees. */
export const Pine: React.FC<{ x: number; y: number; h: number; t: number; fall?: number; color?: string }> = ({ x, y, h, t, fall = 0, color = "#3f7d55" }) => (
  <g transform={`rotate(${fall + Math.sin(t / 24 + x) * 1.2} ${x} ${y})`}>
    <rect x={x - h * 0.04} y={y - h * 0.2} width={h * 0.08} height={h * 0.2} fill="#7a5130" stroke={INK} strokeWidth={4} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${x - h * (0.26 - i * 0.06)},${y - h * (0.14 + i * 0.24)} L${x},${y - h * (0.52 + i * 0.24)} L${x + h * (0.26 - i * 0.06)},${y - h * (0.14 + i * 0.24)} Z`} fill={shade(color, i * 0.1 - 0.06)} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />)}
  </g>
);

/** This video's own pieces, by name. */
const PIECES = { Water, HeightPost, FlagPole, Bubbles, Cloud, Sky, Rope, Post, Wheel, Truck, Pine };
export default PIECES;
