// "If Your Country Is Too Low, It's Deleted": the small pieces every scene of this video shares. The game is one rising
// floor: side-on water with a red floor line riding it, height posts, measuring sticks for the near misses, flags on
// poles. Every height, floor and count comes from Python (the maths `cut` over the Factbook's mean-elevation table)
// through a beat's params; the shown strings come from `params.fig` or the table's own `text`. Nothing here types,
// counts or decides a figure.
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

/** The floor: a red and white line riding the water, buoys bobbing on it, the floor's figure on a plate (from params). */
export const FloorLine: React.FC<{ y: number; t: number; k?: number; text?: string; tagX?: number; x0?: number; x1?: number; hit?: number }> = ({
  y, t, k = 1, text, tagX = 330, x0 = -100, x1 = 2020, hit,
}) => {
  if (k <= 0) return null;
  const xe = x0 + (x1 - x0) * ease(k);
  return (
    <g>
      <line x1={x0} y1={y} x2={xe} y2={y} stroke={INK} strokeWidth={13} />
      <line x1={x0} y1={y} x2={xe} y2={y} stroke="#e8453c" strokeWidth={8} />
      <line x1={x0} y1={y} x2={xe} y2={y} stroke="#ffffff" strokeWidth={8} strokeDasharray="34 34" strokeDashoffset={-t * 0.8} />
      {[0.18, 0.5, 0.82].map((u, i) => {
        const x = x0 + (x1 - x0) * u;
        return x < xe ? <circle key={i} cx={x} cy={y + Math.sin(t / 8 + i * 2) * 4} r={17} fill="#e8453c" stroke={INK} strokeWidth={5} /> : null;
      })}
      {text ? <Tag x={tagX - 110} y={y - 96} w={220} h={70} text={text} size={40} bg="#e8453c" fg="#ffffff" k={clamp01(k * 2)} hit={hit} /> : null}
    </g>
  );
};

/** A measuring stick between two heights (a near miss), never thinner than a hand so it reads; its figure on a plate. */
export const GapStick: React.FC<{ x: number; y1: number; y2: number; k: number; text: string; side?: 1 | -1; hit?: number }> = ({ x, y1, y2, k, text, side = 1, hit }) => {
  if (k <= 0) return null;
  const top = Math.min(y1, y2), bot = Math.max(Math.max(y1, y2), top + 30);
  const drop = (1 - ease(k)) * -260;
  return (
    <g transform={`translate(0 ${drop})`} opacity={clamp01(k * 3)}>
      <rect x={x - 13} y={top} width={26} height={bot - top} fill="#ffd84a" stroke={INK} strokeWidth={5} />
      {Array.from({ length: Math.max(2, Math.floor((bot - top) / 10)) }, (_, i) => <line key={i} x1={x - 13} y1={top + i * 10} x2={x - 2} y2={top + i * 10} stroke={INK} strokeWidth={3} />)}
      <line x1={x - 34} y1={top} x2={x + 34} y2={top} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <line x1={x - 34} y1={bot} x2={x + 34} y2={bot} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <Tag x={side > 0 ? x + 44 : x - 44 - 210} y={(top + bot) / 2 - 38} w={210} h={76} text={text} size={44} bg="#ffd84a" k={clamp01(k * 1.5)} hit={hit} />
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
      <defs><linearGradient id="skyL1224" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={low} /></linearGradient></defs>
      <rect x={-400} y={-400} width={w + 800} height={h + 800} fill="url(#skyL1224)" />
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

/** This video's own pieces, by name. */
const PIECES = { Water, FloorLine, GapStick, HeightPost, FlagPole, Bubbles, Cloud, Sky };
export default PIECES;
