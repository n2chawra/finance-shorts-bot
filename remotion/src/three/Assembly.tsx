// Assembly moves (study rules, 2026-12-04): parts that come apart, fly together, collapse into a heap or
// rise back into their box. Every pose is a pure function of the frame (no physics engine, no state
// between frames); `heapPoses`, `explodedOffset` and `flyInPose` give the same poses in JS for tests.
import { RoundedBox } from "@react-three/drei";
import React from "react";
import { Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { add3, clamp01, cue, lerp, lerp3, rnd, scale3, TECH, type V3 } from "./core";
import { glow, mat } from "./Proc";

// quantised opacity, so glow() reuses its cached materials
const q = (x: number) => Math.max(0.05, Math.round(x * 20) / 20);

export type AssemblyPart = { key: string; node: React.ReactNode; at: V3 };

// ---------------------------------------------------------------------- ExplodedView

// How far a part sits from its assembled place at progress `k`: straight out along its main axis (the
// largest of x/y/z of `at`; `radial` = along the line from the origin), `dist` units at k = 1.
export function explodedOffset(at: V3, dist: number, k: number, radial = false): V3 {
  if (radial) {
    const l = Math.hypot(...at) || 1;
    return scale3(at, (dist * k) / l);
  }
  const ax = [0, 1, 2].reduce((b, i) => (Math.abs(at[i]!) > Math.abs(at[b]!) ? i : b), 0);
  const out: V3 = [0, 0, 0];
  out[ax] = Math.sign(at[ax]!) * dist * k;
  return out;
}

/** Procedural exploded view of internal hardware components: the outer components translate along
 * their axes away from the origin over about 1.5 s with linear easing, revealing the sub-assemblies
 * (parts marked `core` stay put). Use when the line describes what is inside a device. */
export const ExplodedView: React.FC<{
  parts: (AssemblyPart & { core?: boolean; dist?: number; dir?: V3 })[];
  // frame the outer components start to move (a spoken word)
  start: number;
  // frames the move takes (45 = 1.5 s at 30 fps)
  dur?: number;
  dist?: number;
  radial?: boolean;
  // frame they close back up (optional)
  back?: number;
}> = ({ parts, start, dur = 45, dist = 1.2, radial = false, back }) => {
  const frame = useCurrentFrame();
  const k = clamp01((frame - start) / dur) - (back === undefined ? 0 : clamp01((frame - back) / dur));
  return (
    <group>
      {parts.map((p) => {
        const off = p.core ? [0, 0, 0] as V3 : p.dir ? scale3(p.dir, (p.dist ?? dist) * k) : explodedOffset(p.at, p.dist ?? dist, k, radial);
        return <group key={p.key} position={add3(p.at, off)}>{p.node}</group>;
      })}
    </group>
  );
};

// ---------------------------------------------------------------------- AssemblyFlyIn

// A part's pose while it flies in: from `from` (an offset from its place) to its place in `dur` frames
// on a snappy ease-out with a little overshoot; `pop` is the landing squash (0..1).
export function flyInPose(frame: number, t0: number, dur: number, from: V3): { off: V3; spin: number; pop: number; seen: boolean } {
  const k = cue(frame, t0, dur, Easing.out(Easing.back(1.5)));
  const land = frame - t0 - dur;
  const pop = land >= 0 && land < 8 ? Math.sin((land / 8) * Math.PI) : 0;
  return { off: scale3(from, 1 - k), spin: (1 - k) * 1.6, pop, seen: frame >= t0 };
}

/** Mechanical assembly fly-in: parts snap into frame one after another, rapidly, on snappy ease-out
 * curves, and click into place with a small squash and a flash, so the components visibly accumulate.
 * Each part may land on its own spoken word (`t`). */
export const AssemblyFlyIn: React.FC<{
  parts: (AssemblyPart & { t?: number; from?: V3 })[];
  start: number;
  // frames between parts when they have no `t`
  stagger?: number;
  // frames one flight takes (snappy: 6–10)
  dur?: number;
  // how far parts come from (radially out and up)
  reach?: number;
  flash?: string;
}> = ({ parts, start, stagger = 5, dur = 8, reach = 6, flash = TECH.cyan }) => {
  const frame = useCurrentFrame();
  return (
    <group>
      {parts.map((p, i) => {
        const t0 = p.t ?? start + i * stagger;
        const l = Math.hypot(p.at[0], p.at[2]) || 1;
        const from = p.from ?? ([(p.at[0] / l) * reach, reach * 0.6, (p.at[2] / l) * reach + reach * 0.4] as V3);
        const s = flyInPose(frame, t0, dur, from);
        if (!s.seen) return null;
        return (
          <group key={p.key} position={add3(p.at, s.off)} rotation={[s.spin * 0.4, s.spin, 0]} scale={[1 + s.pop * 0.06, 1 - s.pop * 0.08, 1 + s.pop * 0.06]}>
            {p.node}
            {s.pop > 0 && <pointLight color={flash} intensity={s.pop * 4} distance={2} />}
          </group>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------------- HeapCollapse

export type HeapPiece = AssemblyPart & { size: V3 };
export type HeapOpts = { start: number; fps: number; floor?: number; g?: number; spread?: number; push?: V3; seed?: string; cell?: number };
type Pose = { pos: V3; rot: V3 };

// Every piece's pose at `frame`: it holds its place until its seeded moment, falls under gravity with a
// tumble, bounces once and settles flat on the heap below it. The heap is worked out from the props
// (lowest pieces land first on a coarse height grid), so the same frame always gives the same picture.
export function heapPoses(pieces: { at: V3; size: V3 }[], frame: number, o: HeapOpts): Pose[] {
  const { floor = 0, g = 14, spread = 1.2, push = [0, 0, 0], seed = "heap", cell = 0.5 } = o;
  const order = pieces.map((_, i) => i).sort((a, b) => pieces[a]!.at[1] - pieces[b]!.at[1]);
  const heights = new Map<string, number>();
  const out: Pose[] = new Array(pieces.length);
  for (const i of order) {
    const { at, size } = pieces[i]!;
    const ax = rnd(seed, i * 7) < 0.5 ? 0 : 2; // tumble axis
    const turns = Math.round((rnd(seed, i * 7 + 1) - 0.5) * 4); // quarter turns it ends on
    const flat = Math.abs(turns) % 2 === 1 ? (ax === 0 ? size[2] : size[0]) : size[1];
    const xr = at[0] + push[0] + (rnd(seed, i * 7 + 2) - 0.5) * 2 * spread * (1 + at[1] * 0.3);
    const zr = at[2] + push[2] + (rnd(seed, i * 7 + 3) - 0.5) * 2 * spread * 0.6;
    const key = `${Math.round(xr / cell)},${Math.round(zr / cell)}`;
    const base = heights.get(key) ?? floor;
    heights.set(key, base + flat * 0.85);
    const yr = base + flat / 2;
    const delay = (at[1] - floor) * 2 + rnd(seed, i * 7 + 4) * 6; // frames
    const tau = Math.max(0, (frame - o.start - delay) / o.fps);
    const drop = Math.max(0.01, at[1] - yr);
    const T = Math.sqrt((2 * drop) / g), hb = Math.min(0.25, drop * 0.12), Tb = 2 * Math.sqrt((2 * hb) / g), Tt = T + Tb;
    const y = tau < T ? at[1] - 0.5 * g * tau * tau : tau < Tt ? yr + hb - 0.5 * g * (tau - T - Tb / 2) ** 2 : yr;
    const u = clamp01(tau / Tt), e = 1 - (1 - u) * (1 - u);
    const rot: V3 = [0, (rnd(seed, i * 7 + 5) - 0.5) * 0.8 * e, 0];
    rot[ax] = turns * (Math.PI / 2) * e;
    out[i] = { pos: [lerp(at[0], xr, e), Math.max(y, yr - 0.001), lerp(at[2], zr, e)], rot };
  }
  return out;
}

/** Physics heap collapse: a stack of rigid shapes drops on a dramatic structural collapse; under gravity
 * the pieces tumble, bounce once and settle naturally into a heap. Deterministic, computed per frame
 * (no physics-engine state). Use for a dramatic drop, a crash, a market or structure that falls in. */
export const HeapCollapse: React.FC<{ pieces: HeapPiece[]; start: number } & Omit<HeapOpts, "start" | "fps">> = ({ pieces, start, ...o }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const poses = heapPoses(pieces, frame, { start, fps, ...o });
  return (
    <group>
      {pieces.map((p, i) => <group key={p.key} position={poses[i]!.pos} rotation={poses[i]!.rot}>{p.node}</group>)}
    </group>
  );
};

// ---------------------------------------------------------------------- RestockBox

/** Reverse assembly restock: an open box with slots (cols × rows) and components that levitate upwards
 * from `depth` below (set the box on a shelf or in the air) into the open slots, one after another, smoothly; each slot's edge lights once it is
 * filled. Use when visualising supply recovery (stock coming back, shelves refilling). */
export const RestockBox: React.FC<{
  // what goes in slot i
  item: (i: number) => React.ReactNode;
  cols?: number;
  rows?: number;
  // slot pitch (world units)
  cell?: number;
  // how many slots fill (default all)
  count?: number;
  start: number;
  stagger?: number;
  dur?: number;
  // how far below the box the parts start
  depth?: number;
  color?: string;
  lit?: string;
  seed?: string;
}> = ({ item, cols = 4, rows = 2, cell = 0.7, count, start, stagger = 6, dur = 36, depth = 2.4, color = "#4a5361", lit = TECH.cyan, seed = "restock" }) => {
  const frame = useCurrentFrame();
  const W = cols * cell, D = rows * cell, H = cell * 0.55, n = Math.min(count ?? cols * rows, cols * rows);
  const slot = (i: number): V3 => [(i % cols - (cols - 1) / 2) * cell, 0.06, (Math.floor(i / cols) - (rows - 1) / 2) * cell];
  return (
    <group>
      <RoundedBox args={[W + 0.12, 0.08, D + 0.12]} radius={0.02} material={mat("brushed", color)} receiveShadow />
      {[-1, 1].map((s) => (
        <React.Fragment key={s}>
          <RoundedBox args={[W + 0.12, H, 0.06]} radius={0.02} position={[0, H / 2, (s * (D + 0.06)) / 2]} material={mat("brushed", color)} castShadow />
          <RoundedBox args={[0.06, H, D + 0.12]} radius={0.02} position={[(s * (W + 0.06)) / 2, H / 2, 0]} material={mat("brushed", color)} castShadow />
        </React.Fragment>
      ))}
      {Array.from({ length: cols - 1 }, (_, c) => <mesh key={`c${c}`} position={[(c + 1 - cols / 2) * cell, H * 0.4, 0]} material={mat("blackPlastic")}><boxGeometry args={[0.02, H * 0.8, D]} /></mesh>)}
      {Array.from({ length: rows - 1 }, (_, r) => <mesh key={`r${r}`} position={[0, H * 0.4, (r + 1 - rows / 2) * cell]} material={mat("blackPlastic")}><boxGeometry args={[W, H * 0.8, 0.02]} /></mesh>)}
      {Array.from({ length: n }, (_, i) => {
        const t0 = start + i * stagger;
        const k = cue(frame, t0, dur, Easing.inOut(Easing.sin));
        if (frame < t0) return null;
        const at = slot(i);
        const low: V3 = [at[0] * 1.6 + (rnd(seed, i) - 0.5) * cell, -depth, at[2] + cell * 1.5];
        const arc = Math.sin(k * Math.PI) * cell * 0.5;
        const pos = add3(lerp3(low, at, k), [0, arc, 0]);
        const done = cue(frame, t0 + dur, 8);
        return (
          <group key={i}>
            <group position={pos} rotation-y={(1 - k) * (rnd(seed, i + 50) - 0.5) * 2}>{item(i)}</group>
            {k < 1 && <mesh position={[pos[0], pos[1] - 0.12, pos[2]]} rotation-x={-Math.PI / 2} material={glow(lit, q(0.35 * (1 - k)))} userData={{ noClip: true }}><ringGeometry args={[cell * 0.22, cell * 0.3, 32]} /></mesh>}
            {done > 0 && <mesh position={[at[0], 0.05, at[2]]} rotation-x={-Math.PI / 2} material={glow(lit, q(0.8 * done))}><ringGeometry args={[cell * 0.44, cell * 0.47, 4, 1, Math.PI / 4]} /></mesh>}
          </group>
        );
      })}
    </group>
  );
};
