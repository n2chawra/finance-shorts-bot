// Shared set for v-20261222-71 (why India's double-stack container trains don't hit the live wire): one
// electrified broad-gauge track along x at z = 0 through flat fields at mid-morning, masts on the -z side, a
// second track at z = 5.2 for the ordinary wagon. Trains run toward +x. Cameras are keyed relative to a moving
// anchor (a wagon or the engine) so they ride with the train.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { Rails } from "../../three/daylight/vandebharat";
import { Fields } from "../../three/daylight/viaduct";
import { Clouds } from "../../three/daylight/carrier";
import { FR, LineCatenary, STACK_TOP, wagonX } from "../../three/daylight/freight";

export { Cam, camAt, k01, FR, STACK_TOP, wagonX };
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };

/** the raised wire of a double-stack route, in the picture (its figure is spoken from the script's facts) */
export const HIGH_WIRE = 7.6;
/** the side track of the comparison wagon */
export const SIDE_Z = 5.2;
/** this video's sun: mid-morning from the front-left, warm */
export const SUN: V3 = [-20, 18, 16];

export function ride(f: number, keys: CamKey[], anchor: number, glide = 16): Pose {
  const p = camAt(f, keys, glide);
  return { pos: [p.pos[0] + anchor, p.pos[1], p.pos[2]], look: [p.look[0] + anchor, p.look[1], p.look[2]], fov: p.fov };
}

/** the stack train's head at frame f of a beat, rolling at v m/frame from x0 */
export const headAt = (x0: number, v: number, f: number) => x0 + v * f;

/** the hook's train: wagon 2 is the one the camera rides; the loop ends on the same view */
export const HOOK_HEAD = 60;
export const HOOK_V = 0.22;
/** the hook's first view, relative to the train's head: a 3/4 front view, the engine coming, the stacks behind it
 *  under the wire (the loop ends here) */
export const OPEN: CamKey = { at: 0, pos: [4, 7.25, 6.8], look: [-26, 6.9, 0], fov: 48 };
/** the hook's close and last view (crash opens on it): at the first stack's front corner, between its roof and the
 *  wire, looking back along the roofs, the wire a hand above them all the way to the haze */
export const HOOK_END: CamKey = { at: 0, pos: [-20.6, 7.22, 2.3], look: [-46, 7.0, 0], fov: 44 };
/** the hook's train: the camera drifts back slower than the train, so the engine creeps toward it */
export const OPEN_DRIFT = 0.05;
/** the hook's "तार" on the story clock (frame 59 at tempo 1.2): the drift stops there, so the crash beat can open on
 *  the hook's last view */
export const HOOK_DRIFT_END = 71;
/** where the ask beat leaves the camera and the loop picks it up: beside the first stack's side, relative to the head */
export const LOOP_START: CamKey = { at: 0, pos: [-18, 6.0, 7.5], look: [-26, 6.0, 0], fov: 48 };
export const FIRST: CamKey = { at: 0, pos: [3.5, STACK_TOP + 0.9, 5.2], look: [-1.5, STACK_TOP + 0.35, 0], fov: 38 };

export const World: React.FC<{ f: number; look: V3; wire: number | null; side?: boolean; glint?: number; glintX?: number; bow?: { x: number; k: number }; overlay?: React.ReactNode; shadowBox?: number; thick?: number; every?: number; mastH?: number; children: React.ReactNode }> = ({
  f, look, wire, side = false, glint = 0, glintX = 0, bow, overlay, shadowBox = 50, thick = 0.03, every = 50, mastH, children,
}) => (
  <Freeze frame={f}>
    <DayStage sun={SUN} fog={{ near: 120, far: 520 }} fogColor="#e2e4df" shadowBox={shadowBox} shadowAt={[look[0], 0, look[2] * 0.5]} focus={look} overlay={overlay}>
      <Fields x0={-300} x1={900} />
      <group position={[look[0], 0, look[2]]}><Clouds t={f} n={34} r={130} /></group>
      <Rails z={0} x0={-400} x1={900} />
      {side && <Rails z={SIDE_Z} x0={-400} x1={900} />}
      {wire !== null && <LineCatenary x0={-400} x1={900} wire={wire} mastH={mastH ?? Math.max(7.2, wire + 1.6)} glint={glint} glintX={glintX} bow={bow} thick={thick} every={every} />}
      {children}
    </DayStage>
  </Freeze>
);

export default {};
