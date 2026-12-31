// Shared pieces for v-20270101-91 (frost heave: ice sheets growing in the dirt lift porch steps and fence posts):
// the camera and the flash on a cut.
import React from "react";
import { Easing, interpolate } from "remotion";
import { MAX_ZOOM, View, type Motion } from "../../flat/kit";

export type Key = { f: number; z: number; cx: number; cy: number };
/** A camera that eases to each key over `dur` frames from the key's frame, and drifts a hair in between. */
export function cam(m: Motion, keys: Key[], dur0 = 24): { zoom: number; cx: number; cy: number } {
  const dur = Math.max(16, dur0);
  const ease = Easing.bezier(0.45, 0, 0.25, 1);
  const ks = [...keys].sort((a, b) => a.f - b.f);
  let cur = ks[0]!;
  let z = cur.z, cx = cur.cx, cy = cur.cy;
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!;
    if (m.t < k.f) break;
    const q = interpolate(m.t, [k.f, k.f + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
    z = cur.z + (k.z - cur.z) * q; cx = cur.cx + (k.cx - cur.cx) * q; cy = cur.cy + (k.cy - cur.cy) * q;
    cur = { f: k.f, z, cx, cy };
  }
  return { zoom: z + 0.006 * Math.sin(m.t / 50), cx: cx + 6 * Math.sin(m.t / 70), cy: cy + 4 * Math.cos(m.t / 60) };
}
/** a white flash on a cut, `w` frames wide */
export const flash = (t: number, at: number, w = 4): number => Math.max(0, 1 - Math.abs(t - at) / w);
/** how far the steps stand off the walk when the hook ends (the next beat carries on from it) */
export const HOOK_LIFT = 54;
export const UNDER_LIFT = 68;
/** The camera for a close shot: the kit's View up to its ceiling, and past it the place itself drawn bigger around the
 * same centre (a close-up drawn big in the place, the subject kept whole in frame). */
export const Shot: React.FC<{ c: { zoom: number; cx: number; cy: number }; children: React.ReactNode }> = ({ c, children }) => {
  const z = Math.min(c.zoom, MAX_ZOOM), k = c.zoom / z;
  return (
    <View zoom={z} cx={c.cx} cy={c.cy}>
      <g transform={`translate(${c.cx} ${c.cy}) scale(${k}) translate(${-c.cx} ${-c.cy})`}>{children}</g>
    </View>
  );
};
const props = { cam, flash, Shot, HOOK_LIFT, UNDER_LIFT };
export default props;
