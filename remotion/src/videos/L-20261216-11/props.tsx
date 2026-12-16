// Shared pieces of L-20261216-11 (the world sized by its airports): small planes seen from the side and from above,
// a jet, airstrips of every surface seen side on, a windsock, a hangar, dust puffs, clouds and a flight path that
// carries a plane down onto a strip on the beat's words (approach → touch down → roll → stop).
import React from "react";
import { INK, shade } from "../../flat/kit";

export type LL = [number, number];
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };

/** A small high-wing propeller plane side on, nose to +x, about 260 px long at s = 1; `prop` spins the propeller,
 * `pitch` tips the nose (degrees, + up), `gear` 0..1 drops the wheels, `body`/`stripe` its colours. */
export const Plane: React.FC<{ x: number; y: number; s?: number; pitch?: number; prop?: number; body?: string; stripe?: string; flip?: boolean; bump?: number }> = ({
  x, y, s = 1, pitch = 0, prop = 0, body = "#f4f1ea", stripe = "#d8323c", flip = false, bump = 0,
}) => {
  const blade = Math.abs(Math.cos(prop)) * 46 + 6;
  return (
    <g transform={`translate(${x} ${y + bump}) scale(${flip ? -s : s} ${s}) rotate(${-pitch})`}>
      <ellipse cx={0} cy={58} rx={110} ry={10} fill={INK} opacity={0.12} />
      {/* tail */}
      <path d="M -120 -8 L -150 -62 L -118 -62 L -88 -10 Z" fill={body} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -150 -62 L -118 -62 L -112 -50 L -146 -50 Z" fill={stripe} />
      {/* fuselage */}
      <path d="M -130 -4 Q -40 -30 70 -26 Q 112 -24 118 2 Q 112 22 70 22 Q -40 20 -130 6 Z" fill={body} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -126 1 Q -40 6 112 8" stroke={stripe} strokeWidth={8} fill="none" />
      {/* windows */}
      <path d="M 40 -22 Q 70 -22 84 -4 L 40 -4 Z" fill="#9fd3ea" stroke={INK} strokeWidth={4} />
      <rect x={-6} y={-18} width={30} height={14} rx={4} fill="#9fd3ea" stroke={INK} strokeWidth={3} />
      {/* high wing and strut */}
      <rect x={-30} y={-40} width={120} height={14} rx={6} fill={shade(body, -0.08)} stroke={INK} strokeWidth={5} />
      <line x1={20} y1={-28} x2={2} y2={16} stroke={INK} strokeWidth={4} />
      {/* wheels */}
      <line x1={30} y1={18} x2={34} y2={44} stroke={INK} strokeWidth={5} />
      <line x1={-40} y1={18} x2={-44} y2={44} stroke={INK} strokeWidth={5} />
      <circle cx={34} cy={46} r={11} fill="#2b2b2b" stroke={INK} strokeWidth={3} />
      <circle cx={-44} cy={46} r={11} fill="#2b2b2b" stroke={INK} strokeWidth={3} />
      {/* spinner and propeller */}
      <circle cx={120} cy={-2} r={8} fill={stripe} stroke={INK} strokeWidth={3} />
      <ellipse cx={124} cy={-2} rx={4} ry={blade} fill="#3a3a3a" opacity={0.8} />
      <ellipse cx={124} cy={-2} rx={3} ry={52} fill="#aaa" opacity={0.18} />
    </g>
  );
};

/** A twin-engine jet side on (an airliner at a terminal), nose to +x, about 520 px long at s = 1. */
export const Jet: React.FC<{ x: number; y: number; s?: number; pitch?: number; body?: string; tail?: string; flip?: boolean }> = ({
  x, y, s = 1, pitch = 0, body = "#f7f7f4", tail = "#2a6fdb", flip = false,
}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${-pitch})`}>
    <path d="M -250 -10 L -290 -110 L -240 -110 L -180 -16 Z" fill={tail} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -260 0 Q -100 -40 180 -38 Q 250 -36 262 0 Q 250 30 180 34 Q -100 36 -260 12 Z" fill={body} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-150 + i * 26} cy={-12} r={6} fill="#8fcbe6" stroke={INK} strokeWidth={2} />)}
    <path d="M 200 -30 Q 236 -30 250 -10 L 204 -10 Z" fill="#8fcbe6" stroke={INK} strokeWidth={4} />
    <path d="M -40 6 L -130 70 L -86 74 L 40 10 Z" fill={shade(body, -0.1)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-60} y={20} width={70} height={30} rx={14} fill="#c9ced6" stroke={INK} strokeWidth={5} />
    <line x1={120} y1={30} x2={120} y2={56} stroke={INK} strokeWidth={6} />
    <circle cx={120} cy={60} r={10} fill="#2b2b2b" />
    <line x1={-80} y1={30} x2={-80} y2={56} stroke={INK} strokeWidth={6} />
    <circle cx={-80} cy={60} r={10} fill="#2b2b2b" />
  </g>
);

/** A small plane from above (on a map), nose along `angle` (degrees, 0 = +x), `s` 1 ≈ 60 px wide. */
export const PlaneTop: React.FC<{ x: number; y: number; angle?: number; s?: number; color?: string }> = ({ x, y, angle = 0, s = 1, color = "#ffffff" }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
    <ellipse cx={-4} cy={10} rx={30} ry={8} fill={INK} opacity={0.2} />
    <path d="M 30 0 Q 26 -6 14 -5 L -26 -4 Q -30 0 -26 4 L 14 5 Q 26 6 30 0 Z" fill={color} stroke={INK} strokeWidth={3} />
    <path d="M 8 -4 L -2 -32 L -12 -32 L -8 -4 Z M 8 4 L -2 32 L -12 32 L -8 4 Z" fill={color} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M -20 -3 L -28 -14 L -32 -14 L -28 -3 Z M -20 3 L -28 14 L -32 14 L -28 3 Z" fill={color} stroke={INK} strokeWidth={2.5} />
    <circle cx={32} cy={0} r={3} fill="#d8323c" />
  </g>
);

/** Where a landing plane is: from off-frame high at `a` (approach) down to the strip at `l` (touch down), rolling on
 * to `stopX` by `st` (stop). Returns x, y, pitch and a bump for the touchdown bounce. */
export function landing(t: number, a: number, l: number, st: number, from: [number, number], touch: [number, number], stopX: number) {
  if (t < a) return { x: from[0] - 400, y: from[1] - 200, pitch: -6, bump: 0, on: false, seen: false };
  if (t < l) {
    const k = ease((t - a) / Math.max(1, l - a));
    return { x: from[0] + (touch[0] - from[0]) * k, y: from[1] + (touch[1] - from[1]) * (k * k * 0.4 + k * 0.6), pitch: -6 + 10 * k, bump: 0, on: false, seen: true };
  }
  const k = clamp01((t - l) / Math.max(1, st - l));
  const roll = 1 - (1 - k) * (1 - k);
  const bounce = t - l < 10 ? -Math.abs(Math.sin((t - l) / 10 * Math.PI)) * 14 : 0;
  return { x: touch[0] + (stopX - touch[0]) * roll, y: touch[1], pitch: 4 * (1 - k), bump: bounce, on: true, seen: true };
}

/** A strip seen side on from a little above: a band of `kind` (paved, grass, dirt, sand, gravel, closed) from x0 to x1
 * at y, `d` deep. */
export const StripSide: React.FC<{ x0: number; x1: number; y: number; d?: number; kind?: string }> = ({ x0, x1, y, d = 46, kind = "grass" }) => {
  const col: Record<string, string> = { paved: "#5d6168", grass: "#7fbf55", dirt: "#b5653a", sand: "#e8cf8d", gravel: "#a9a59c", closed: "#6f7175" };
  const c = col[kind] ?? col.grass!;
  return (
    <g>
      <path d={`M ${x0} ${y} L ${x1} ${y} L ${x1 + 30} ${y + d} L ${x0 - 30} ${y + d} Z`} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {kind === "paved" ? Array.from({ length: Math.floor((x1 - x0) / 120) }, (_, i) => <rect key={i} x={x0 + 40 + i * 120} y={y + d / 2 - 4} width={60} height={8} fill="#f4f1ea" />) : null}
      {kind === "grass" ? Array.from({ length: Math.floor((x1 - x0) / 70) }, (_, i) => <path key={i} d={`M ${x0 + 20 + i * 70} ${y + d - 6} l 6 -14 l 6 14`} fill="none" stroke="#5a9a3a" strokeWidth={3} />) : null}
      {kind === "gravel" || kind === "dirt" ? Array.from({ length: Math.floor((x1 - x0) / 40) }, (_, i) => <circle key={i} cx={x0 + 14 + i * 40} cy={y + 10 + ((i * 17) % (d - 16))} r={3} fill={shade(c, -0.25)} />) : null}
    </g>
  );
};

/** A windsock on a pole, swinging with `t`; `gust` 0..1 lifts it straight out. */
export const Windsock: React.FC<{ x: number; y: number; t: number; gust?: number; s?: number }> = ({ x, y, t, gust = 0, s = 1 }) => {
  const droop = 30 * (1 - gust) + Math.sin(t / 9) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <line x1={0} y1={0} x2={0} y2={-180} stroke={INK} strokeWidth={6} />
      <g transform={`translate(0 -176) rotate(${droop})`}>
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M ${i * 26} ${-14 + i * 2} L ${(i + 1) * 26} ${-12 + i * 2.5} L ${(i + 1) * 26} ${12 - i * 2.5} L ${i * 26} ${14 - i * 2} Z`} fill={i % 2 ? "#ffffff" : "#f0702c"} stroke={INK} strokeWidth={3} />
        ))}
      </g>
    </g>
  );
};

/** A small hangar side on with sliding doors (`open` 0..1) and a plane's nose inside. */
export const Hangar: React.FC<{ x: number; y: number; w?: number; h?: number; open?: number; color?: string; curved?: boolean }> = ({ x, y, w = 300, h = 200, open = 0, color = "#9aa6b2", curved = false }) => (
  <g transform={`translate(${x} ${y})`}>
    {curved
      ? <path d={`M 0 0 L 0 ${-h * 0.4} Q ${w / 2} ${-h * 1.35} ${w} ${-h * 0.4} L ${w} 0 Z`} fill={color} stroke={INK} strokeWidth={6} />
      : <path d={`M 0 0 L 0 ${-h * 0.75} L ${w / 2} ${-h} L ${w} ${-h * 0.75} L ${w} 0 Z`} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
    {curved ? Array.from({ length: 6 }, (_, i) => <line key={i} x1={w * (i + 1) / 7} y1={0} x2={w * (i + 1) / 7} y2={-h * 0.62} stroke={shade(color, -0.2)} strokeWidth={3} />) : null}
    <rect x={w * 0.15} y={-h * 0.6} width={w * 0.7} height={h * 0.6} fill="#2b2f36" stroke={INK} strokeWidth={4} />
    <rect x={w * 0.15 - w * 0.35 * open} y={-h * 0.6} width={w * 0.35} height={h * 0.6} fill={shade(color, -0.12)} stroke={INK} strokeWidth={4} />
    <rect x={w * 0.5 + w * 0.35 * open} y={-h * 0.6} width={w * 0.35} height={h * 0.6} fill={shade(color, -0.12)} stroke={INK} strokeWidth={4} />
  </g>
);

/** A dust puff rolling out behind a plane from frame `at` (`col` the ground's colour). */
export const Dust: React.FC<{ x: number; y: number; t: number; at: number; col?: string; n?: number }> = ({ x, y, t, at, col = "#c89a6a", n = 7 }) => {
  if (t < at) return null;
  const k = (t - at) / 40;
  if (k > 1.4) return null;
  return (
    <g opacity={Math.max(0, 1 - k / 1.4)}>
      {Array.from({ length: n }, (_, i) => <circle key={i} cx={x - i * 34 * (0.4 + k)} cy={y - 10 - i * 6 * k} r={18 + i * 6 * (0.5 + k)} fill={col} stroke={INK} strokeWidth={2} opacity={0.75} />)}
    </g>
  );
};

/** A soft cartoon cloud drifting with `t`. */
export const Cloud: React.FC<{ x: number; y: number; s?: number; t: number; speed?: number; color?: string }> = ({ x, y, s = 1, t, speed = 0.4, color = "#ffffff" }) => (
  <g transform={`translate(${x + t * speed} ${y}) scale(${s})`} opacity={0.95}>
    <ellipse cx={0} cy={0} rx={90} ry={40} fill={color} />
    <ellipse cx={-60} cy={10} rx={60} ry={30} fill={color} />
    <ellipse cx={60} cy={8} rx={70} ry={32} fill={color} />
    <ellipse cx={10} cy={-28} rx={56} ry={36} fill={color} />
  </g>
);

/** A cow side on, grazing; `look` 0..1 raises its head. */
export const Cow: React.FC<{ x: number; y: number; s?: number; look?: number; flip?: boolean; color?: string }> = ({ x, y, s = 1, look = 0, flip = false, color = "#f4f1ea" }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {[-34, -14, 18, 36].map((lx) => <rect key={lx} x={lx} y={-22} width={10} height={28} fill={color} stroke={INK} strokeWidth={3} />)}
    <ellipse cx={0} cy={-40} rx={52} ry={28} fill={color} stroke={INK} strokeWidth={4} />
    <ellipse cx={-14} cy={-46} rx={14} ry={10} fill={INK} />
    <ellipse cx={20} cy={-34} rx={10} ry={8} fill={INK} />
    <g transform={`translate(48 ${-46 + 26 * (1 - look)}) rotate(${-30 * look})`}>
      <ellipse cx={14} cy={0} rx={20} ry={15} fill={color} stroke={INK} strokeWidth={4} />
      <circle cx={18} cy={-4} r={2.5} fill={INK} />
    </g>
  </g>
);

/** A tick mark chalked on a board (a stroke drawn on with `k`). */
export const Tick: React.FC<{ x: number; y: number; k: number; s?: number; color?: string }> = ({ x, y, k, s = 1, color = "#ffffff" }) => {
  if (k <= 0) return null;
  const L = 140 * s;
  return <line x1={x} y1={y - L / 2} x2={x} y2={y - L / 2 + L * clamp01(k)} stroke={color} strokeWidth={14 * s} strokeLinecap="round" />;
};

/** The frame each act of the beat lands on: `when("land")` is the frame of the word the "land" act names. */
export function acts(p: { beat: { params?: unknown } }, at: (word: string, fb: number) => number) {
  const list = (((p.beat.params ?? {}) as { acts?: { do: string; at: string | null }[] }).acts) ?? [];
  return (d: string, fb = 100000): number => {
    const a = list.find((x) => x.do === d);
    return a && a.at ? at(a.at, fb) : fb;
  };
}

/** A palm tree swaying with `t`, `k` 0..1 grows it. */
export const Palm: React.FC<{ x: number; y: number; h?: number; t: number; k?: number; seed?: number }> = ({ x, y, h = 220, t, k = 1, seed = 0 }) => {
  if (k <= 0) return null;
  const hh = h * Math.min(1, k), sway = Math.sin(t / 18 + seed) * 4;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sway})`}>
      <path d={`M -8 0 Q ${hh * 0.15} ${-hh * 0.5} ${hh * 0.08} ${-hh}`} stroke="#8a5a2a" strokeWidth={16} fill="none" strokeLinecap="round" />
      {[-150, -110, -60, -20, 30].map((a, i) => (
        <path key={i} d={`M ${hh * 0.08} ${-hh} q ${Math.cos(a * Math.PI / 180) * hh * 0.25} ${Math.sin(a * Math.PI / 180) * hh * 0.25 - 10} ${Math.cos(a * Math.PI / 180) * hh * 0.45} ${Math.sin(a * Math.PI / 180) * hh * 0.45 + 40}`} stroke="#2f8a3a" strokeWidth={20} fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
};

/** A leafy tree (trunk and round crown), `k` grows it, swaying with `t`. */
export const Bush: React.FC<{ x: number; y: number; h?: number; t: number; k?: number; seed?: number; color?: string }> = ({ x, y, h = 160, t, k = 1, seed = 0, color = "#3f9a45" }) => {
  if (k <= 0) return null;
  const hh = h * Math.min(1, k), sway = Math.sin(t / 22 + seed) * 2.5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sway})`}>
      <rect x={-hh * 0.05} y={-hh * 0.5} width={hh * 0.1} height={hh * 0.5} fill="#7a5230" stroke={INK} strokeWidth={3} />
      <circle cx={-hh * 0.16} cy={-hh * 0.58} r={hh * 0.22} fill={shade(color, -0.12)} stroke={INK} strokeWidth={3} />
      <circle cx={hh * 0.16} cy={-hh * 0.6} r={hh * 0.22} fill={shade(color, -0.12)} stroke={INK} strokeWidth={3} />
      <circle cx={0} cy={-hh * 0.78} r={hh * 0.26} fill={color} stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** A pine tree in snow. */
export const Pine: React.FC<{ x: number; y: number; h?: number; t: number; seed?: number }> = ({ x, y, h = 160, t, seed = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(t / 25 + seed) * 1.5})`}>
    <rect x={-6} y={-h * 0.2} width={12} height={h * 0.2} fill="#6b4a2a" />
    <path d={`M 0 ${-h} L ${h * 0.28} ${-h * 0.2} L ${-h * 0.28} ${-h * 0.2} Z`} fill="#2f6a4a" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d={`M 0 ${-h} L ${h * 0.12} ${-h * 0.66} L ${-h * 0.12} ${-h * 0.66} Z`} fill="#ffffff" />
  </g>
);

const props = { acts, Palm, Bush, Pine, Plane, Jet, PlaneTop, landing, StripSide, Windsock, Hangar, Dust, Cloud, Cow, Tick };
export default props;
