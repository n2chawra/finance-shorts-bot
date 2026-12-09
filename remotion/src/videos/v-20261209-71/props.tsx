// Shared set for v-20261209-71 (how the Kashmir Vande Bharat keeps running at minus twenty): one electrified line
// through a snow-covered valley on a clear winter morning, snow falling. Trains run toward +x on z = VBX.vbZ.
// Cameras are keyed relative to the train's head (`ride`) so they ride with it.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { Catenary, Rails, VBX } from "../../three/daylight/vandebharat";
import { KASHMIR_FOG, KASHMIR_FOG_COLOR, KASHMIR_SUN, Snowfall, SnowValley } from "../../three/daylight/kashmir";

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

/** the hook's train: its head starts at HOOK_X and runs at V m a frame; the loop ends on FIRST relative to it */
export const HOOK_X = 40;
export const V = 0.32;
/** the hook's first view, relative to the train's head: ahead of the nose, beside the line, looking back at it */
export const FIRST: CamKey = { at: 0, pos: [34, 4.2, 9], look: [-4, 2.6, VBX.vbZ], fov: 40 };

export const World: React.FC<{ f: number; look: V3; cam?: V3; focus?: V3 | null; snow?: boolean; flakes?: number; children: React.ReactNode }> = ({
  f, look, cam, focus = null, snow = true, flakes = 900, children,
}) => (
  <Freeze frame={f}>
    <DayStage sun={KASHMIR_SUN} fog={KASHMIR_FOG} fogColor={KASHMIR_FOG_COLOR} shadowBox={40} shadowAt={[look[0], 0, look[2] * 0.5]} focus={focus}>
      <SnowValley x0={-250} x1={600} cx={150} />
      <Rails z={VBX.vbZ} x0={-300} x1={800} />
      <Catenary x0={-300} x1={800} />
      {snow && <Snowfall c={look} t={f} n={flakes} cam={cam} />}
      {children}
    </DayStage>
  </Freeze>
);

export default {};
