// Pure timing and geometry for the 2026-12-27 study-rule pieces (Studied8.tsx How Tech Works, Studied9.tsx Kaise
// Chalta Hai, Studied10.tsx Body Opened Up): functions of the frame only, so the same script draws the same video and
// the tests can pin them down. 30 fps throughout.
import { Easing } from "remotion";
import type { CamKey } from "./Camera3D";
import { clamp01, cue, lerp, type V3 } from "./core";

const back = Easing.out(Easing.back(1.6));

// ---------------------------------------------------------------- How Tech Works

/** A physics fail, exaggerated (rule failure-mode-demonstration): on `at` the vehicle without its part pitches
 * nose-up and flips over in `dur` frames, lifting then dropping to the floor, with a red warning from `at` and a
 * shake when it lands. `roll` instead of a flip tumbles it sideways. */
export function failFlipState(frame: number, at: number, dur = 24, kind: "flip" | "roll" = "flip"): { pitch: number; roll: number; lift: number; slide: number; shake: number; red: number } {
  if (frame < at) return { pitch: 0, roll: 0, lift: 0, slide: 0, shake: 0, red: 0 };
  const t = clamp01((frame - at) / dur);
  const k = Easing.in(Easing.quad)(t);
  const turn = Math.PI * k;
  const lift = Math.sin(Math.PI * t) * 0.9;
  const land = frame - at - dur;
  const shake = land >= 0 && land < 10 ? Math.sin(land * 2.4) * 0.06 * (1 - land / 10) : 0;
  return { pitch: kind === "flip" ? turn : 0, roll: kind === "roll" ? turn : 0, lift, slide: 0.8 * k, shake, red: Math.min(1, (frame - at) / 4) };
}

/** One step of a modular build (rule step-by-step-assembly): the part drops in on its `at` word (12 frames, a small
 * overshoot). With a `failAt` before it, the build so far shudders red from there until the part lands, then a green
 * flash on the landing says it works. */
export function buildStep(frame: number, at: number, failAt?: number): { k: number; seen: boolean; fail: number; ok: number } {
  const k = cue(frame, at, 12, back);
  const fail = failAt !== undefined && frame >= failAt && frame < at + 4 ? 1 : 0;
  const land = frame - at - 12;
  const ok = failAt !== undefined && land >= 0 && land < 14 ? 1 - land / 14 : 0;
  return { k, seen: frame >= at, fail, ok };
}

/** A clean render inset (rule 3d-explanation-cutaway): scales in on `at` with a little overshoot over 8 frames and
 * out over 6 frames from `end`. 0 = gone. */
export function insetState(frame: number, at: number, end?: number): number {
  const k = cue(frame, at, 8, back);
  if (end === undefined) return k;
  return frame >= end ? Math.max(0, k * (1 - (frame - end) / 6)) : k;
}

/** A transparent housing (rule transparent-cutaway-demo): the shell goes from solid to `clear` opacity over 14 frames
 * from `at`. */
export function housingAlpha(frame: number, at: number, clear = 0.18): number {
  return lerp(1, clear, cue(frame, at, 14));
}

/** The top-down camera of a transparent-housing demo: straight above `center` (`height` up), a tiny offset so the
 * look-at is defined, and a slow push of `push` over `span` frames. */
export function topDownKeys(f0: number, center: V3, height = 6, span = 120, push = 0.12, fov = 32): CamKey[] {
  const pos = (h: number): V3 => [center[0], center[1] + h, center[2] + 0.001 + h * 0.04];
  return [
    { f: f0, pos: pos(height), look: center, fov },
    { f: f0 + span, pos: pos(height * (1 - push)), look: center, fov, ease: Easing.linear },
  ];
}

/** Red accent (rule accent-color-isolated-addition): how red the new part is: full from `at` for `hold` frames, then
 * it blends back into its own metal over `blend` frames. Before `at` it isn't there (-1). */
export function accentMix(frame: number, at: number, hold = 45, blend = 20): number {
  if (frame < at) return -1;
  return 1 - clamp01((frame - at - hold) / blend);
}

/** Slow motion (rule functional-slow-motion-inspection): the mechanism's own frame. Real time until `from`, then
 * `rate` (0.4x) after it; pass the result as `f` to the pieces that move the mechanism. */
export function slowTime(frame: number, from: number, rate = 0.4): number {
  return frame <= from ? frame : from + (frame - from) * rate;
}

/** The slow orbit around a chain reaction: from `f0` to `f1` the camera swings `sweep` degrees (default 45) round
 * `look` at radius `r` and height `y` above it, starting at `angle` degrees (0 = in front, on +z). */
export function chainOrbitKeys(f0: number, f1: number, look: V3, r = 4, y = 1.2, angle = -20, sweep = 45, fov = 34): CamKey[] {
  const at = (deg: number): V3 => {
    const a = (deg * Math.PI) / 180;
    return [look[0] + Math.sin(a) * r, look[1] + y, look[2] + Math.cos(a) * r];
  };
  const keys: CamKey[] = [{ f: f0, pos: at(angle), look, fov }];
  const steps = 3;
  for (let i = 1; i <= steps; i++) keys.push({ f: Math.round(f0 + ((f1 - f0) * i) / steps), pos: at(angle + (sweep * i) / steps), look, fov, orbit: true, ease: i === 1 ? Easing.in(Easing.sin) : i === steps ? Easing.out(Easing.sin) : Easing.linear });
  return keys;
}

/** Where along a chain of linkages (`n` points) the energy is at time `t` (in the mechanism's slowed frames): the
 * index of the segment and the fraction along it, from `start`, `per` frames a link. Past the end it rests at the
 * last point. */
export function chainAt(t: number, start: number, n: number, per = 8): { seg: number; k: number; done: boolean } {
  if (n < 2) return { seg: 0, k: 0, done: true };
  const x = (t - start) / per;
  if (x < 0) return { seg: -1, k: 0, done: false };
  if (x >= n - 1) return { seg: n - 2, k: 1, done: true };
  return { seg: Math.floor(x), k: x - Math.floor(x), done: false };
}

/** Slots of a radial array (rule mechanical-assembly-cascading-clones): `count` places on an arc of `radius` from
 * `a0` to `a1` degrees (0 = +z, toward the camera; the arc lies in the x-z plane), each with the yaw that faces the
 * centre outward. */
export function radialSlots(count: number, radius: number, a0 = -70, a1 = 70): { at: V3; yaw: number }[] {
  return Array.from({ length: count }, (_, i) => {
    const deg = count === 1 ? (a0 + a1) / 2 : a0 + ((a1 - a0) * i) / (count - 1);
    const a = (deg * Math.PI) / 180;
    return { at: [Math.sin(a) * radius, 0, Math.cos(a) * radius] as V3, yaw: a };
  });
}

/** Each clone's pop-in: clone `i` (0 = the original, always there) leaves the centre `stagger` frames after the one
 * before it (0.05 s = 1.5 frames) from `start` and travels out to its slot over `travel` frames. */
export function cloneState(frame: number, start: number, i: number, stagger = 1.5, travel = 10): { k: number; seen: boolean } {
  if (i === 0) return { k: 1, seen: true };
  const t0 = start + i * stagger;
  return { k: cue(frame, t0, travel, Easing.out(Easing.cubic)), seen: frame >= t0 };
}

// ---------------------------------------------------------------- Kaise Chalta Hai

/** A misconception split (rule misconception-comparison-split): the myth side gets its red cross drawn on `at`
 * (8 frames) and dims; the fact side lights with a green tick on `factAt`. */
export function mythState(frame: number, at: number, factAt: number): { cross: number; dim: number; tick: number; lift: number } {
  return { cross: cue(frame, at, 8), dim: 0.45 * cue(frame, at + 6, 12), tick: cue(frame, factAt, 8), lift: 0.15 * cue(frame, factAt, 12, back) };
}

/** The drill that cannot get through (the myth side): it spins down onto the top of the solid from `at` and stalls
 * there with a judder once it touches (`touch` frames later). */
export function drillState(frame: number, at: number, touch = 14): { down: number; spin: number; judder: number } {
  const down = cue(frame, at, touch, Easing.in(Easing.quad));
  const since = frame - at - touch;
  return { down, spin: frame < at ? 0 : (frame - at) * 0.5, judder: since >= 0 ? Math.sin(since * 3.1) * 0.02 : 0 };
}

export type ScaleStop = { t: number; look: V3; dist: number; fov?: number; dir?: V3 };

/** Progressive scale reduction (rule process-scale-reduction-sequence): a hard cut on each stop's word to a camera
 * `dist` from its look point (along `dir`, default up-front), each stop closer than the one before; between cuts a
 * slow push of 8% keeps it alive. Stops whose distance is not smaller than the last are clamped to 60% of it. */
export function scaleDownKeys(stops: ScaleStop[]): CamKey[] {
  const keys: CamKey[] = [];
  let last = Infinity;
  stops.forEach((s, i) => {
    const dist = s.dist < last ? s.dist : last * 0.6;
    last = dist;
    const d = s.dir ?? [0, 0.45, 1];
    const l = Math.hypot(d[0], d[1], d[2]) || 1;
    const pos = (m: number): V3 => [s.look[0] + (d[0] / l) * dist * m, s.look[1] + (d[1] / l) * dist * m, s.look[2] + (d[2] / l) * dist * m];
    const fov = s.fov ?? 34;
    keys.push({ f: s.t, pos: pos(1), look: s.look, fov, cut: i > 0 });
    const next = stops[i + 1]?.t ?? s.t + 90;
    keys.push({ f: next - 1, pos: pos(0.92), look: s.look, fov, ease: Easing.linear });
  });
  return keys;
}

/** The zoom punch inside the film strip (rule film-strip-overlay): from `at` the picture jumps to `peak` in 5 frames
 * and settles to `rest` over 12. */
export function punchScale(frame: number, at: number, peak = 1.16, rest = 1.08): number {
  if (frame < at) return 1;
  const t = frame - at;
  if (t < 5) return lerp(1, peak, Easing.out(Easing.cubic)(t / 5));
  return lerp(peak, rest, cue(t, 5, 12));
}

/** How far the sprockets have run: the strip creeps up `speed` px a frame, wrapped to the hole pitch. */
export function sprocketOffset(frame: number, pitch: number, speed = 3): number {
  return ((frame * speed) % pitch + pitch) % pitch;
}

/** A grid of `n` slots (rule probability-grid-array), `cols` across, `gap` apart, centred on the origin in the x-y
 * plane, row by row from the top left. */
export function gridSlots(n: number, cols = 3, gap = 1.4): V3[] {
  const rows = Math.ceil(n / cols);
  return Array.from({ length: n }, (_, i) => {
    const c = i % cols, r = Math.floor(i / cols);
    return [(c - (cols - 1) / 2) * gap, ((rows - 1) / 2 - r) * gap, 0] as V3;
  });
}

/** Each grid item: it shrinks from the one big asset into its slot from `start` (12 frames, item `i` 2 frames after
 * the one before), and on `pickAt` the winner lifts and glows while the rest dim. */
export function gridState(frame: number, start: number, i: number, winner: number, pickAt: number): { k: number; win: number; dim: number } {
  const k = cue(frame, start + i * 2, 12, Easing.out(Easing.cubic));
  const p = cue(frame, pickAt, 10, back);
  return i === winner ? { k, win: p, dim: 0 } : { k, win: 0, dim: 0.6 * cue(frame, pickAt, 10) };
}

export type Barrier = { step: number; fail: number; fix: number };

/** Sequential barrier escalation (rule stepwise-problem-solution): which stage is on screen and its phase. Each
 * stage shows its step on `step`, fails on `fail`, gets its countermeasure on `fix`; the next stage starts on its own
 * `step`. Phase is "before" until the first step. */
export function barrierPhase(frame: number, stages: Barrier[]): { i: number; phase: "before" | "step" | "fail" | "fix"; since: number } {
  let out: { i: number; phase: "before" | "step" | "fail" | "fix"; since: number } = { i: -1, phase: "before", since: 0 };
  stages.forEach((s, i) => {
    if (frame >= s.step) out = { i, phase: "step", since: frame - s.step };
    if (frame >= s.fail) out = { i, phase: "fail", since: frame - s.fail };
    if (frame >= s.fix) out = { i, phase: "fix", since: frame - s.fix };
  });
  return out;
}

/** Slosh (rule cutaway-fluid-visualization): the liquid surface's tilt in radians after a stop or a turn on `at`:
 * a kick to `max` that rings down with `period` frames and decays by `decay` a second. Positive tips the liquid
 * forward. Before `at`: level. */
export function sloshAngle(frame: number, at: number, max = 0.35, period = 34, decay = 0.9): number {
  if (frame < at) return 0;
  const t = (frame - at) / 30;
  const rise = clamp01((frame - at) / 6);
  return max * rise * Math.exp(-decay * t) * Math.cos((2 * Math.PI * Math.max(0, frame - at - 6)) / period);
}

// ---------------------------------------------------------------- Body Opened Up

/** Particles along a pathway (rule fluid-pathway-simulation): where particle `i` of `n` is (0..1 along the path) at
 * `frame`, flowing from `start` and taking `dur` frames (3 s) for the whole path, spaced evenly behind each other;
 * -1 when it hasn't entered yet. Once the first reaches the end the flow keeps cycling. */
export function flowParam(frame: number, start: number, i: number, n: number, dur = 90): number {
  const t = (frame - start) / dur - i / n;
  if (t < 0) return -1;
  return t - Math.floor(t);
}

/** The switch to line art (rule doodle-diagram-shift): 0 colour, 1 line art; snaps over 3 frames on `at`, and back
 * over 3 frames on `end`. */
export function sketchMix(frame: number, at: number, end?: number): number {
  const k = clamp01((frame - at) / 3);
  return end === undefined ? k : k * (1 - clamp01((frame - end) / 3));
}

/** Skin to x-ray (rule skin-xray-reveal): the skin fades from 1 to 0 over `dur` frames from `at` while the
 * skeleton beneath scales up from 0.9 to 1 and its x-ray glow rises. */
export function xrayState(frame: number, at: number, dur = 24): { skin: number; inner: number; scale: number; glow: number } {
  const k = cue(frame, at, dur);
  return { skin: 1 - k, inner: Math.min(1, 0.25 + k), scale: lerp(0.9, 1, cue(frame, at, dur + 6, Easing.out(Easing.cubic))), glow: k };
}

/** The day marker (rule day-marker-interval): there in full on the cut `at` (80% opacity), held `hold` frames
 * (1.2 s), then gone over 4 frames. */
export function dayAlpha(frame: number, at: number, hold = 36, opacity = 0.8): number {
  if (frame < at) return 0;
  const t = frame - at;
  if (t < hold) return opacity;
  return opacity * Math.max(0, 1 - (t - hold) / 4);
}

/** The arrow between two halves (rule split-before-after-arrow): its shaft draws left to right over `dur` frames
 * from `at`, the head pops when the shaft arrives, and it pulses gently after. */
export function arrowDraw(frame: number, at: number, dur = 10): { shaft: number; head: number; pulse: number } {
  const shaft = cue(frame, at, dur, Easing.out(Easing.cubic));
  const head = cue(frame, at + dur - 2, 6, back);
  const pulse = frame >= at + dur + 4 ? 0.5 + 0.5 * Math.sin((frame - at - dur - 4) / 6) : 0;
  return { shaft, head, pulse };
}

/** The microsleep blackout (rule vignette-blackout-drift): over `dur` frames (15) from `at` the clear hole of the
 * vignette shrinks from `open` to `close` (percent of the frame's half-diagonal) and the picture defocuses to `blur`
 * px; from `wake` it snaps back over 4 frames. */
export function blackoutState(frame: number, at: number, dur = 15, wake?: number, open = 120, close = 8, blur = 10): { hole: number; blur: number } {
  let k = cue(frame, at, dur, Easing.in(Easing.quad));
  if (wake !== undefined && frame >= wake) k *= 1 - clamp01((frame - wake) / 4);
  return { hole: lerp(open, close, k), blur: blur * k };
}

// ---------------------------------------------------------------- Kaise Chalta Hai, 2026-12-28

/** A shell swap (rule model-material-morph): on `at` a white glow flashes over the model in `dur` frames, peaking at the
 * middle, where the old variant gives way to the new one (`to` true from then on); sparks fly out over `dur * 2`. */
export function swapState(frame: number, at: number, dur = 8): { to: boolean; white: number; spark: number } {
  const half = dur / 2;
  const d = frame - at;
  const white = d < 0 || d > dur ? 0 : 1 - Math.abs(d - half) / half;
  return { to: d >= half, white, spark: d < 0 ? 0 : clamp01(d / (dur * 2)) };
}
