// Shared views and the set for v-20261225-72 (metres in the bridge's frame: x along the bridge, west -x; y up from the
// river bed; z across, the camera mostly on the downstream +z side). The hook's frame 0 (the crown piece jammed in the
// gap, from the gap beat) is the loop's last view; the build beats share one gorge with the cable crane over it.
import React from "react";
import type { V3 } from "../../three/daylight/stage";
import { CH, ChenabBridge, ChenabCrane, ChenabGorge, ChenabScale, cs, depth, yB, zc } from "./props";

export type View = { pos: V3; look: V3; fov: number };
/** frame 0 (the gap beat's moment) and the loop's last frame: close on the crown from downstream, a little above,
 * the crown piece in the sliver of sky between the two tips, the river far below */
export const FLASH: View = { pos: [24, 369, 58], look: [0, 346, 0], fov: 40 };
/** the whole arch across the gorge from far downstream */
export const WIDE: View = { pos: [-140, 330, 1250], look: [0, 250, 0], fov: 46 };
/** the hook's end: back from the crown, the river and the empty air under the gap */
export const HOOK_END: View = { pos: [24, 140, 430], look: [0, 200, 0], fov: 52 };

/** the crown piece's height above its seat when it is jammed half into the gap on the tips' edges */
export const JAM = 5;
/** where the jammed piece meets the tips: both ends, both ribs, near the top of the overlap */
export const EDGES: V3[] = [-1, 1].flatMap((e) => [-1, 1].map((r) => [e * CH.gap, yB(0) + depth(0) - 2.5, r * zc(0)] as V3));
/** chenab.tsx lowers the crown piece from 30 m over its seat (close 0.1) to its seat (close 0.7) on a smoothstep:
 * the `close` that holds it `drop` metres up */
export function closeFor(drop: number): number {
  const target = 1 - Math.min(30, Math.max(0, drop)) / 30;
  let lo = 0, hi = 1;
  for (let i = 0; i < 30; i++) {
    const m = (lo + hi) / 2;
    if (m * m * (3 - 2 * m) < target) lo = m; else hi = m;
  }
  return 0.1 + 0.6 * ((lo + hi) / 2);
}

/** rope thickness for the crane at the camera's distance (stage units): true size close up, fattened far off so the
 * ropes still read as lines */
export const ropeFor = (camPos: V3, at: V3 = [0, 450, 0]) => {
  const p = cs(at);
  const d = Math.hypot(camPos[0] - p[0], camPos[1] - p[1], camPos[2] - p[2]) / 0.025;
  return Math.max(1.5, d / 70);
};
/** the yaw that turns a sign at `at` (metres) to face the camera at `cam` (stage units) */
export const faceCam = (at: V3, cam: V3) => { const p = cs(at); return Math.atan2(cam[0] - p[0], cam[2] - p[2]); };

/** the gorge with the bridge in the given build state, the cable crane over it (null: taken down), and more pieces */
export const Gorge: React.FC<{
  f: number;
  bridge: React.ComponentProps<typeof ChenabBridge>;
  crane?: React.ComponentProps<typeof ChenabCrane> | null;
  children?: React.ReactNode;
}> = ({ f, bridge, crane, children }) => (
  <ChenabScale>
    <ChenabGorge t={f} />
    <ChenabBridge {...bridge} />
    {crane ? <ChenabCrane {...crane} /> : null}
    {children}
  </ChenabScale>
);

/** a point (metres) at screen position (u, v) of a view, -1..1 from the frame's left/bottom to its right/top, `d` metres
 * from the camera along that ray: for placing a sign where the frame shows it */
export function screenAt(view: View, u: number, v: number, d: number): V3 {
  const fw: V3 = [view.look[0] - view.pos[0], view.look[1] - view.pos[1], view.look[2] - view.pos[2]];
  const n = Math.hypot(...fw);
  const F: V3 = [fw[0] / n, fw[1] / n, fw[2] / n];
  const rx = -F[2], rz = F[0], rn = Math.hypot(rx, rz) || 1;
  const R: V3 = [rx / rn, 0, rz / rn];
  const U: V3 = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
  const tv = Math.tan((view.fov * Math.PI) / 360), th = tv * (1080 / 1920);
  const dir: V3 = [F[0] + R[0] * u * th + U[0] * v * tv, F[1] + R[1] * u * th + U[1] * v * tv, F[2] + R[2] * u * th + U[2] * v * tv];
  const dn = Math.hypot(...dir);
  return [view.pos[0] + (dir[0] / dn) * d, view.pos[1] + (dir[1] / dn) * d, view.pos[2] + (dir[2] / dn) * d];
}

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export default {};
