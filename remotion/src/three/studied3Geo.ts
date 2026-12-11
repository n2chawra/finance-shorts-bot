// Pure helpers for the 2026-12-11 study-rule pieces (Studied3.tsx): tints, drops, threats, the ground section and
// the word-timed depth and threat cameras, as functions of the frame. Tested in remotion/test/studied3.test.ts.
import { Easing } from "remotion";
import type { CamKey } from "./Camera3D";
import { clamp01, lerp, type V3 } from "./core";

/** How strong the green solution tint is at `frame`: up over `fade` frames from `at`, held for `hold` frames
 * (1.5 s at 30 fps, counted from `at`), back to 0 over `fade`. */
export function greenK(frame: number, at: number, hold = 45, fade = 6): number {
  const up = clamp01((frame - at) / Math.max(1, fade));
  const down = clamp01((frame - (at + hold - fade)) / Math.max(1, fade));
  return Math.min(up, 1 - down);
}

/** Height above its place of a part dropping in on `at`: hangs `height` up (unseen: `shown` false) before its
 * word, falls in `dur` frames (ease in, like gravity), then one small bounce of 6% over 8 frames. */
export function dropY(frame: number, at: number, height: number, dur = 12): { y: number; shown: boolean; landed: number } {
  if (frame < at) return { y: height, shown: false, landed: 0 };
  const t = clamp01((frame - at) / Math.max(1, dur));
  if (t < 1) return { y: height * (1 - Easing.in(Easing.quad)(t)), shown: true, landed: 0 };
  const s = frame - at - dur;
  const bounce = s < 8 ? height * 0.06 * Math.sin((s / 8) * Math.PI) : 0;
  return { y: bounce, shown: true, landed: clamp01(1 - s / 10) };
}

/** A threat's state at `frame`: `t` its travel 0..1 from `at` to impact (`dur` frames), `flash` the impact flash
 * 1 → 0 over 12 frames after it, `on` whether the threat itself is still drawn. */
export function threatState(frame: number, at: number, dur = 24): { t: number; flash: number; on: boolean } {
  const t = clamp01((frame - at) / Math.max(1, dur));
  const since = frame - at - dur;
  return { t: Easing.in(Easing.quad)(t), flash: since >= 0 ? clamp01(1 - since / 12) : 0, on: frame >= at && since < 0 };
}

/** A fallback schedule for the escalating loop when the line gives no word moments: round i's threat at
 * `start + 2·i·every`, its upgrade `every` frames later (3 s at 30 fps), so threat and upgrade alternate. */
export function escalation(start: number, n: number, every = 90): { at: number; fixAt: number }[] {
  return Array.from({ length: Math.max(0, n) }, (_, i) => ({ at: start + 2 * i * every, fixAt: start + (2 * i + 1) * every }));
}

/** A dimension line's progress: `draw` the line growing out from its middle to both ends over 8 frames from
 * `at`, `pop` the arrowheads' scale (overshoots to 1.25 then settles to 1 by frame at+14). */
export function dimensionState(frame: number, at: number, end?: number): { draw: number; pop: number; alpha: number } {
  const draw = Easing.out(Easing.cubic)(clamp01((frame - at) / 8));
  const s = clamp01((frame - at - 4) / 10);
  const pop = s <= 0 ? 0 : s < 0.5 ? lerp(0, 1.25, s / 0.5) : lerp(1.25, 1, (s - 0.5) / 0.5);
  const alpha = end === undefined ? 1 : 1 - clamp01((frame - end) / 8);
  return { draw, pop, alpha };
}

export type SectionBox = { pos: V3; size: V3; layer: number };

/** The soil boxes of a ground cross-section `w` wide and `d` deep (cut face at z = 0, soil behind it), ground at
 * y = 0, `layers` the strata's bottom depths (positive, top down). `pit` [x0, x1, yTop, yBottom] (y negative) is
 * the dug-out room: soil beside it is full depth, behind it the soil starts `pitDepth` back. Pure; tested. */
export function sectionBlocks(w: number, d: number, layers: number[], pit?: [number, number, number, number], pitDepth = 1.2): SectionBox[] {
  const out: SectionBox[] = [];
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, layer: number) => {
    if (x1 - x0 > 1e-6 && y1 - y0 > 1e-6 && z1 - z0 > 1e-6) out.push({ pos: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], layer });
  };
  let top = 0;
  layers.forEach((depth, i) => {
    const y1 = top, y0 = -depth;
    top = -depth;
    if (!pit) return box(-w / 2, w / 2, y0, y1, -d, 0, i);
    const [px0, px1, pTop, pBot] = pit;
    const a = Math.max(y0, pBot), b = Math.min(y1, pTop);   // the part of this layer level with the pit
    if (b <= a) return box(-w / 2, w / 2, y0, y1, -d, 0, i);
    box(-w / 2, px0, y0, y1, -d, 0, i);   // whole-layer columns beside the pit: fewer seams on the cut face
    box(px1, w / 2, y0, y1, -d, 0, i);
    box(px0, px1, b, y1, -d, 0, i);
    box(px0, px1, y0, a, -d, 0, i);
    box(px0, px1, a, b, -d, -pitDepth, i);
  });
  return out;
}

const PARK = 24;
const along = (look: V3, dir: V3, dist: number): V3 => {
  const l = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  return [look[0] + (dir[0] / l) * dist, look[1] + (dir[1] / l) * dist, look[2] + (dir[2] / l) * dist];
};

/** Cross-section depth zoom: on each stop's word (`f`, from the beat's moments) the camera glides in PARK
 * frames to look at `look` from `d` away along `dir`, then parks until the next word. Stops going down and closer
 * push past the cut face into the ground; a stop further away is a pull back (the zoom reveal). Camera3D keys. */
export function depthZoom(stops: { f: number; look: V3; d: number }[], dir: V3 = [0, 0.3, 1], fov = 38, glide = PARK): CamKey[] {
  const keys: CamKey[] = [];
  [...stops].sort((a, b) => a.f - b.f).forEach((s, i) => {
    const pose = { pos: along(s.look, dir, s.d), look: s.look, fov };
    if (i === 0) { keys.push({ f: 0, ...pose }); if (s.f > 0) keys.push({ f: s.f, ...pose }); return; }
    const prev = keys[keys.length - 1]!;
    const f0 = Math.max(s.f, prev.f + 1);
    keys.push({ f: f0, pos: prev.pos, look: prev.look, fov: prev.fov });
    keys.push({ f: f0 + glide, ...pose, ease: Easing.inOut(Easing.cubic) });
  });
  return keys;
}

/** Problem → solution vertical pan: the camera frames `under` (the underground response), on `up` (the word
 * naming the threat) pans up to `sky`, holds, and on `down` (the response's word) pans back down to `under`.
 * Position and look move together (a pedestal), `d` away along `dir`. Camera3D keys. */
export function threatPan(up: number, down: number, under: V3, sky: V3, d: number, dir: V3 = [0, 0.15, 1], fov = 38, glide = 20): CamKey[] {
  const at = (look: V3) => ({ pos: along(look, dir, d), look, fov });
  const f1 = Math.max(up + glide + 1, down);
  return [
    { f: 0, ...at(under) },
    { f: up, ...at(under) },
    { f: up + glide, ...at(sky), ease: Easing.inOut(Easing.cubic) },
    { f: f1, ...at(sky) },
    { f: f1 + glide, ...at(under), ease: Easing.inOut(Easing.cubic) },
  ];
}
