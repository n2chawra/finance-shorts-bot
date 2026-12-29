// Shared helpers for v-20261230-91 (the sump pit on a rainy night): the camera keyed on words, a cut flash.
import { interpolate } from "remotion";
import { EASE, type Motion } from "../../flat/kit";

export type Key = { f: number; z: number; cx: number; cy: number };

/** a camera that eases between keys (each starting on its frame), with a slight drift so it never stands still */
export function cam(m: Motion, keys: Key[], dur0 = 22): { zoom: number; cx: number; cy: number } {
  const dur = Math.max(18, dur0);
  const ks = [...keys].sort((a, b) => a.f - b.f);
  let cur = ks[0]!;
  let z = cur.z, cx = cur.cx, cy = cur.cy;
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!;
    if (m.t < k.f) break;
    const q = interpolate(m.t, [k.f, k.f + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
    z = cur.z + (k.z - cur.z) * q; cx = cur.cx + (k.cx - cur.cx) * q; cy = cur.cy + (k.cy - cur.cy) * q;
    cur = { f: k.f, z, cx, cy };
  }
  return { zoom: z + 0.006 * Math.sin(m.t / 47), cx: cx + 6 * Math.sin(m.t / 61), cy: cy + 5 * Math.cos(m.t / 53) };
}

/** a white flash centred on frame `c` */
const props = { cam: (m: Motion, keys: Key[], dur0?: number) => cam(m, keys, dur0) };
export default props;

export const flash = (t: number, c: number, w = 5): number => Math.max(0, 1 - Math.abs(t - c) / w) * 0.7;
