// Shared sets for v-20261221-71 (the Kolkata Metro tunnel under the Hooghly stays dry): the river cut open like a
// diorama at z = 0 (water, bed, silt, clay, the tunnel cut in half along x deep under the bed, the banks and the
// city); inside the boring machine's tail; and the joint between two segments close up. Cameras sit at +z.
import React from "react";
import { AbsoluteFill, Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { MT, MT_SUN, RiverBoat, RiverCut } from "../../three/daylight/metro";

export { Cam, camAt, k01, MT };
export type { CamKey };

/** the hook's first view (the loop ends on it): the whole cut from the ferry down to the tunnel */
export const FIRST: CamKey = { at: 0, pos: [6, -4, 50], look: [3, -13, 0], fov: 44 };
/** the ferry's x in the hook (and the loop's last frame), centred over the tunnel */
export const ferryAt = (f: number) => -1 + f * 0.05;

/** the river diorama: the cut, the ferry crossing; children are the tunnel, the train and whatever acts */
export const Diorama: React.FC<{ f: number; look: V3; tunnelTo?: number; dark?: number; ferryX?: number; overlay?: React.ReactNode; children: React.ReactNode }> = ({ f, look, tunnelTo, dark = 0, ferryX, overlay, children }) => (
  <Freeze frame={f}>
    <DayStage sun={MT_SUN} fog={{ near: 140, far: 800 }} fogColor="#e3dccb" shadowBox={60} shadowAt={[look[0], 0, -10]} overlay={overlay}>
      <RiverCut f={f} tunnelTo={tunnelTo} dark={dark} />
      <RiverBoat x={ferryX ?? -20 + f * 0.05} z={-14} f={f} />
      <RiverBoat x={60 - f * 0.04} z={-70} f={f + 40} dir={-1} />
      {children}
    </DayStage>
  </Freeze>
);

/** underground: inside the machine or close on a joint, lit by work lights */
export const Under: React.FC<{ f: number; look: V3; children: React.ReactNode }> = ({ f, look, children }) => (
  <Freeze frame={f}>
    <DayStage sun={MT_SUN} under fog={{ near: 30, far: 120 }} fogColor="#2a2622" shadowBox={12} shadowAt={look}>
      {children}
    </DayStage>
  </Freeze>
);

/** a train run: the nose's x at frame f, entering at `enter` from `x0` at `v` metres a frame */
export const trainX = (f: number, enter: number, x0 = -45, v = 0.75) => x0 + Math.max(0, f - enter) * v;

/** the water-swelling strip's colour (bright, so it reads beside the black rubber) */
export const STRIP = "#f2c21b";

/** a soft flash on a cut inside a beat (the cut lands on a spoken word) */
export const CutFlash: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const k = Math.max(0, 1 - Math.abs(f - at) / 5);
  return k > 0 ? <AbsoluteFill style={{ background: "#fffdf6", opacity: 0.55 * k, pointerEvents: "none" }} /> : null;
};

export default {};
