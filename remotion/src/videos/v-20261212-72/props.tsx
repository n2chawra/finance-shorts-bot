// Shared sets for v-20261212-72 (why power lines hang loose): the town street under its span in winter morning,
// summer noon or a freezing night (Street), the wire cut open against the evening sky (Cut), and the line crew's
// truck at dawn (the Ask beat builds it on Street). Each set is its own DayStage frozen on the story frame.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { ConcretePole, Span, SUMMER_SUN, TOWN_FOG, TOWN_FOG_COLOR, TownStreet, WINTER_SUN } from "../../three/daylight/powerline";

export { Cam, camAt, k01 };
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };
export type Weather = "winter" | "summer" | "night" | "dusk";

/** the hook's first view: the whole span between the two poles from across the street */
export const FIRST: CamKey = { at: 0, pos: [0.6, 3.2, 14], look: [0, 5.2, -1.2], fov: 48 };
/** mid-span, close on the wires */
export const MID: V3 = [0, 6.4, -1.2];

const NIGHT_SUN: V3 = [10, 9, -12];

export const Street: React.FC<{ f: number; pose: Pose; weather: Weather; lean?: number; creak?: number; lamp?: number; focus?: V3 | null; children?: React.ReactNode }> = ({
  f, pose, weather, lean = 0, creak = 0, lamp, focus = null, children,
}) => {
  const night = weather === "night";
  const sun = weather === "summer" ? SUMMER_SUN : night ? NIGHT_SUN : weather === "dusk" ? [-16, 4, 6] as V3 : WINTER_SUN;
  return (
    <Freeze frame={f}>
      <DayStage sun={sun} fog={night ? { near: 10, far: 45 } : TOWN_FOG} fogColor={night ? "#1b2436" : weather === "summer" ? "#e8e2d2" : weather === "dusk" ? "#e2b48f" : TOWN_FOG_COLOR}
        shadowBox={10} shadowAt={[0, 3, 0]} focus={focus} exposure={night ? 1.25 : weather === "summer" ? 1.2 : 1.35}
        grade={night ? "night" : "day"}>
        <Cam pose={pose} />
        <TownStreet lamp={lamp ?? (night ? 1 : 0)} night={night ? 1 : weather === "dusk" ? 0.5 : 0} />
        <ConcretePole side={0} lean={lean} creak={creak} />
        <ConcretePole side={1} lean={lean} creak={-creak} />
        {children}
      </DayStage>
    </Freeze>
  );
};

export const Cut: React.FC<{ f: number; pose: Pose; cold: number; children?: React.ReactNode }> = ({ f, pose, cold, children }) => (
  <Freeze frame={f}>
    <DayStage sun={[-12, 3 + 4 * (1 - cold), 8]} fog={{ near: 6, far: 40 }} fogColor={cold > 0.5 ? "#8fa6c4" : "#e8b48a"} shadowBox={2} focus={[0.4, 0, 0]} exposure={1.3}>
      <Cam pose={pose} />
      {/* the street the wire hangs over, far behind and soft */}
      <group position={[0, -6.6, -7]}>
        <TownStreet night={cold > 0.5 ? 0.6 : 0.3} />
        <ConcretePole side={0} />
        <ConcretePole side={1} />
        <Span sag={0.9} />
      </group>
      {children}
    </DayStage>
  </Freeze>
);

export default {};
