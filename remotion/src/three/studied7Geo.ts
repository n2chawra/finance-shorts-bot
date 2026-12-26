// Pure timing and geometry for the 2026-12-26 study-rule pieces (Studied7.tsx): functions of the frame only, so the
// same script draws the same video and the tests can pin them down.
import { Easing } from "remotion";
import type { CamKey, Pose } from "./Camera3D";
import { clamp01, cue, lerp3, rnd, type V3 } from "./core";

/** Detail-to-context cut (rule perspective-switch-context): hold the hyper-close detail from `f0` with a slow push
 * (`push` of the way toward its look point), then a hard cut `cutAfter` frames later (default 4.7 s) to the medium,
 * high, near top-down context pose, which settles a little lower over `hold` frames. */
export function detailToContext(f0: number, detail: Pose, context: Pose, cutAfter = 141, push = 0.15, hold = 60): CamKey[] {
  const near = lerp3(detail.pos, detail.look, push);
  const settle: V3 = [context.pos[0], context.pos[1] - (context.pos[1] - context.look[1]) * 0.06, context.pos[2]];
  return [
    { f: f0, pos: detail.pos, look: detail.look, fov: detail.fov },
    { f: f0 + cutAfter - 1, pos: near, look: detail.look, fov: detail.fov, ease: Easing.linear },
    { f: f0 + cutAfter, pos: context.pos, look: context.look, fov: context.fov, cut: true },
    { f: f0 + cutAfter + hold, pos: settle, look: context.look, fov: context.fov, ease: Easing.out(Easing.cubic) },
  ];
}

export type Engage = {
  /** the driver's slide toward engagement: 0 at its start offset, 1 meshed */
  k: number;
  /** frames since contact, or -1 before it */
  since: number;
  /** the driven part's turn in radians (the driver turns `ratio` times as far) */
  angle: number;
  /** the contact flash 0..1 */
  flash: number;
};

/** A live mechanical demonstration (rule real-world-mechanical-demo): the driver leaves on its trigger word `start`,
 * slides into mesh accelerating, touches on `at`, and from there both parts spin up over `spinUp` frames to `speed`
 * radians a frame (the driven part's speed). `at <= start` snaps it in on `at`. */
export function engageState(frame: number, start: number, at: number, speed = 0.12, spinUp = 10): Engage {
  if (frame < at) {
    const k = at <= start ? 0 : clamp01((frame - start) / (at - start)) ** 2;
    return { k, since: -1, angle: 0, flash: 0 };
  }
  const since = frame - at;
  const angle = since < spinUp ? (speed * since * since) / (2 * spinUp) : speed * (since - spinUp / 2);
  return { k: 1, since, angle, flash: since >= 6 ? 0 : 1 - since / 6 };
}

/** Points of the first `k` of an ellipse (radii `rx`, `ry`) in its own plane, starting at the top and running
 * clockwise: the draw-on of a dashed outline. Always at least two points once `k` > 0. */
export function ellipsePoints(rx: number, ry: number, k: number, n = 64): V3[] {
  const kk = clamp01(k);
  if (kk <= 0) return [];
  const m = Math.max(2, Math.round(n * kk) + 1);
  const pts: V3[] = [];
  for (let i = 0; i < m; i++) {
    const a = Math.PI / 2 - (2 * Math.PI * kk * i) / (m - 1);
    pts.push([Math.cos(a) * rx, Math.sin(a) * ry, 0]);
  }
  return pts;
}

/** A dashed outline's state: drawn over `dur` frames (default 0.3 s) from its word, the dashes marching after. */
export function outlineState(frame: number, at: number, dur = 9, end?: number): { draw: number; alpha: number; march: number } {
  if (frame < at) return { draw: 0, alpha: 0, march: 0 };
  const draw = cue(frame, at, dur, Easing.out(Easing.cubic));
  const alpha = end === undefined ? 1 : 1 - cue(frame, end - 8, 8);
  return { draw, alpha, march: (frame - at) * 0.015 };
}

/** One electric arc off a tip (rule energy-spark-conversion): a jagged line from `tip` along `dir` for `len`, in
 * `segs` pieces, re-struck every `every` frames from a seeded random, so the same frame draws the same arc. */
export function arcPath(tip: V3, dir: V3, len: number, seed: string, frame: number, segs = 6, jitter = 0.28, every = 2): V3[] {
  const l = Math.hypot(...dir) || 1;
  const d: V3 = [dir[0] / l, dir[1] / l, dir[2] / l];
  // two directions across the arc
  const up: V3 = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const s1: V3 = [d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]];
  const s2: V3 = [d[1] * s1[2] - d[2] * s1[1], d[2] * s1[0] - d[0] * s1[2], d[0] * s1[1] - d[1] * s1[0]];
  const strike = Math.floor(frame / every);
  const pts: V3[] = [tip];
  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    const j = i === segs ? 0.4 : 1;
    const a = (rnd(`${seed}:${strike}`, i * 2) - 0.5) * 2 * jitter * len * j;
    const b = (rnd(`${seed}:${strike}`, i * 2 + 1) - 0.5) * 2 * jitter * len * j;
    pts.push([tip[0] + d[0] * len * t + s1[0] * a + s2[0] * b, tip[1] + d[1] * len * t + s1[1] * a + s2[1] * b, tip[2] + d[2] * len * t + s1[2] * a + s2[2] * b]);
  }
  return pts;
}

/** Whether an arc shows on this frame and how bright: on from `start` with a flicker (about 3 of 4 strikes lit),
 * fading out over 8 frames before `end`. */
export function arcAlpha(frame: number, start: number, seed: string, end?: number, every = 2): number {
  if (frame < start) return 0;
  const env = end === undefined ? 1 : 1 - cue(frame, end - 8, 8);
  const lit = rnd(`${seed}:lit`, Math.floor(frame / every)) > 0.25 ? 1 : 0.15;
  return env * lit * (0.75 + 0.25 * rnd(`${seed}:b`, frame));
}

/** Macro zoom-through (rule macro-zoom-transition): from `outside` the camera rushes along the line to `target`,
 * accelerating until it passes `through` (the tissue layer, on frame f0 + 3/4 of `dur`), then brakes hard into its
 * close view a short way from the target, the lens narrowing from `fov0` to `fov1`. */
export function macroZoomKeys(f0: number, outside: V3, target: V3, through?: V3, dur = 20, fov0 = 35, fov1 = 22): CamKey[] {
  const pass = through ?? lerp3(outside, target, 0.6);
  const near = lerp3(target, outside, 0.08);
  const fp = f0 + Math.round(dur * 0.75);
  return [
    { f: f0, pos: outside, look: target, fov: fov0 },
    { f: fp, pos: pass, look: target, fov: (fov0 + fov1) / 2, ease: Easing.in(Easing.cubic) },
    { f: f0 + dur, pos: near, look: target, fov: fov1, ease: Easing.out(Easing.cubic) },
  ];
}

/** The frame the camera passes the layer in `macroZoomKeys(f0, …, dur)`. */
export const macroPassFrame = (f0: number, dur = 20) => f0 + Math.round(dur * 0.75);

/** The tissue veil's opacity: peaks as the camera passes through the layer, gone `w` frames either side. */
export function veilAlpha(frame: number, passAt: number, w = 5): number {
  return Math.max(0, 1 - Math.abs(frame - passAt) / w);
}

/** Split-screen pan (rule split-screen-diagram): the surface and the section cameras slide by the same x, so a place
 * on the surface stays straight above its part of the cross-section. */
export function splitPan(f0: number, f1: number, dx: number, top: Pose, bottom: Pose): { top: CamKey[]; bottom: CamKey[] } {
  const move = (p: Pose): CamKey[] => [
    { f: f0, pos: p.pos, look: p.look, fov: p.fov },
    { f: f1, pos: [p.pos[0] + dx, p.pos[1], p.pos[2]], look: [p.look[0] + dx, p.look[1], p.look[2]], fov: p.fov, ease: Easing.inOut(Easing.sin) },
  ];
  return { top: move(top), bottom: move(bottom) };
}

/** The split's reveal: the section opens down from the split line over `dur` frames from its word. */
export const splitOpen = (frame: number, at: number, dur = 12) => cue(frame, at, dur, Easing.out(Easing.cubic));

/** A HUD leader (rule hud-technical-callout): the first `k` of the two-segment line point → elbow → end. */
export function elbowPoints(a: V3, elbow: V3, end: V3, k: number): V3[] {
  const kk = clamp01(k);
  if (kk <= 0) return [];
  const l1 = Math.hypot(elbow[0] - a[0], elbow[1] - a[1], elbow[2] - a[2]);
  const l2 = Math.hypot(end[0] - elbow[0], end[1] - elbow[1], end[2] - elbow[2]);
  const d = kk * (l1 + l2);
  if (d <= l1) return [a, lerp3(a, elbow, l1 ? d / l1 : 1)];
  return [a, elbow, lerp3(elbow, end, l2 ? (d - l1) / l2 : 1)];
}
