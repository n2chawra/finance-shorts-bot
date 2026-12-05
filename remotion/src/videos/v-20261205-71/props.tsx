// Shared set for v-20261205-71 (how a sugarcane harvester cuts, cleans and chops a field into the trolley): one cane
// farm in Uttar Pradesh on a clear winter morning. The harvester cuts the row at z 0 toward +x at V m a frame;
// the tractor and trolley run beside it at HV.trolleyZ. Cameras are keyed relative to the harvester so they ride
// with it.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { CaneFarm, CANE_SUN, HV } from "../../three/daylight/harvester";

export { Cam, camAt, k01 };
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };

/** the harvester's speed, metres a frame */
const fr = (x: number) => x - Math.floor(x);
export const V = 0.04;
/** where the harvester stands at the hook's first frame */
export const X0 = 0;
/** the tractor's x for a harvester at hx: the trolley sits under the elevator's top */
export const tractorX = (hx: number) => hx + HV.elevTop[0] + 4.1 - 0.3;

/** a pose keyed relative to an anchor x, moved to where the anchor is now */
export function ride(f: number, keys: CamKey[], anchor: number, glide = 18): Pose {
  const p = camAt(f, keys, glide);
  return { pos: [p.pos[0] + anchor, p.pos[1], p.pos[2]], look: [p.look[0] + anchor, p.look[1], p.look[2]], fov: p.fov };
}

/** the hook's first view, relative to the harvester (the loop ends on it) */
export const FIRST: CamKey = { at: 0, pos: [7.2, 1.9, 3.4], look: [3.0, 1.3, 0], fov: 42 };

/** stalks of the row tipping into the machine's mouth, cycling (relative to the harvester) */
export const Tipping: React.FC<{ hx: number; f: number; n?: number; render: (at: V3, tilt: number, i: number) => React.ReactNode }> = ({ hx, f, n = 3, render }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const ph = fr(f * 0.045 + i / n);
      const x = hx + HV.cutX + 0.25 - ph * 0.9;
      return <React.Fragment key={i}>{render([x, -ph * 0.4, (i - (n - 1) / 2) * 0.22], ph * 1.25, i)}</React.Fragment>;
    })}
  </>
);

export const World: React.FC<{ f: number; look: V3; cutAt: number; children: React.ReactNode; focus?: V3 | null; sun?: V3 }> = ({
  f, look, cutAt, children, focus = null, sun = CANE_SUN,
}) => (
  <Freeze frame={f}>
    <DayStage sun={sun} fog={{ near: 70, far: 330 }} fogColor="#dde4e6" shadowBox={16} shadowAt={[look[0], 0, look[2] * 0.5]} focus={focus}>
      <CaneFarm cutAt={cutAt} t={f} />
      {children}
    </DayStage>
  </Freeze>
);

export default {};
