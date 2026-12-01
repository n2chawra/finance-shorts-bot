// Shared bits for v-20261202-21 (how a container ship keeps its stacks from sliding): backdrops, an eased 0..1 cue,
// the ship's roll on the swell and the deck stack used by the close beats.
import React from "react";
import { Easing } from "remotion";
import { BOX, BOX_COLORS, Container, cue, shipBoxes, type V3 } from "../../three/index";

export const NIGHT = { top: "#0b1630", bottom: "#02040a", glow: "rgba(90,140,255,0.12)" };
export const DUSK = { top: "#2a2346", bottom: "#07070f", glow: "rgba(255,150,90,0.16)" };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
/** The ship's roll (radians) on frame f: a slow swell. */
export const roll = (f: number, amp = 0.09) => amp * Math.sin(f / 38);
export const SHIP_L = 24;
export const SHIP = shipBoxes(SHIP_L, 9, "irina");
/** The top box of the outer row in the middle bay: the "one" the hook asks about. */
export function topOuter(): { i: number; p: V3 } {
  const mid = Math.floor(Math.max(...SHIP.boxes.map((b) => b.bay)) * 0.45);
  let best = -1;
  SHIP.boxes.forEach((b, i) => {
    if (b.bay !== mid) return;
    if (best < 0) { best = i; return; }
    const c = SHIP.boxes[best]!;
    if (b.p[2] > c.p[2] + 1e-6 || (Math.abs(b.p[2] - c.p[2]) < 1e-6 && b.tier > c.tier)) best = i;
  });
  const b = SHIP.boxes[best]!;
  return { i: best, p: [b.p[0], b.p[1] + SHIP.box[1], b.p[2]] };
}

/** A deck stack of `n` boxes, one bay long, `rows` wide, standing on y = 0; `drop(t, r)` lifts a box (world units);
 * `tint(t, r)` overrides a colour; `lit(t, r)` glows it. */
export const Stack: React.FC<{ n: number; rows?: number; drop?: (t: number, r: number) => number; tint?: (t: number, r: number) => string | undefined; lit?: (t: number, r: number) => number; corners?: (t: number, r: number) => number; seed?: number }> = ({ n, rows = 1, drop, tint, lit, corners, seed = 0 }) => (
  <group>
    {Array.from({ length: n }, (_, t) => Array.from({ length: rows }, (_, r) => {
      const z = (r - (rows - 1) / 2) * (BOX.w + 0.04);
      const y = t * (BOX.h + 0.015) + (drop ? drop(t, r) : 0);
      return (
        <Container key={`${t}-${r}`} position={[0, y, z]} color={tint?.(t, r) ?? BOX_COLORS[(t * 3 + r * 5 + seed) % BOX_COLORS.length]!}
          lit={lit ? lit(t, r) : 0} corners={corners ? corners(t, r) : 0} />
      );
    }))}
  </group>
);

/** The shared look of this video (the default export the code check asks of a props file). */
export default { NIGHT, DUSK, SHIP_L };
