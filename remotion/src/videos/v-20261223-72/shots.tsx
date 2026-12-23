// Shared views and pieces for v-20261223-72 (metres unless said; K() turns a key into stage units). The hook's wide
// view after its flash is also the loop's last.
import React from "react";
import type { V3 } from "../../three/daylight/stage";
import { TunnelPortal, tunnelPath, ts } from "../../three/daylight/tehri";
import { K } from "../../three/daylight/tehriset";
import { QuestionMark } from "../../three/daylight/freight";

/** the hook's wide view: high downstream, the whole dam across the gorge */
export const HOOK_WIDE = { pos: [1000, 1040, 20] as V3, look: [-600, 0, 0] as V3, fov: 48 };
export const hookKey = (at: number, glide?: number) => K(at, HOOK_WIDE.pos, HOOK_WIDE.look, HOOK_WIDE.fov, glide);
/** a point on tunnel i at u (0 inlet .. 1 outlet), metres */
export const tp = (i: number, u: number): V3 => { const p = tunnelPath(i).getPointAt(u); return [p.x, p.y, p.z]; };
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** the inlet of the first left-bank tunnel */
export const P0 = tp(0, 0);
/** the four tunnel inlets (and optionally the outlets), their gates at `gate` */
export const Portals: React.FC<{ gate?: number; outlets?: boolean; f?: number }> = ({ gate = 0, outlets = true, f = 0 }) => (
  <group>
    {[0, 1, 2, 3].map((i) => <TunnelPortal key={`i${i}`} i={i} end={0} gate={gate} f={f} />)}
    {outlets && [0, 1, 2, 3].map((i) => <TunnelPortal key={`o${i}`} i={i} end={1} gate={0} f={f} />)}
  </group>
);
/** a stage-unit point from metres (for pieces outside the scaled group: tags, question marks) */
export const S = ts;
/** a question mark (stage units) turned by `yaw` to face the camera (0 faces +z, PI/2 faces +x) */
export const QFace: React.FC<{ at: V3; yaw: number; k: number; s?: number; t?: number }> = ({ at, yaw, k, s = 1, t = 0 }) => (
  <group position={at} rotation-y={yaw}><QuestionMark at={[0, 0, 0]} k={k} s={s} t={t} /></group>
);
/** a point `d` stage units in front of the camera, `right`/`up` across the view, and the yaw that faces the camera:
 * for a sign that stays in frame while the camera moves */
export const camFront = (pose: { pos: V3; look: V3 }, d: number, right: number, up: number): { at: V3; yaw: number } => {
  const [px, py, pz] = pose.pos, fx = pose.look[0] - px, fy = pose.look[1] - py, fz = pose.look[2] - pz;
  const l = Math.hypot(fx, fy, fz) || 1, hx = Math.hypot(fx, fz) || 1;
  const rx = -fz / hx, rz = fx / hx;
  return { at: [px + (fx / l) * d + rx * right, py + (fy / l) * d + up, pz + (fz / l) * d + rz * right], yaw: Math.atan2(-fx, -fz) };
};
export default {};
