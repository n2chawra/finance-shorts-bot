// Shared sets for v-20261210-72 (how the Mumbai-Pune Expressway's camera gantries turn a speeding car into an
// e-challan): the ghat road with its gantries and traffic (Road), and the traffic control room (Room).
// Cars run toward +x; the white hero car is in the middle lane of our carriageway.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { Car, ControlRoom, EXP, Gantry, Ghat, GHAT_FOG, GHAT_FOG_COLOR, GHAT_SUN, GhatRoad } from "../../three/daylight/expressway";

export { Cam, camAt, k01 };
export type { CamKey };

/** the hero car's x at frame f when it starts at x0 and runs v metres a frame */
export const heroX = (f: number, x0: number, v = 0.8) => x0 + v * f;
/** the hook's first view: downstream of the gantry, beside the road, looking back up the ghat at the oncoming car */
export const FIRST: CamKey = { at: 0, pos: [34, 5.5, 17], look: [-14, 3.2, 5], fov: 44 };
export const HOOK_X0 = -90;

/** other traffic: a few cars in the side lanes and on the far carriageway, seeded, moving with t */
export const Traffic: React.FC<{ t: number; skip?: number }> = ({ t, skip = -1 }) => (
  <group>
    {[
      { x: -40, z: EXP.lanes[0]!, v: 0.62, c: "#9b1c1c" },
      { x: -140, z: EXP.lanes[2]!, v: 0.55, c: "#2b4f7c" },
      { x: 10, z: EXP.lanes[2]!, v: 0.5, c: "#d9d2c0" },
      { x: -220, z: EXP.lanes[0]!, v: 0.6, c: "#3c3f44" },
    ].map((c, i) => i === skip ? null : <Car key={i} x={c.x + c.v * t} z={c.z} roll={c.v * t} color={c.c} />)}
    {[
      { x: 60, z: EXP.far[0]!, v: -0.6, c: "#c9c9c4" },
      { x: -30, z: EXP.far[1]!, v: -0.55, c: "#8a2a1f" },
      { x: -200, z: EXP.far[2]!, v: -0.5, c: "#2f2f33" },
    ].map((c, i) => (
      <group key={`f${i}`} position={[c.x + c.v * t, 0, c.z]} rotation-y={Math.PI}>
        <Car x={0} z={0} roll={-c.v * t} color={c.c} />
      </group>
    ))}
  </group>
);

export const Road: React.FC<{ f: number; look: V3; gantry?: React.ComponentProps<typeof Gantry>; focus?: V3 | null; children: React.ReactNode }> = ({ f, look, gantry, focus = null, children }) => (
  <Freeze frame={f}>
    <DayStage sun={GHAT_SUN} fog={GHAT_FOG} fogColor={GHAT_FOG_COLOR} shadowBox={30} shadowAt={[look[0], 0, 4]} focus={focus}>
      <GhatRoad />
      <Ghat />
      <Gantry {...{ x: 0, ...(gantry ?? {}) }} />
      <Gantry x={-260} tilt={0.35} />
      <Gantry x={-520} tilt={0.35} />
      {children}
    </DayStage>
  </Freeze>
);

export const Room: React.FC<{ f: number; look: V3; children: React.ReactNode }> = ({ f, look, children }) => (
  <Freeze frame={f}>
    <DayStage sun={[-10, 12, 8]} fog={{ near: 20, far: 80 }} fogColor="#dfe4e8" shadowBox={8} shadowAt={[look[0], 0, 0]}>
      <ControlRoom>{children}</ControlRoom>
    </DayStage>
  </Freeze>
);

/** the control room's screens: the big one on the left, the records one on the right */
export const BIG: { at: V3; w: number; h: number } = { at: [-1.35, 2.3, -3.98], w: 4.6, h: 2.6 };
export const SIDE: { at: V3; w: number; h: number } = { at: [2.55, 2.3, -3.98], w: 3.1, h: 1.75 };

export default {};
