// Shared pieces for v-20270101-92 (an ice dam: the house's own heat melts the roof's snow and the cold eave freezes it):
// the camera and the flash on a cut.
import React from "react";
import { Easing, interpolate } from "remotion";
import { MAX_ZOOM, View } from "../../flat/kit";
import type { Motion } from "../../flat/kit";
import { I } from "../../flat/home/icedam";

/** the woman in the bedroom (Hook, Dry): feet, size */
export const WOMAN = { x: I.streak - 175, y: I.floor + 40, s: 175 } as const;
export const womanLook = { top: "#7a5fb0", pants: "#3a3550", hair: "long", hairColor: "#5a3a2a", outfit: "shirt" } as const;
/** where the camera is when Hook ends: close on her hand on the wet wall */
export const HOOK_END = { z: 2.6, cx: I.streak - 40, cy: 1060 };


export type Key = { f: number; z: number; cx: number; cy: number };
/** A camera that eases to each key over `dur` frames from the key's frame, and drifts a hair in between. */
export function cam(m: Motion, keys: Key[], dur0 = 24): { zoom: number; cx: number; cy: number } {
  const dur = Math.max(24, dur0);
  const ease = Easing.inOut(Easing.sin);   // a gentle in-out: the lowest peak speed for the distance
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
/** The camera as a View: past the kit's zoom ceiling the place itself is drawn bigger about the camera's centre (a
 * close-up drawn big, for a subject that stays whole in the frame: a hand on the wall, the window, one drop). */
export const Shot: React.FC<{ c: { zoom: number; cx: number; cy: number }; children: React.ReactNode }> = ({ c, children }) => {
  const z = Math.min(c.zoom, MAX_ZOOM), k = c.zoom / z;
  return (
    <View zoom={z} cx={c.cx} cy={c.cy}>
      <g transform={`translate(${c.cx} ${c.cy}) scale(${k}) translate(${-c.cx} ${-c.cy})`}>{children}</g>
    </View>
  );
};
const props = { cam, flash, Shot };
export default props;
