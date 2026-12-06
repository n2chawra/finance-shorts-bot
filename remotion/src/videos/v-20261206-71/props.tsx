// Shared set for v-20261206-71 (how Howrah Bridge stands with no pillar in the river): the Hooghly at sunrise
// between the Howrah bank (-x) and the Kolkata bank (+x), the city on both, traffic on the bridge. Cameras sit
// downstream (+z) looking upstream.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { Banks, HB, HB_SUN, River, Vehicle } from "../../three/daylight/howrah";
import type { VehicleKind } from "../../three/daylight/howrah";

export { Cam, camAt, k01 };
export type { CamKey };

/** the hook's first view (the loop ends on it): low over the river beside the middle span */
export const FIRST: CamKey = { at: 0, pos: [16, 4, 52], look: [-12, 11, 0], fov: 40 };
/** the red bus's x on the middle at the hook's frame f */
export const busX = (f: number) => -20 + 0.22 * f;

const wrap = (x: number) => ((((x + 165) % 330) + 330) % 330) - 165;
const FLOW: { kind: VehicleKind; x0: number; v: number; z: number; tint?: string }[] = [
  { kind: "taxi", x0: -120, v: 0.32, z: -3.4 },
  { kind: "lorry", x0: 60, v: 0.2, z: -3.4 },
  { kind: "taxi", x0: 130, v: -0.3, z: 3.4 },
  { kind: "bus", x0: -70, v: -0.22, z: 3.4, tint: "#2f6db3" },
  { kind: "taxi", x0: 20, v: -0.28, z: 3.4 },
  { kind: "lorry", x0: -150, v: 0.24, z: -3.4, tint: "#3f8a4a" },
];
/** steady traffic both ways; `keepOff` clears the middle (|x| < 50) for the beat's own vehicles */
export const Traffic: React.FC<{ f: number; keepOff?: boolean }> = ({ f, keepOff = true }) => (
  <group>
    {FLOW.map((c, i) => {
      const x = wrap(c.x0 + c.v * f);
      if (keepOff && Math.abs(x) < 50) return null;
      return <Vehicle key={i} kind={c.kind} x={x} z={c.z} dir={c.v > 0 ? 1 : -1} tint={c.tint} />;
    })}
  </group>
);

export const World: React.FC<{ f: number; look: V3; old?: boolean; children: React.ReactNode }> = ({ f, look, old = false, children }) => (
  <Freeze frame={f}>
    <DayStage sun={HB_SUN} fog={{ near: 130, far: old ? 420 : 560 }} fogColor={old ? "#dccbaa" : "#e8dcc6"} shadowBox={110} shadowAt={[look[0], 0, look[2] * 0.4]}>
      <River f={f} tint={old ? "#e2c99c" : "#e8d6b0"} />
      <Banks />
      {children}
    </DayStage>
  </Freeze>
);

export { HB };
export default {};
