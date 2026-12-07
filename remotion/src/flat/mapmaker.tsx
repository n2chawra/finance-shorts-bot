/**
 * The map maker at work (owner note, 2026-12-04, on v-20261204-11: "Map maker animation could have been better"):
 * a parchment sheet that unrolls from its roll on a word, then a feather quill that inks the lines on it, each line
 * on its own word, the nib riding the tip of the stroke. A director never hand-draws a map maker again.
 *
 *   <MapMaker x={140} y={420} w={720} h={520} at={m.at("drew")} lines={[...sheetGrid(720, 520, { at: m.at("mapmaker") }),
 *     { pts: coast, at: m.at("coast"), dur: 30, width: 6 }]}>
 *     {(nib) => <Char x={60} y={1200} s={200} armR={reach(60, 1200, 200, nib.grip)} />}
 *   </MapMaker>
 */
import React, { useId } from "react";
import { spring } from "remotion";
import { getLength, getPointAtLength as pointAt, getTangentAtLength as tangentAt } from "@remotion/paths";
import { EASE, INK, shade } from "./kit";
import { useClock } from "./life";
import type { Arm } from "./cast";

type XY = [number, number];
/** One inked line on the sheet, in sheet pixels (0,0 = its top-left): an SVG path `d` or a point list `pts`, drawn
 * from frame `at` over `dur` frames (eased). */
export type InkLine = { d?: string; pts?: XY[]; at: number; dur?: number; color?: string; width?: number };
/** Where the nib is (frame pixels): `x`, `y`, `grip` (where a hand holds the quill), `drawing`, `lift` 0 (on the
 * paper) .. 1 (raised), `rot` the quill's lean in degrees. */
export type Nib = { x: number; y: number; grip: XY; drawing: boolean; lift: number; rot: number };

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, d: number) => (d <= 0 ? (t >= a ? 1 : 0) : EASE(clamp01((t - a) / d)));
const dOf = (l: InkLine) => l.d ?? `M ${(l.pts ?? [[0, 0]]).map((p) => `${p[0]} ${p[1]}`).join(" L ")}`;
const DUR = 22, QLEN = 230;
const getPointAtLength = (d: string, l: number) => pointAt(d, l) ?? { x: 0, y: 0 };
const getTangentAtLength = (d: string, l: number) => tangentAt(d, l) ?? { x: 1, y: 0 };

/** A sheet's grid: `cols` meridians then `rows` parallels inked one after another from frame `at` (`each` frames
 * apart, each drawn in `dur`; keep `each` > `dur` so the quill draws every one), alternate lines drawn the other way so
 * the nib only hops; `ys` (fractions 0..1 of the height) spaces the parallels, e.g. widening towards the poles. */
export function sheetGrid(w: number, h: number, o: { at: number; cols?: number; rows?: number; ys?: number[]; each?: number; dur?: number; pad?: number; color?: string; width?: number }): InkLine[] {
  const { at, cols = 6, rows = 4, each = 8, dur = 6, pad = 34, color, width = 3 } = o;
  const ys = o.ys ?? Array.from({ length: rows }, (_, i) => (i + 1) / (rows + 1));
  const v = Array.from({ length: cols }, (_, i): InkLine => { const x = pad + ((w - 2 * pad) * (i + 0.5)) / cols; const ends: XY[] = [[x, pad], [x, h - pad]]; return { pts: i % 2 ? ends.reverse() : ends, at: at + i * each, dur, color, width }; });
  const hz = ys.map((f, i): InkLine => { const y = pad + (h - 2 * pad) * f, ends: XY[] = [[w - pad, y], [pad, y]]; return { pts: (cols + i) % 2 ? ends : ends.reverse(), at: at + (cols + i) * each, dur, color, width }; });
  return [...v, ...hz];
}

/** The nib at story frame `t` in sheet pixels: on the line being drawn, else lifted and gliding (eased, with a small
 * flick up after each stroke) to the next line's start; before the first and after the last it rests lifted. It follows
 * the line started last: a line still drawing when the next starts finishes without it. */
export function nibAt(lines: InkLine[], t: number, w: number, h: number, fps = 30): Omit<Nib, "grip"> & { x: number; y: number } {
  const L = [...lines].sort((a, b) => a.at - b.at);
  const rest: XY = [w * 0.82, h * 0.78];
  const start = (l: InkLine) => getPointAtLength(dOf(l), 0);
  const endOf = (l: InkLine) => { const d = dOf(l); return getPointAtLength(d, getLength(d)); };
  const flick = (since: number) => (since <= 0 ? 0 : spring({ frame: since, fps, config: { damping: 9, stiffness: 160, mass: 0.5 } }));
  const glide = (a: XY, b: XY, from: number, to: number, up: number) => {
    const q = prog(t, from, to - from);
    const lift = up * (1 - clamp01((q - 0.75) / 0.25)) + Math.sin(Math.PI * q) * 0.4;
    return { x: a[0] + (b[0] - a[0]) * q, y: a[1] + (b[1] - a[1]) * q, drawing: false, lift, rot: 30 + 6 * Math.sin(Math.PI * q) };
  };
  let i = -1;
  for (let j = 0; j < L.length; j++) if (L[j]!.at <= t) i = j;
  if (i < 0) {
    if (!L.length) return { x: rest[0], y: rest[1], drawing: false, lift: 1, rot: 30 };
    const s = start(L[0]!);
    return glide(rest, [s.x, s.y], L[0]!.at - 14, L[0]!.at, 1);
  }
  const l = L[i]!, d = dOf(l), len = getLength(d), dur = l.dur ?? DUR;
  if (t < l.at + dur) {
    const k = prog(t, l.at, dur), p = getPointAtLength(d, len * k), tg = getTangentAtLength(d, len * k);
    return { x: p.x, y: p.y, drawing: true, lift: Math.max(0, 1 - (t - l.at) / 3) * 0.3, rot: 30 + 8 * tg.x - 4 * tg.y };
  }
  const e = endOf(l), up = flick(t - l.at - dur);
  const nx = L[i + 1];
  if (!nx) return glide([e.x, e.y], rest, l.at + dur + 6, l.at + dur + 24, up);
  const s = start(nx), from = Math.max(l.at + dur, nx.at - 12);
  return t < from ? { x: e.x, y: e.y, drawing: false, lift: up * 0.8, rot: 30 } : glide([e.x, e.y], [s.x, s.y], from, nx.at, Math.max(up, 0.8));
}

/** Char's arm angles ([upper, fore], as `armR`/`armL` take them) that put the hand of a Char at (`cx`, `cy`) with size
 * `s` on `target` (e.g. the quill's `nib.grip`); `bend` flips the elbow. Out of reach, the arm points at it. */
export function reach(cx: number, cy: number, s: number, target: XY, side: 1 | -1 = 1, bend: 1 | -1 = -1): Arm {
  const sh: XY = [cx + 0.2 * side * s, cy - 1.66 * s];
  const a = 0.4 * s, b = 0.38 * s;
  const lx = (target[0] - sh[0]) * side, ly = target[1] - sh[1];
  const D = Math.max(Math.abs(a - b) + 1e-3, Math.min((a + b) * 0.999, Math.hypot(lx, ly)));
  const base = Math.atan2(lx, ly), al = Math.acos((a * a + D * D - b * b) / (2 * a * D));
  const up = base + bend * al;
  const ex = Math.sin(up) * a, ey = Math.cos(up) * a;
  const fore = Math.atan2(Math.sin(base) * D - ex, Math.cos(base) * D - ey);
  return [(up * 180) / Math.PI, (fore * 180) / Math.PI];
}

/** A feather quill with its nib tip at (x, y): a cut horn nib stained with ink, a white vane with barbs and a notch,
 * leaning `rot` degrees; `flutter` sways the vane. */
export const Quill: React.FC<{ x: number; y: number; rot?: number; size?: number; flutter?: number; color?: string }> = ({ x, y, rot = 30, size = 1, flutter = 0, color = "#fbf6ea" }) => {
  const L = QLEN, sw = 4 / size;
  const barbs = [0.42, 0.52, 0.62, 0.72, 0.82];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${size})`}>
      <path d="M 0 0 C 3 -8 6 -20 6 -34 L -6 -34 C -6 -20 -3 -8 0 0 Z" fill="#e6d3a8" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <path d="M 0 0 C 2 -6 4 -12 4.5 -16 L -4.5 -16 C -4 -12 -2 -6 0 0 Z" fill="#2b2233" />
      <line x1={0} y1={-3} x2={0} y2={-13} stroke="#f4ead2" strokeWidth={1.4} />
      <g transform={`rotate(${flutter} 0 ${-L * 0.4})`}>
        <path d={`M 0 ${-L * 0.3} C 26 ${-L * 0.42} 30 ${-L * 0.78} 3 ${-L} C -4 ${-L * 0.86} -18 ${-L * 0.62} -15 ${-L * 0.46} L -9 ${-L * 0.5} L -12 ${-L * 0.4} C -10 ${-L * 0.36} -5 ${-L * 0.33} 0 ${-L * 0.3} Z`}
          fill={color} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        <path d={`M 0 ${-L * 0.3} C 26 ${-L * 0.42} 30 ${-L * 0.78} 3 ${-L} C 14 ${-L * 0.8} 12 ${-L * 0.5} 0 ${-L * 0.3} Z`} fill={shade(color, -0.1)} />
        {barbs.map((f) => <path key={f} d={`M 0 ${-L * f} q 10 -10 ${20 - 16 * Math.abs(f - 0.62)} -16`} stroke={shade(color, -0.22)} strokeWidth={2} fill="none" />)}
        <path d={`M 0 ${-L * 0.26} Q 2 ${-L * 0.65} 3 ${-L * 0.99}`} stroke={shade(color, -0.3)} strokeWidth={3.2} fill="none" strokeLinecap="round" />
      </g>
      <path d={`M 0 -30 L 0 ${-L * 0.3}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d={`M 0 -30 L 0 ${-L * 0.3}`} stroke="#f1e6cc" strokeWidth={3.5} strokeLinecap="round" />
    </g>
  );
};

/**
 * A map maker drawing a map: a parchment map sheet at (x, y) sized w × h that drops in rolled up on frame `at`, then
 * unrolls from its rolled edge over `dur` frames (the roll travels and shrinks, with a slight overshoot and settle,
 * shadow under the paper, an ink border), then a feather quill inks each of `lines` on its own frame: the stroke draws
 * on, the nib tip riding it with a small ink blot, lifting and gliding (eased) to the next line. `out` rolls it back up.
 * `children(nib)` draws under the quill (a hand or a `Char` with `armR={reach(..., nib.grip)}` holding it).
 */
export const MapMaker: React.FC<{
  x: number; y: number; w: number; h: number; at: number; dur?: number; lines?: InkLine[]; out?: number;
  paper?: string; ink?: string; quill?: boolean; quillSize?: number; children?: (nib: Nib) => React.ReactNode;
}> = ({ x, y, w, h, at, dur = 18, lines = [], out, paper = "#f2e3bf", ink = "#4a3218", quill = true, quillSize = 1, children }) => {
  const { t, fps } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (t < at) return null;
  const drop = spring({ frame: t - at, fps, config: { damping: 11, stiffness: 170, mass: 0.6 } });
  const open = t < at + 5 ? 0 : spring({ frame: t - at - 5, fps, durationInFrames: dur, config: { damping: 13, stiffness: 110, mass: 0.8 } });
  const u = Math.max(0, Math.min(1.02, open)) * (out === undefined ? 1 : 1 - prog(t, out, dur * 0.8));
  const W = w * u, R0 = Math.max(14, Math.min(34, h * 0.06)), r = R0 * (1 - 0.65 * clamp01(u)) + 4;
  const dy = (1 - Math.min(1, drop)) * -60, sq = drop > 1 ? (drop - 1) * 0.6 : 0;
  const n = nibAt(lines, t, w, h, fps);
  const qk = quill ? clamp01(prog(t, at + dur * 0.7, 10)) * (out === undefined ? 1 : 1 - prog(t, out, 6)) : 0;
  const lean = n.rot + (1 - qk) * 30, ly = -n.lift * 26, lx = -n.lift * 10;
  const nx = x + n.x + lx + (1 - qk) * 120, ny = y + n.y + ly;
  const a = (lean * Math.PI) / 180, g = QLEN * 0.36 * quillSize;
  const nib: Nib = { x: nx, y: ny, grip: [nx + Math.sin(a) * g, ny - Math.cos(a) * g], drawing: n.drawing, lift: n.lift, rot: lean };
  const cyl = (cx: number, rr: number, key: string) => (
    <g key={key}>
      <rect x={cx - rr} y={-10} width={rr * 2} height={h + 20} rx={rr * 0.4} fill={`url(#roll${uid})`} stroke={ink} strokeWidth={4} />
      <ellipse cx={cx} cy={-10} rx={rr} ry={rr * 0.38} fill={shade(paper, -0.08)} stroke={ink} strokeWidth={3} />
      <path d={`M ${cx} -10 m ${-rr * 0.55} 0 a ${rr * 0.55} ${rr * 0.2} 0 1 1 ${rr * 0.9} 0 a ${rr * 0.35} ${rr * 0.13} 0 1 1 ${-rr * 0.6} 0`} fill="none" stroke={shade(ink, 0.3)} strokeWidth={2} />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={`roll${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor={shade(paper, -0.35)} /><stop offset="0.35" stopColor={shade(paper, 0.25)} /><stop offset="0.7" stopColor={paper} /><stop offset="1" stopColor={shade(paper, -0.4)} />
        </linearGradient>
        <radialGradient id={`age${uid}`} cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor={paper} /><stop offset="1" stopColor={shade(paper, -0.18)} /></radialGradient>
        <linearGradient id={`curl${uid}`} x1="0" x2="1"><stop offset="0" stopColor={INK} stopOpacity="0" /><stop offset="1" stopColor={INK} stopOpacity="0.22" /></linearGradient>
        <clipPath id={`open${uid}`}><rect x={0} y={-20} width={Math.max(0, W)} height={h + 40} /></clipPath>
      </defs>
      <g transform={`translate(${x} ${y + dy}) scale(${1 + sq * 0.5} ${1 - sq * 0.5})`}>
        <rect x={10} y={16} width={W + r} height={h} rx={6} fill={INK} opacity={0.28} />
        <g clipPath={`url(#open${uid})`}>
          <rect x={0} y={0} width={w} height={h} fill={`url(#age${uid})`} />
          <rect x={18} y={18} width={w - 36} height={h - 36} fill="none" stroke={ink} strokeWidth={5} />
          <rect x={28} y={28} width={w - 56} height={h - 56} fill="none" stroke={ink} strokeWidth={2} />
          {lines.map((l, i) => {
            const k = prog(t, l.at, l.dur ?? DUR);
            if (k <= 0) return null;
            const s0 = getPointAtLength(dOf(l), 0), blot = Math.min(1, spring({ frame: t - l.at, fps, config: { damping: 12, stiffness: 200 } }));
            const lw = l.width ?? 4;
            return (
              <g key={i}>
                <circle cx={s0.x} cy={s0.y} r={lw * 1.1 * blot} fill={l.color ?? ink} />
                <path d={dOf(l)} fill="none" stroke={l.color ?? ink} strokeWidth={lw} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={k < 1 ? `${k} 1` : undefined} />
              </g>
            );
          })}
          {n.drawing ? <circle cx={n.x} cy={n.y} r={3 + 1.2 * Math.sin(t * 1.7)} fill={ink} /> : null}
          <rect x={W - 60} y={0} width={60} height={h} fill={`url(#curl${uid})`} />
        </g>
        {u < 1.015 ? cyl(W, r, "roll") : null}
        {cyl(0, 7, "lip")}
      </g>
      {children ? children(nib) : null}
      {qk > 0 ? <Quill x={nib.x} y={nib.y} rot={lean} size={quillSize * (0.85 + 0.15 * qk)} flutter={4 * Math.sin(t / 5) * (n.drawing ? 1 : 0.4)} /> : null}
    </g>
  );
};
