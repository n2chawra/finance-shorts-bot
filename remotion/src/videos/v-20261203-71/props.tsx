// Shared sets for v-20261203-71 (how the bullet-train viaduct is laid a whole span at a time): the working end of
// the viaduct over the fields (Hook, Load, Ride, Lower, Walk, Payoff, Loop), the casting yard (Cast, Ask, Carry) and
// an older segmental bridge over a city road (Old). The viaduct runs along x; spans up to x = 0 are finished, the
// gantry stands over the gap from pier 0 to pier 40.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { BoxGirder, CastingYard, CityRoad, DECK, Fields, LaunchingGantry, TRANS_TOP, VIA, VIA_SUN, Viaduct, dropFor, hookY } from "../../three/daylight/viaduct";

export { Cam, camAt, k01 };
export type { CamKey };
type Pose = { pos: V3; look: V3; fov: number };

/** the camera never settles: a slow push toward the look point and a slow arc round it */
export function drift(pose: Pose, f: number, amt = 1): Pose {
  const d: V3 = [pose.pos[0] - pose.look[0], pose.pos[1] - pose.look[1], pose.pos[2] - pose.look[2]];
  const push = 1 - Math.min(0.06, f * 0.0008) * amt;
  const a = Math.sin(f * 0.025) * 0.06 * amt;
  const c = Math.cos(a), s = Math.sin(a);
  const x = d[0] * c - d[2] * s, z = d[0] * s + d[2] * c;
  return { pos: [pose.look[0] + x * push, pose.look[1] + d[1] * push, pose.look[2] + z * push], look: pose.look, fov: pose.fov };
}

/** the girder's underside on the transporter, and on the bearings */
export const ON_TRUCK = DECK + TRANS_TOP;
export const ON_PIERS = VIA.pierTop + VIA.bearing;
export const DROP_TRUCK = dropFor(ON_TRUCK);
export const DROP_PIERS = dropFor(ON_PIERS);
/** the girder's lugs sit 17.5 m either side of its middle: the trolleys stand over them */
export const LUG = VIA.girderLen / 2 - 2.2;
/** where the transporter stops: the girder's middle under the gantry's rear half */
export const STOP = -20;
/** the hook's first view (the loop ends on it): low beside the deck behind the transporter, the gantry ahead */
export const HOOK0: CamKey = { at: 0, pos: [-46, DECK + 3.2, 17], look: [-86, DECK + 3.5, 0], fov: 44 };
/** where the transporter is at the hook's first frame, and how fast it drives (m a frame) */
export const TX0 = -100;
export const SPEED = 0.3;

const FOG = { near: 160, far: 640 };

/** the viaduct's working end over the fields */
export const Site: React.FC<{ f: number; builtTo?: number; children: React.ReactNode }> = ({ f, builtTo = 0, children }) => (
  <Freeze frame={f}>
    <DayStage sun={VIA_SUN} fog={FOG} fogColor="#dde6ea" shadowBox={70} shadowAt={[0, 10, 0]}>
      <Fields />
      <Viaduct x0={-240} x1={240} builtTo={builtTo} />
      {children}
    </DayStage>
  </Freeze>
);

/** the casting yard, the viaduct's piers far behind it */
export const Yard: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => (
  <Freeze frame={f}>
    <DayStage sun={[26, 24, 20]} fog={{ near: 150, far: 620 }} fogColor="#e3e3dc" shadowBox={60} shadowAt={[0, 6, 0]}>
      <CastingYard />
      <group position={[0, 0, -170]}>
        <Viaduct x0={-200} x1={200} builtTo={40} />
      </group>
      {children}
    </DayStage>
  </Freeze>
);

/** an afternoon city road under an older bridge */
export const City: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => (
  <Freeze frame={f}>
    <DayStage sun={[24, 18, -16]} fog={{ near: 90, far: 360 }} fogColor="#e2dccf" shadowBox={45} shadowAt={[0, 8, 0]}>
      <CityRoad f={f} />
      {children}
    </DayStage>
  </Freeze>
);
export default Site;

/** the gantry holding a girder at middle `gc` with cable `drop` (the girder hangs at its lugs); `hold` false = no girder */
export const GantryWith: React.FC<{ x?: number; gc: number; drop: number; hold?: boolean; legUp?: number; midUp?: number; rearUp?: number }> = ({
  x = 0, gc, drop, hold = true, legUp = 0, midUp = 0, rearUp = 0,
}) => (
  <>
    <LaunchingGantry x={x} tA={gc - LUG} tB={gc + LUG} drop={drop} legUp={legUp} midUp={midUp} rearUp={rearUp} />
    {hold && <BoxGirder at={[gc, hookY(drop) - VIA.depth - 0.3, 0]} />}
  </>
);
