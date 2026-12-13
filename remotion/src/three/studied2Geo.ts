// Pure helpers for the 2026-12-09 study-rule pieces (Studied2.tsx, daylight/termpin.tsx, flat/countpop.tsx):
// poses and counts as functions of the frame, tested in remotion/test/studied2.test.ts.
import type { V3 } from "./core";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** How lit an accent is at `frame`: 0 before `at`, up to 1 over `dur` frames (0.3 s at 30 fps), back to 0 over
 * `dur` from `end` when given. Linear, so the fade reads as a material change, not a pop. */
export function accentK(frame: number, at: number, dur = 9, end?: number): number {
  const on = clamp01((frame - at) / Math.max(1, dur));
  return end === undefined ? on : on * (1 - clamp01((frame - end) / Math.max(1, dur)));
}

/** Points along a polyline duct: `n` particles evenly spaced along it, each moving `speed` units a second from
 * `start`, wrapping round to the inlet. Deterministic (no randomness beyond the even spacing and `jitter`'s fixed
 * offsets), so the same frame always draws the same flow. */
export function ductPoints(frame: number, path: V3[], n: number, speed: number, fps = 30, start = 0, jitter = 0): V3[] {
  if (path.length < 2 || n <= 0) return [];
  const seg = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i]![0], p[1] - path[i]![1], p[2] - path[i]![2]));
  const total = seg.reduce((a, b) => a + b, 0);
  if (total <= 0) return [];
  const travel = Math.max(0, frame - start) / fps * speed;
  const out: V3[] = [];
  for (let k = 0; k < n; k++) {
    let d = (((k / n) * total + travel) % total + total) % total;
    let i = 0;
    while (i < seg.length - 1 && d > seg[i]!) { d -= seg[i]!; i++; }
    const u = seg[i]! ? d / seg[i]! : 0;
    const a = path[i]!, b = path[i + 1]!;
    const off = jitter ? Math.sin(k * 12.9898) * jitter : 0;
    out.push([a[0] + (b[0] - a[0]) * u + off, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u - off]);
  }
  return out;
}

/** The count on screen and its bump at `frame`: `shown` is how many of `hits` (frames, the spoken words) have
 * passed; `scale` jumps to `peak` on each hit and settles back to 1 over `settle` frames. */
export function countState(frame: number, hits: number[], peak = 1.2, settle = 8): { shown: number; scale: number } {
  const past = hits.filter((h) => frame >= h);
  if (!past.length) return { shown: 0, scale: 1 };
  const since = frame - Math.max(...past);
  const k = clamp01(since / Math.max(1, settle));
  return { shown: past.length, scale: 1 + (peak - 1) * (1 - k) * (1 - k) };
}

/** A linear pan along y: the camera and its look point both move by `dy` over `dur` frames (1.5 s at 30 fps). */
export function glideY(frame: number, f0: number, dy: number, dur = 45): number {
  return dy * clamp01((frame - f0) / Math.max(1, dur));
}

/** X-ray dissolve (2026-12-13): the outer shell's opacity at `frame`, 1 before `at`, falling linearly to `floor`
 * (15% by default) over `dur` frames (0.5 s at 30 fps), and back to 1 over `dur` from `end` when given. */
export function xrayOpacity(frame: number, at: number, dur = 15, floor = 0.15, end?: number): number {
  const k = accentK(frame, at, dur, end);
  return 1 - (1 - floor) * k;
}
