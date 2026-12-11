// Shared sets for v-20261211-72 (why the cannula's needle comes out and a soft tube stays, and why the widest one is
// chosen in an emergency): the night emergency bay with the model arm, the drip and the trolley (Bay), and a dim
// section studio for the cut-open tubes (Section).
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { DripStand, ER, ER_FOG, ER_FOG_COLOR, ER_SUN, ErBay, ModelArm, Trolley } from "../../three/daylight/cannula";

export { Cam, camAt, k01 };
export type { CamKey };

/** the tray top (world) where close-ups lie */
export const TRAY: V3 = [ER.tray[0], ER.tray[1] + 0.012, ER.tray[2]];
/** the hook's first view: the bed, the arm and the drip from the foot of the bed */
export const FIRST: CamKey = { at: 0, pos: [1.0, 1.3, 1.0], look: [0.0, 0.8, -0.2], fov: 44 };
export const ARM_CLOSE: Omit<CamKey, "at"> = { pos: [0.5, 1.05, 0.3], look: [0.05, 0.8, -0.15], fov: 40 };
/** the race rig's place in the bay */
export const RIG: V3 = [-1.55, 0, 0.7];

export const Bay: React.FC<{ f: number; look: V3; alarm?: number; drawer?: number; rate?: number; focus?: V3 | null; children?: React.ReactNode }> = ({
  f, look, alarm = 0, drawer = 0, rate = 0.5, focus = null, children,
}) => (
  <Freeze frame={f}>
    <DayStage sun={ER_SUN} fog={ER_FOG} fogColor={ER_FOG_COLOR} shadowBox={2.5} shadowAt={[look[0] * 0.5, 0.5, look[2] * 0.5]} focus={focus} exposure={1.15} grade="night">
      <ErBay alarm={alarm} t={f} />
      <ModelArm />
      <DripStand t={f} rate={rate} lineTo={[ER.site[0] + 0.03, ER.site[1] + 0.01, ER.site[2]]} />
      <Trolley at={ER.tray} drawer={drawer} />
      {children}
    </DayStage>
  </Freeze>
);

export const Section: React.FC<{ f: number; children?: React.ReactNode; focus?: V3 | null }> = ({ f, children, focus = null }) => (
  <Freeze frame={f}>
    <DayStage under fog={{ near: 6, far: 30 }} fogColor="#33414f" shadowBox={3} focus={focus}>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.6, 0]} receiveShadow><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#3d4a57" roughness={0.8} /></mesh>
      {children}
    </DayStage>
  </Freeze>
);

export default {};
