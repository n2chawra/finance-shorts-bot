// The pure poses of the study-rule pieces in Studied.tsx, apart from the kit so tests import them without fonts.
import { Easing } from "remotion";
import { clamp01, cue, lerp, rnd, type V3 } from "./core";

/** Height offset of layer `i` of `n` at `frame`: spread apart (bottom layer lowest gap, top highest) until its
 * drop frame, then a quick fall with a small bounce onto its place. Pure; tested. */
export function stackOffset(i: number, frame: number, at: number, spread: number, dur = 12): number {
  const up = spread * (i + 1);
  if (frame <= at) return up;
  const t = clamp01((frame - at) / dur);
  const fall = up * (1 - Easing.in(Easing.quad)(t));
  const bounce = t >= 1 ? spread * 0.08 * Math.max(0, Math.sin(((frame - at - dur) / 8) * Math.PI)) * Math.max(0, 1 - (frame - at - dur) / 8) : 0;
  return fall + bounce;
}

/** Where the liquid and vapour particles of a vapor chamber are at `frame`: liquid creeps along the wick on
 * the floor from the cool end to the hot spot; at the hot spot it boils into vapour that rises, streams along
 * the ceiling back to the cool end and condenses down the wall. Seeded, deterministic. Pure; tested. */
export function chamberParticles(frame: number, n: number, size: V3, hotX: number, seed = "vc", speed = 1): { liquid: V3[]; vapour: V3[] } {
  const [w, h, d] = size;
  const liquid: V3[] = [], vapour: V3[] = [];
  const cool = hotX >= 0 ? -w / 2 + 0.1 : w / 2 - 0.1;
  for (let i = 0; i < n; i++) {
    const u = (rnd(seed, i) + frame * 0.006 * speed * (0.7 + 0.6 * rnd(seed, i + 999))) % 1;   // 0..1 round the loop
    const z = (rnd(seed, i + 77) - 0.5) * d * 0.8;
    if (u < 0.45) {   // liquid along the floor (the wick), cool end → hot spot
      const x = lerp(cool, hotX, u / 0.45);
      liquid.push([x, -h / 2 + 0.06 + 0.04 * rnd(seed, i + 5), z]);
    } else if (u < 0.6) {   // boiling: rises at the hot spot
      const t = (u - 0.45) / 0.15;
      vapour.push([hotX + (rnd(seed, i + 3) - 0.5) * 0.3, lerp(-h / 2 + 0.1, h / 2 - 0.08, t), z]);
    } else if (u < 0.88) {   // streams along the ceiling to the cool end
      const t = (u - 0.6) / 0.28;
      vapour.push([lerp(hotX, cool, t), h / 2 - 0.08 - 0.05 * rnd(seed, i + 9), z]);
    } else {   // condenses and runs down the cool wall
      const t = (u - 0.88) / 0.12;
      liquid.push([cool, lerp(h / 2 - 0.1, -h / 2 + 0.08, t), z]);
    }
  }
  return { liquid, vapour };
}

/** The phases of a problem → fix beat at `frame`: `shake` (the simple version failing), `red` (its warning
 * tint), `morph` (0 = the simple model, 1 = the fixed design) and `pop` (the fix's landing). Pure; tested. */
export function problemFixState(frame: number, failAt: number, fixAt: number, morphDur = 18): { shake: number; red: number; morph: number; pop: number } {
  const failing = frame >= failAt && frame < fixAt;
  const age = frame - failAt;
  const shake = failing ? Math.sin(age * 1.9) * 0.05 * Math.max(0.25, 1 - age / 30) : 0;
  const red = failing ? clamp01(age / 6) : clamp01(1 - (frame - fixAt) / 8) * (frame >= fixAt ? 1 : 0);
  const morph = cue(frame, fixAt, morphDur, Easing.inOut(Easing.cubic));
  const p = frame - fixAt - morphDur * 0.6;
  const pop = p > 0 && p < 14 ? Math.sin((p / 14) * Math.PI) : 0;
  return { shake, red, morph, pop };
}
