// Pure timing and geometry for the 2026-12-21 study-rule pieces (Studied5.tsx): functions of the frame only, so
// the same script draws the same video and the tests can pin them down.
import { clamp01, type V3 } from "./core";

const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
/** a snap past the end and back (the lid "clacks" open) */
const easeBack = (x: number) => {
  const t = clamp01(x), c = 1.7;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};

export type Axis = "x" | "y" | "z";
const AX: Record<Axis, V3> = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

/** Exploded assembly: how far part `i` of `n` has slid out (0 assembled, 1 at its slot), over `dur` frames from its
 * own word `at`, folding back from `back`. */
export function explodeK(frame: number, at: number, dur = 15, back?: number): number {
  const out = easeOut((frame - at) / dur);
  const home = back === undefined ? 0 : easeOut((frame - back) / dur);
  return Math.max(0, out - home);
}

/** The part's exploded slot on the axial grid: parts spread evenly about the middle along `axis`, `gap` apart
 * (one part alone slides `gap` along the axis). */
export function explodeSlot(i: number, n: number, gap: number, axis: Axis = "y"): V3 {
  const s = n <= 1 ? gap : (i - (n - 1) / 2) * gap;
  const a = AX[axis];
  return [a[0] * s + 0, a[1] * s + 0, a[2] * s + 0];   // + 0: no -0 on the still axes
}

export type FailureState = {
  /** striker travel, 0 at its start to 1 on the part */
  strike: number;
  /** frames since the hit, or -1 before it */
  since: number;
  /** camera-free shake of the whole piece, in scene units */
  shake: V3;
  /** the dust cloud: radius scale and opacity */
  dust: { r: number; alpha: number };
  /** the white hit flash */
  flash: number;
};

/** Exaggerated mechanical failure: the striker travels for `approach` frames and lands exactly on the word `at`;
 * then a short decaying shake, a flash, and a dust cloud that grows and thins out over `settle` frames. */
export function failureState(frame: number, at: number, approach = 10, settle = 45, amp = 0.12): FailureState {
  const strike = approach <= 0 ? (frame >= at ? 1 : 0) : clamp01((frame - (at - approach)) / approach) ** 2;
  if (frame < at) return { strike, since: -1, shake: [0, 0, 0], dust: { r: 0, alpha: 0 }, flash: 0 };
  const since = frame - at;
  const decay = Math.max(0, 1 - since / 18);
  const shake: V3 = decay === 0 ? [0, 0, 0] : [amp * decay * Math.sin(since * 2.3), amp * 0.6 * decay * Math.sin(since * 3.1 + 1), 0];
  const d = clamp01(since / settle);
  return { strike: 1, since, shake, dust: { r: 0.3 + 1.7 * easeOut(d), alpha: since >= settle ? 0 : 0.75 * (1 - d) }, flash: clamp01(1 - since / 5) };
}

/** Where a broken fragment is `since` frames after the hit: thrown along `vel` (units a frame), pulled down by
 * `g`, stopped on the floor `floorY` (relative to its start); it keeps spinning only while it flies. */
export function fragmentAt(since: number, vel: V3, g = 0.012, floorY = -1.2, spin = 0.12): { pos: V3; rot: number } {
  if (since <= 0) return { pos: [0, 0, 0], rot: 0 };
  // the frame it lands: vel.y·t - g·t²/2 = floorY
  const land = (vel[1] + Math.sqrt(vel[1] * vel[1] - 2 * g * floorY)) / g;
  const t = Math.min(since, land);
  return { pos: [vel[0] * t, vel[1] * t - 0.5 * g * t * t, vel[2] * t], rot: spin * t };
}

/** Cutaway lid: the hinge angle (radians) `dur` frames after the word `at`, snapping a touch past `open` and back. */
export function lidAngle(frame: number, at: number, open = 1.9, dur = 12): number {
  return frame < at ? 0 : open * easeBack((frame - at) / dur);
}

/** The particles inside: `n` points circling a box `size` ([w, h, d]) at their own deterministic radius, height and
 * speed, so the inside reads as a living flow. `seed` changes the pattern. */
export function insideParticles(frame: number, n: number, size: V3, speed = 1, seed = 1): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < n; i++) {
    const h = (k: number) => {
      const x = Math.sin((i + 1) * 12.9898 * k + seed * 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    const r = 0.2 + 0.75 * h(1), y = h(2) - 0.5, w = (0.03 + 0.05 * h(3)) * speed, a0 = h(4) * Math.PI * 2;
    const a = a0 + frame * w;
    out.push([(size[0] / 2) * r * Math.cos(a), size[1] * y * 0.9, (size[2] / 2) * r * Math.sin(a)]);
  }
  return out;
}
