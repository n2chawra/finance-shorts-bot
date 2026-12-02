// Shared sets for v-20261202-71 (ISRO's rocket drops its stages): the climb high over the Bay of Bengal (Hook, Why,
// Burn, Heavy, Drop, Loop), the launch pad (Pad), the low climb off the coast (Fuel) and the edge of space over the
// Earth's curve (Core, Payoff). The rocket stays near the origin and the world moves past it.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { CloudDeck, EarthBelow, HighSky, RKT_SUN, RKT_SUN_HIGH, SeaBelow, Smoke } from "../../three/daylight/rocket";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";

export { Cam, camAt, k01 };
export type { CamKey };
type Pose = { pos: V3; look: V3; fov: number };

/** the camera never settles: a slow push toward the look point and a slow arc round it */
export function drift(pose: Pose, f: number): Pose {
  const d: V3 = [pose.pos[0] - pose.look[0], pose.pos[1] - pose.look[1], pose.pos[2] - pose.look[2]];
  const push = 1 - Math.min(0.08, f * 0.001);
  const a = Math.sin(f * 0.03) * 0.08;
  const c = Math.cos(a), s = Math.sin(a);
  const x = d[0] * c - d[2] * s, z = d[0] * s + d[2] * c;
  return { pos: [pose.look[0] + x * push, pose.look[1] + d[1] * push, pose.look[2] + z * push], look: pose.look, fov: pose.fov };
}

/** the camera raised to look down on its subject (~25°), so the sea, the clouds or the Earth fill the frame behind it */
export function down(pose: Pose, k = 0.5): Pose {
  const h = Math.hypot(pose.pos[0] - pose.look[0], pose.pos[2] - pose.look[2]);
  return { ...pose, pos: [pose.pos[0], pose.pos[1] + h * k, pose.pos[2]] };
}
/** `down` then `drift`: the flight and space shots */
export const look = (pose: Pose, f: number): Pose => drift(down(pose), f);

/** the hook's first view (the loop ends on it): beside the climbing rocket, the joints between core and boosters */
export const HOOK0: CamKey = { at: 0, pos: [26, 10, 34], look: [0, 14, 0], fov: 40 };

const FOG_HIGH = { near: 260, far: 900 };

/** the climb over the sea: sky darkening with `dark`, the sea `seaY` below, clouds passing, a smoke trail */
export const Climb: React.FC<{ f: number; dark: number; seaY?: number; clouds?: number; smoke?: number; children: React.ReactNode }> = ({ f, dark, seaY = -200, clouds, smoke = 0.5, children }) => (
  <Freeze frame={f}>
    <DayStage sun={RKT_SUN_HIGH} fog={FOG_HIGH} fogColor={dark > 0.4 ? "#3d5f8f" : "#b9cfe0"} shadowBox={30} shadowAt={[0, 15, 0]}>
      <HighSky dark={dark} />
      <SeaBelow y={seaY} scroll={f * 0.0015} />
      {clouds !== undefined && <CloudDeck y={clouds} f={f} speed={-0.5} />}
      <CloudDeck y={seaY + 30} f={f} speed={0} n={90} spread={320} />
      <Smoke f={f} k={smoke} at={[0, -1, 0]} speed={1.4} />
      {children}
    </DayStage>
  </Freeze>
);

/** the edge of space: black sky, the Earth's curve below */
export const Space: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => (
  <Freeze frame={f}>
    <DayStage sun={RKT_SUN} fog={{ near: 900, far: 2000 }} fogColor="#02040a" shadowBox={30} shadowAt={[0, 25, 0]}>
      <HighSky dark={1} />
      <EarthBelow y={-300} r={260} spin={f * 0.0006} />
      {children}
    </DayStage>
  </Freeze>
);
export default Climb;
