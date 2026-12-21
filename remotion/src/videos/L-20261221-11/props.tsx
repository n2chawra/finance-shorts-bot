// Shared pieces of L-20261221-11 (the world sized by its highest mountain): a mountain seen side on with its snow cap,
// a climber who walks up a slope and plants a flag, a flag on a pole, drifting clouds, blowing snow, pines and palms,
// sea swells and a "when" helper that finds the frame of each act's spoken word. Nothing here holds a figure: heights
// come from the script's sourced table (params.data) and every number on a sign from params.fig.
import React from "react";
import { INK, shade, rng } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { FlagArt } from "../../flat/flags";

export type LL = [number, number];
export type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };

/** The frame each act of the beat lands on: `when("climb")` is the frame of the word the "climb" act names. */
export function acts(p: { beat: { params?: unknown } }, at: (word: string, fb: number) => number) {
  const list = (((p.beat.params ?? {}) as { acts?: { do: string; at: string | null }[] }).acts) ?? [];
  return (d: string, fb = 100000): number => {
    const a = list.find((x) => x.do === d);
    return a ? (a.at ? at(a.at, fb) : 0) : fb;
  };
}

/** A mountain side on: base `w` wide on the ground line `y`, peak `h` above it; a jagged ridge (seeded), a snow cap
 * when it is tall enough (`snow` 0..1 of the height covered), rock colour `rock`. `grow` 0..1 raises it. */
export const Peak: React.FC<{ x: number; y: number; w: number; h: number; grow?: number; snow?: number; rock?: string; seed?: string }> = ({ x, y, w, h, grow = 1, snow = 0.28, rock = "#7d7f8c", seed = "pk" }) => {
  const hh = h * ease(grow);
  if (hh < 2) return null;
  const r = rng(seed);
  const top: LL = [x + w * 0.04, y - hh];
  const L: LL[] = [[x - w / 2, y], [x - w * 0.32, y - hh * (0.32 + 0.1 * r())], [x - w * 0.18, y - hh * (0.55 + 0.1 * r())], [x - w * 0.08, y - hh * (0.78 + 0.06 * r())], top,
    [x + w * 0.14, y - hh * (0.74 + 0.08 * r())], [x + w * 0.26, y - hh * (0.5 + 0.1 * r())], [x + w * 0.38, y - hh * (0.28 + 0.1 * r())], [x + w / 2, y]];
  const d = "M" + L.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" L") + " Z";
  const sn = Math.max(0, Math.min(0.6, snow));
  const cap = sn > 0 ? `M${top[0] - w * 0.2 * sn * 1.6},${top[1] + hh * sn} L${top[0] - w * 0.09},${top[1] + hh * sn * 0.7} L${top[0] - w * 0.03},${top[1] + hh * sn * 0.95} L${top[0]},${top[1]} L${top[0] + w * 0.05},${top[1] + hh * sn * 0.8} L${top[0] + w * 0.11},${top[1] + hh * sn * 1.05} L${top[0] + w * 0.22 * sn * 1.6},${top[1] + hh * sn} Z` : "";
  return (
    <g>
      <path d={d} fill={rock} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M${top[0]},${top[1]} L${x + w * 0.14},${y - hh * 0.74} L${x + w * 0.26},${y - hh * 0.5} L${x + w * 0.38},${y - hh * 0.28} L${x + w / 2},${y} L${x + w * 0.1},${y} Z`} fill={shade(rock, -0.18)} opacity={0.55} />
      {cap ? <path d={cap} fill="#ffffff" stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
    </g>
  );
};

/** A flag on a pole planted at (x, y); `k` 0..1 raises it. */
export const PoleFlag: React.FC<{ name: string; x: number; y: number; k: number; s?: number }> = ({ name, x, y, k, s = 1 }) => {
  if (k <= 0) return null;
  const up = ease(k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <line x1={0} y1={0} x2={0} y2={-120 * up} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {up > 0.5 ? <FlagArt name={name} x={2} y={-120 * up} w={96} h={64} wave /> : null}
    </g>
  );
};

/** A climber in a red jacket walking from `from` to `to` over k 0..1, arms swinging, poles out; at the top an arm up. */
export const Climber: React.FC<{ from: LL; to: LL; k: number; t: number; s?: number; top?: string; seed?: number }> = ({ from, to, k, t, s = 54, top = "#d8323c", seed = 0 }) => {
  const u = ease(k);
  const x = from[0] + (to[0] - from[0]) * u, y = from[1] + (to[1] - from[1]) * u;
  const walking = k > 0 && k < 1;
  const sw = walking ? Math.sin(t / 3 + seed) * 22 : 0;
  return <Char x={x} y={y} s={s} top={top} outfit="tee" hat="#f2b544" face={k >= 1 ? "happy" : "neutral"}
    armL={k >= 1 ? [165, 10] : [30 + sw, 10]} armR={[30 - sw, 10]} />;
};

/** A soft cartoon cloud drifting with `t`. */
export const Cloud: React.FC<{ x: number; y: number; s?: number; t: number; speed?: number; color?: string; o?: number }> = ({ x, y, s = 1, t, speed = 0.4, color = "#ffffff", o = 0.95 }) => (
  <g transform={`translate(${x + t * speed} ${y}) scale(${s})`} opacity={o}>
    <ellipse cx={0} cy={0} rx={90} ry={40} fill={color} />
    <ellipse cx={-60} cy={10} rx={60} ry={30} fill={color} />
    <ellipse cx={60} cy={8} rx={70} ry={32} fill={color} />
    <ellipse cx={10} cy={-28} rx={56} ry={36} fill={color} />
  </g>
);

/** Snow blowing sideways across the frame. */
export const Snow: React.FC<{ t: number; n?: number; o?: number; seed?: string }> = ({ t, n = 60, o = 0.8, seed = "snow" }) => {
  const r = rng(seed);
  return (
    <g opacity={o} data-probe="skip">
      {Array.from({ length: n }, (_, i) => {
        const x0 = r() * 2200, y0 = r() * 1080, sp = 3 + r() * 5;
        const x = ((x0 + t * sp) % 2300) - 150, y = (y0 + t * sp * 0.4) % 1100;
        return <circle key={i} cx={x} cy={y} r={3 + (i % 3) * 2} fill="#ffffff" />;
      })}
    </g>
  );
};

/** Sea swells: rows of white crests drifting along a band of water. */
export const Swell: React.FC<{ t: number; y0: number; y1: number; n?: number; seed?: string }> = ({ t, y0, y1, n = 26, seed = "sw" }) => {
  const r = rng(seed);
  return (
    <g data-probe="skip">
      {Array.from({ length: n }, (_, i) => {
        const x0 = r() * 2000, y = y0 + r() * (y1 - y0), ph = r() * 6;
        const x = ((x0 + t * 1.2) % 2100) - 90;
        return <path key={i} d={`M${x - 30},${y} Q${x},${y - 14} ${x + 30},${y}`} fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.45 + 0.4 * Math.sin(t / 14 + ph)} />;
      })}
    </g>
  );
};

/** A pine tree. */
export const Pine: React.FC<{ x: number; y: number; h?: number; t: number; seed?: number }> = ({ x, y, h = 160, t, seed = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(t / 25 + seed) * 1.5})`}>
    <rect x={-6} y={-h * 0.2} width={12} height={h * 0.2} fill="#6b4a2a" />
    <path d={`M 0 ${-h} L ${h * 0.28} ${-h * 0.2} L ${-h * 0.28} ${-h * 0.2} Z`} fill="#2f6a4a" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </g>
);

/** A palm tree swaying with `t`. */
export const Palm: React.FC<{ x: number; y: number; h?: number; t: number; seed?: number }> = ({ x, y, h = 220, t, seed = 0 }) => {
  const sway = Math.sin(t / 18 + seed) * 4;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sway})`}>
      <path d={`M -8 0 Q ${h * 0.15} ${-h * 0.5} ${h * 0.08} ${-h}`} stroke="#8a5a2a" strokeWidth={16} fill="none" strokeLinecap="round" />
      {[-150, -110, -60, -20, 30].map((a, i) => (
        <path key={i} d={`M ${h * 0.08} ${-h} q ${Math.cos(a * Math.PI / 180) * h * 0.25} ${Math.sin(a * Math.PI / 180) * h * 0.25 - 10} ${Math.cos(a * Math.PI / 180) * h * 0.45} ${Math.sin(a * Math.PI / 180) * h * 0.45 + 40}`} stroke="#2f8a3a" strokeWidth={20} fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
};

/** A word plate on a post, for a thing in a place (a name, never a figure typed here). */
export const Plaque: React.FC<{ x: number; y: number; text: string; k?: number; color?: string; size?: number }> = ({ x, y, text, k = 1, color = "#fbf4e2", size = 40 }) => {
  if (k <= 0 || !text) return null;
  const w = 40 + text.length * size * 0.62;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * ease(k)})`} opacity={clamp01(k * 2)}>
      <rect x={-w / 2 + 6} y={-size * 0.9 + 6} width={w} height={size * 1.6} rx={12} fill={INK} opacity={0.3} />
      <rect x={-w / 2} y={-size * 0.9} width={w} height={size * 1.6} rx={12} fill={color} stroke={INK} strokeWidth={5} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={size} fill={INK}>{text}</text>
    </g>
  );
};

const props = { acts, Peak, PoleFlag, Climber, Cloud, Snow, Swell, Pine, Palm, Plaque };
export default props;
