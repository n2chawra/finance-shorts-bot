// Shared sets for v-20261211-71 (why an LPG cylinder smells): the evening kitchen with the red cylinder under the
// stove (Room), with an x-ray tint that shows the invisible gas, and the refinery's LPG yard (Yard).
import React from "react";
import { AbsoluteFill, Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { Cylinder, K, KITCHEN_FOG, KITCHEN_FOG_COLOR, KITCHEN_SUN, Kitchen, REFINERY_FOG, REFINERY_FOG_COLOR, REFINERY_SUN } from "../../three/daylight/lpg";

export { Cam, camAt, k01 };
export type { CamKey };

/** the regulator's outlet, where the leak comes from (world) */
export const LEAK: V3 = [K.cyl[0] + 0.07, 0.665, K.cyl[2] + 0.02];
/** the hook's first view: the stove and the bay under it from the middle of the kitchen */
export const FIRST: CamKey = { at: 0, pos: [0.9, 1.55, 1.7], look: [-0.45, 0.72, -0.9], fov: 46 };
export const REG_MED: Omit<CamKey, "at"> = { pos: [0.15, 0.95, 0.35], look: [-0.45, 0.6, -0.85], fov: 42 };
export const REG_CLOSE: Omit<CamKey, "at"> = { pos: [-0.1, 0.8, -0.2], look: [-0.42, 0.64, -0.82], fov: 40 };

/** the kitchen with the cylinder; `tint` washes the frame in an x-ray colour (`tintColor`) */
export const Room: React.FC<{ f: number; look: V3; tint?: number; tintColor?: string; focus?: V3 | null; lamp?: number; exposure?: number; children?: React.ReactNode }> = ({
  f, look, tint = 0, tintColor = "40,90,190", focus = null, lamp = 1, exposure = 1.25, children,
}) => (
  <Freeze frame={f}>
    <DayStage sun={KITCHEN_SUN} fog={KITCHEN_FOG} fogColor={KITCHEN_FOG_COLOR} shadowBox={3.5} shadowAt={[look[0] * 0.5, 0, -0.6]} focus={focus} exposure={exposure}
      overlay={tint > 0.01 ? <AbsoluteFill style={{ background: `rgba(${tintColor},${(0.28 * tint).toFixed(3)})`, mixBlendMode: "multiply" }} /> : undefined}>
      <Kitchen lamp={lamp} />
      <Cylinder at={K.cyl} hoseTo={[0.4, 0.9, 0.22]} />
      {children}
    </DayStage>
  </Freeze>
);

export const Yard: React.FC<{ f: number; look: V3; focus?: V3 | null; children?: React.ReactNode }> = ({ f, look, focus = null, children }) => (
  <Freeze frame={f}>
    <DayStage sun={REFINERY_SUN} fog={REFINERY_FOG} fogColor={REFINERY_FOG_COLOR} shadowBox={14} shadowAt={[look[0], 0, look[2]]} focus={focus}>
      {children}
    </DayStage>
  </Freeze>
);

export default {};
