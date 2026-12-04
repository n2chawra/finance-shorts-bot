// Shared set for v-20261204-71 (why the Vande Bharat has no engine in front): one line of double track under the
// wires, a city station with a high platform from x = -140 to 40 on the Vande Bharat's side, fields and a city
// edge beyond. Trains run toward +x. Cameras are keyed relative to a moving anchor (a train's head) so they ride
// with the trains.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { Catenary, Countryside, Rails, Station, VB_SUN, VBX } from "../../three/daylight/vandebharat";

export { Cam, camAt, k01 };
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };

/** a pose keyed relative to an anchor x, moved to where the anchor is now */
export function ride(f: number, keys: CamKey[], anchor: number, glide = 18): Pose {
  const p = camAt(f, keys, glide);
  return { pos: [p.pos[0] + anchor, p.pos[1], p.pos[2]], look: [p.look[0] + anchor, p.look[1], p.look[2]], fov: p.fov };
}

/** distance travelled at frame f from rest, speeding up at `acc` m/frame² from frame `from` up to `vmax` m/frame */
export function travel(f: number, from: number, acc: number, vmax: number, v0 = 0): number {
  const t = Math.max(0, f - from);
  const tm = Math.max(0, (vmax - v0) / acc);
  if (t <= tm) return v0 * t + 0.5 * acc * t * t;
  return v0 * tm + 0.5 * acc * tm * tm + vmax * (t - tm);
}

/** the hook's and the loop's two trains: the old train's head runs at OLD_V m a frame; the Vande Bharat's nose
 * is VB_LEAD ahead of it on the far track. The hook starts with the old head at HOOK_X; the loop ends there. */
export const HOOK_X = 150;
export const OLD_V = 0.3;
export const VB_LEAD = 10;
/** the hook's first view, relative to the old train's head (the loop ends on it) */
export const FIRST: CamKey = { at: 0, pos: [34, 5.2, 17], look: [-6, 2.4, 0], fov: 40 };

/** the Vande Bharat standing at the platform */
export const PLAT_HEAD = 30;

export const World: React.FC<{ f: number; look: V3; station?: boolean; people?: boolean; focus?: V3 | null; children: React.ReactNode }> = ({
  f, look, station = true, people = true, focus = null, children,
}) => (
  <Freeze frame={f}>
    <DayStage sun={VB_SUN} fog={{ near: 140, far: 560 }} fogColor="#dfe5e8" shadowBox={60} shadowAt={[look[0], 0, look[2] * 0.5]} focus={focus}>
      <Countryside />
      <Rails z={VBX.vbZ} x0={-400} x1={1100} />
      <Rails z={VBX.oldZ} x0={-400} x1={1100} />
      <Catenary x0={-400} x1={1100} />
      {station && <Station x0={-140} x1={40} people={people} t={f} />}
      {children}
    </DayStage>
  </Freeze>
);

export default {};
