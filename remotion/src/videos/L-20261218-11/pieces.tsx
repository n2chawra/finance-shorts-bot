// Shared pieces of "How Malaysia Was Formed" for its street-height scenes (Harbour, Field, Table, Borneo, Strait):
// trading ships and a steamer, shophouses and warehouses on a quay, palms, clouds, a crowd that walks in, a flagpole
// whose flag runs up or down, and `acts()`, which turns a beat's `params.acts` ({do, at: event}) into frames. Nothing
// here types a figure: signs carry the beat's strings and placeholders from `params`.
import React from "react";
import { Block, INK, shade } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { FlagArt, hasFlag } from "../../flat/flags";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Any = any;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };

/** The frame each act lands on: `when("ship")` is the frame of the word the beat's "ship" act names (`fb` when absent). */
export function acts(p: { beat: { params?: unknown } }, at: (word: string, fb: number) => number) {
  const list = (((p.beat.params ?? {}) as { acts?: { do: string; at: string | null }[] }).acts) ?? [];
  return (d: string, fb = 100000): number => {
    const a = list.find((x) => x.do === d);
    if (!a) return fb;
    return a.at ? at(a.at, fb) : 0;
  };
}
/** Whether the beat has an act at all. */
export const has = (p: { beat: { params?: unknown } }, d: string): boolean =>
  !!((((p.beat.params ?? {}) as { acts?: { do: string }[] }).acts) ?? []).find((x) => x.do === d);

export const SKIES: Record<string, [string, string]> = {
  dawn: ["#f7c98a", "#fbe7c4"], day: ["#8fd0ee", "#d8f1fb"], dusk: ["#c77a8a", "#f2c49a"], grey: ["#9aa6b4", "#d4d8de"], night: ["#2a3260", "#5a5a8a"],
};

export const Sky: React.FC<{ kind?: string; w?: number; h?: number }> = ({ kind = "day", w = 4000, h = 700 }) => {
  const [a, b] = SKIES[kind] ?? SKIES.day!;
  return (
    <g>
      <defs><linearGradient id={`sky${kind}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect x={-1000} y={-600} width={w + 2000} height={h + 600} fill={`url(#sky${kind})`} />
    </g>
  );
};

export const Cloud: React.FC<{ x: number; y: number; s?: number; t: number; speed?: number; color?: string }> = ({ x, y, s = 1, t, speed = 0.4, color = "#ffffff" }) => (
  <g transform={`translate(${x + t * speed} ${y}) scale(${s})`} opacity={0.92}>
    <ellipse cx={0} cy={0} rx={90} ry={40} fill={color} />
    <ellipse cx={-60} cy={10} rx={60} ry={30} fill={color} />
    <ellipse cx={60} cy={8} rx={70} ry={32} fill={color} />
    <ellipse cx={10} cy={-28} rx={56} ry={36} fill={color} />
  </g>
);

/** A palm tree swaying with `t`; `k` 0..1 grows it. */
export const Palm: React.FC<{ x: number; y: number; h?: number; t: number; k?: number; seed?: number }> = ({ x, y, h = 220, t, k = 1, seed = 0 }) => {
  if (k <= 0) return null;
  const hh = h * Math.min(1, k), sway = Math.sin(t / 18 + seed) * 4;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sway})`}>
      <path d={`M -8 0 Q ${hh * 0.15} ${-hh * 0.5} ${hh * 0.08} ${-hh}`} stroke="#8a5a2a" strokeWidth={16} fill="none" strokeLinecap="round" />
      {[-150, -110, -60, -20, 30].map((a, i) => (
        <path key={i} d={`M ${hh * 0.08} ${-hh} q ${Math.cos((a * Math.PI) / 180) * hh * 0.25} ${Math.sin((a * Math.PI) / 180) * hh * 0.25 - 10} ${Math.cos((a * Math.PI) / 180) * hh * 0.45} ${Math.sin((a * Math.PI) / 180) * hh * 0.45 + 40}`}
          stroke="#2f8a3a" strokeWidth={20} fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
};

/** A sea band with drifting crests from `y` down. */
export const Water: React.FC<{ y: number; t: number; color?: string; w?: number }> = ({ y, t, color = "#3a9ec0", w = 4000 }) => (
  <g>
    <rect x={-1000} y={y} width={w + 2000} height={1400} fill={color} />
    <rect x={-1000} y={y} width={w + 2000} height={26} fill={shade(color, 0.25)} />
    {Array.from({ length: 40 }, (_, i) => (
      <path key={i} d={`M ${((i * 197 + t * 1.2) % (w + 600)) - 300} ${y + 50 + (i % 6) * 60} q 22 -10 44 0`} stroke={shade(color, 0.45)} strokeWidth={4} fill="none" strokeLinecap="round" />
    ))}
  </g>
);

/** A wooden trading ship (a junk with ribbed sails) side on, bow to +x, about 360 px long at s = 1. */
export const Junk: React.FC<{ x: number; y: number; s?: number; t: number; sail?: string; flip?: boolean; furl?: number }> = ({ x, y, s = 1, t, sail = "#c9553a", flip = false, furl = 0 }) => {
  const bob = Math.sin(t / 9) * 4, tilt = Math.sin(t / 13) * 1.5;
  const sh = 1 - 0.7 * clamp01(furl);
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s}) rotate(${tilt})`}>
      <path d="M -180 -30 L 170 -30 L 140 30 L -150 30 Z" fill="#8a5a32" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -180 -30 L -200 -70 L -140 -40 Z M 170 -30 L 200 -66 L 150 -36 Z" fill="#6b4424" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <line x1={-150} y1={-2} x2={140} y2={-2} stroke="#5b3a1e" strokeWidth={4} />
      {[-60, 60].map((mx, i) => (
        <g key={i}>
          <line x1={mx} y1={-30} x2={mx} y2={-260} stroke={INK} strokeWidth={8} />
          <path d={`M ${mx - 10} ${-250} L ${mx + 110 - i * 20} ${-240} L ${mx + 100 - i * 20} ${-250 + 210 * sh} L ${mx - 10} ${-250 + 215 * sh} Z`}
            fill={sail} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {Array.from({ length: 5 }, (_, j) => <line key={j} x1={mx - 10} y1={-250 + (j + 1) * 40 * sh} x2={mx + 104 - i * 20} y2={-245 + (j + 1) * 40 * sh} stroke={INK} strokeWidth={3} />)}
        </g>
      ))}
    </g>
  );
};

/** A small steamship with a funnel and smoke, bow to +x. */
export const Steamer: React.FC<{ x: number; y: number; s?: number; t: number; hull?: string }> = ({ x, y, s = 1, t, hull = "#2b3550" }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 10) * 3}) scale(${s})`}>
    {[0, 1, 2, 3].map((i) => {
      const u = ((t * 0.02 + i / 4) % 1);
      return <circle key={i} cx={-20 - u * 160} cy={-190 - u * 120} r={20 + u * 40} fill="#d8d8d8" opacity={0.7 * (1 - u)} />;
    })}
    <path d="M -200 -40 L 210 -40 L 170 30 L -170 30 Z" fill={hull} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-140} y={-100} width={240} height={60} fill="#f4ecd8" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={-115 + i * 34} cy={-70} r={9} fill="#8fcbe6" stroke={INK} strokeWidth={3} />)}
    <rect x={-40} y={-180} width={50} height={80} fill="#c9553a" stroke={INK} strokeWidth={5} />
    <rect x={-40} y={-180} width={50} height={16} fill={INK} />
  </g>
);

/** A row of two-storey shophouses on a street: each a coloured front with shutters and an arcade below. `k` raises them. */
export const Shophouses: React.FC<{ x: number; y: number; n?: number; k?: number; seed?: number; s?: number }> = ({ x, y, n = 5, k = 1, seed = 0, s = 1 }) => {
  const cols = ["#e8c27a", "#9ec7b8", "#e89a7a", "#c7b0d8", "#f2d58a", "#a8c8e8"];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: n }, (_, i) => {
        const kk = ease(clamp01(k * (n + 2) / 2 - i * 0.5));
        if (kk <= 0) return null;
        const hgt = 260 * kk, c = cols[(i + seed) % cols.length]!;
        return (
          <g key={i} transform={`translate(${i * 170} 0)`}>
            <Block x={0} y={-hgt} w={170} h={hgt} fill={c} />
            <path d={`M -10 ${-hgt} L 85 ${-hgt - 40 * kk} L 180 ${-hgt} Z`} fill="#b5452e" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            {kk > 0.6 ? (
              <g>
                {[30, 100].map((wx) => <rect key={wx} x={wx} y={-hgt + 40} width={40} height={60} fill="#5a7a5a" stroke={INK} strokeWidth={3} />)}
                <path d={`M 15 0 L 15 -70 Q 85 -110 155 -70 L 155 0`} fill="#4a3020" opacity={0.85} stroke={INK} strokeWidth={4} />
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/** A warehouse (godown) with a big door and a hoist arm. */
export const Godown: React.FC<{ x: number; y: number; k?: number; s?: number }> = ({ x, y, k = 1, s = 1 }) => {
  const kk = ease(k);
  if (kk <= 0) return null;
  const hgt = 300 * kk;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Block x={-160} y={-hgt} w={320} h={hgt} fill="#d9c3a0" />
      <path d={`M -175 ${-hgt} L 0 ${-hgt - 90 * kk} L 175 ${-hgt} Z`} fill="#7a5a3a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {kk > 0.7 ? <rect x={-60} y={-160} width={120} height={160} fill="#5b3a1e" stroke={INK} strokeWidth={4} /> : null}
    </g>
  );
};

/** A porter carrying a crate along from `x0` to `x1` as `k` goes 0 → 1, legs and arms swinging. */
export const Porter: React.FC<{ x0: number; x1: number; y: number; k: number; t: number; s?: number; top?: string; seed?: number }> = ({ x0, x1, y, k, t, s = 70, top = "#e0a030", seed = 0 }) => {
  if (k <= 0) return null;
  const x = x0 + (x1 - x0) * clamp01(k);
  const step = Math.sin(t / 3 + seed) * 18;
  return (
    <g>
      <Char x={x} y={y + Math.abs(Math.sin(t / 3 + seed)) * -4} s={s} face="neutral" outfit="tee" top={top} armL={[160 + step * 0.3, 10]} armR={[160 - step * 0.3, 10]} />
      <rect x={x - s * 0.5} y={y - s * 3.4} width={s} height={s * 0.7} fill="#b8864e" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** A crowd of `n` small people that walks in from the sides as `k` goes 0 → 1; `cheer` 0..1 throws their arms up. */
export const Crowd: React.FC<{ x: number; y: number; w: number; n?: number; k: number; t: number; cheer?: number; s?: number; seed?: number }> = ({ x, y, w, n = 14, k, t, cheer = 0, s = 54, seed = 0 }) => {
  if (k <= 0) return null;
  const tops = ["#e0352b", "#2f7fc4", "#f2c230", "#2e9e5b", "#ffffff", "#8a4fc8", "#e07a1f"];
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const row = i % 3, home = x + ((i * 0.618 + seed * 0.1) % 1) * w;
        const from = i % 2 ? x - 300 : x + w + 300;
        const kk = ease(clamp01(k * 1.6 - (i / n) * 0.6));
        const px = from + (home - from) * kk;
        const jump = cheer > 0 ? Math.abs(Math.sin(t / 5 + i)) * 16 * cheer : 0;
        const arm = cheer > 0 ? 170 * cheer + 12 * (1 - cheer) : 14;
        return (
          <Char key={i} x={px} y={y + row * 26 - jump} s={s * (1 - row * 0.08)} face={cheer > 0.5 ? "happy" : "neutral"} outfit={i % 3 ? "tee" : "shirt"}
            top={tops[(i + seed) % tops.length]} armL={[arm, 10]} armR={[arm, 10]} />
        );
      })}
    </g>
  );
};

/** A flagpole whose flag runs up (`up` 0 → 1) and, if `down` is given, back down again. */
export const Pole: React.FC<{ x: number; y: number; h?: number; name: string; up: number; down?: number; w?: number }> = ({ x, y, h = 520, name, up, down = 0, w = 190 }) => {
  const lvl = clamp01(up) * (1 - clamp01(down));
  const fy = y - 40 - (h - 160) * lvl - w * 0.5;
  return (
    <g>
      <rect x={x - 7} y={y - h} width={14} height={h} fill="#c9ced6" stroke={INK} strokeWidth={4} />
      <circle cx={x} cy={y - h} r={12} fill="#f2c230" stroke={INK} strokeWidth={4} />
      {hasFlag(name) && up > 0 ? <FlagArt name={name} x={x + 7} y={fy} w={w} h={w * 0.5} wave /> : null}
    </g>
  );
};

export default Junk;
