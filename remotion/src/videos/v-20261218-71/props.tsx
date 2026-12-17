// Shared sets for v-20261218-71 (BrahMos: a ramjet with no fan, squeezed by its own speed): the destroyer's foredeck at
// sea at sunrise, the high sky over the Arabian Sea where the missile flies (+x) with the sea and clouds far below, and
// the air-force engine hangar with its test stand.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { HighSky } from "../../three/daylight/rocket";
import { BM, DESTROYER, Destroyer, HANGAR_FOG, HANGAR_FOG_COLOR, HANGAR_SUN, Hangar, OpenSea, SEA_FOG, SoftClouds, SEA_FOG_COLOR, SEA_SUN, TestStand } from "../../three/daylight/brahmos";

export { Cam, camAt, k01 };
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };

export function figOf(p: { beat: { params?: unknown } }, key: string): string {
  const fig = (p.beat.params as { fig?: Record<string, string> } | undefined)?.fig;
  return fig?.[key] ?? "";
}

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export { add };

/** eased blend between poses that may follow moving things: each key's pose is computed at the frame */
export function follow(f: number, keys: { at: number; pose: Pose }[], glide = 24): Pose {
  let i = 0;
  while (i < keys.length - 1 && f >= keys[i + 1]!.at) i++;
  const a = keys[i]!.pose, b = i > 0 ? keys[i - 1]!.pose : a;
  const t = i > 0 ? k01(f, keys[i]!.at, glide) : 1;
  const mix = (p: V3, q: V3): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  const sway = (j: number) => Math.sin(f * 0.045 + j * 1.7) * 0.012;
  const pos = mix(b.pos, a.pos);
  return { pos: [pos[0] + sway(1), pos[1] + sway(2), pos[2] + sway(3)], look: mix(b.look, a.look), fov: b.fov + (a.fov - b.fov) * t };
}

/** a pose looking at `look` from `dist` metres along `dir` (normalised here): the default is from in front of the nose,
 * above and on the near side, so a missile flying +x lies on a diagonal of the tall frame, nose lower right */
export function aim(look: V3, dist: number, dir: V3 = [0.55, 0.71, 0.44], fov = 40): Pose {
  const l = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  return { pos: [look[0] + (dir[0] / l) * dist, look[1] + (dir[1] / l) * dist, look[2] + (dir[2] / l) * dist], look, fov };
}

/** the hero launch cell's top centre on the deck */
export const CELL: V3 = [10.75, DESTROYER.deck + 0.25, 0.9];

/** the missile's path out of the cell: s metres travelled; straight up for 14 m, then arcing over toward the bow (+x) */
export function launchPath(s: number): { at: V3; ang: number } {
  const up = 14, R = 30;
  if (s < up) return { at: [CELL[0], CELL[1] + s, CELL[2]], ang: Math.PI / 2 };
  const a = Math.min((s - up) / R, Math.PI / 2 - 0.25);
  const extra = s - up - a * R;
  const cx = CELL[0] + R, cy = CELL[1] + up;
  const p: V3 = [cx - R * Math.cos(a), cy + R * Math.sin(a), CELL[2]];
  const ang = Math.PI / 2 - a;
  return { at: [p[0] + Math.cos(ang) * extra, p[1] + Math.sin(ang) * extra, p[2]], ang };
}
/** where the missile's tail joint (x 0 of its own frame) is for a path point: the path tracks the booster's nozzle */
export function missileAt(s: number): { at: V3; ang: number; nose: V3 } {
  const { at, ang } = launchPath(s);
  const tail: V3 = [at[0] + Math.cos(ang) * -BM.boost, at[1] + Math.sin(ang) * -BM.boost, at[2]];
  return { at: tail, ang, nose: [tail[0] + Math.cos(ang) * BM.cone, tail[1] + Math.sin(ang) * BM.cone, tail[2]] };
}

/** the deck world at sea */
export const SeaWorld: React.FC<{ f: number; pose: Pose; hatch?: number; focus?: V3 | null; children?: React.ReactNode; overlay?: React.ReactNode }> = ({ f, pose, hatch = 1, focus = null, children, overlay }) => (
  <Freeze frame={f}>
    <DayStage sun={SEA_SUN} fog={SEA_FOG} fogColor={SEA_FOG_COLOR} shadowBox={18} shadowAt={[6, 3, 0]} focus={focus} overlay={overlay} grade="day">
      <Cam pose={pose} />
      <OpenSea t={f} wake />
      <Destroyer t={f} hatch={hatch} />
      {children}
    </DayStage>
  </Freeze>
);

/** high over the sea: the missile flies along +x at the origin, the sea and clouds stream past below */
export const SkyWorld: React.FC<{ f: number; pose: Pose; focus?: V3 | null; speed?: number; children?: React.ReactNode }> = ({ f, pose, focus = null, speed = 1.2, children }) => (
  <Freeze frame={f}>
    <DayStage sun={SEA_SUN} fog={{ near: 160, far: 900 }} fogColor={SEA_FOG_COLOR} shadowBox={8} shadowAt={[2, 0, 0]} focus={focus} grade="day">
      <Cam pose={pose} />
      <HighSky dark={0} />
      <group position={[-((f * speed * 0.9) % 400), 0, 0]}><OpenSea t={f * 3} y={-110} size={520} /></group>
      <SoftClouds y={-60} shift={f * speed} n={90} spread={220} />
      {children}
    </DayStage>
  </Freeze>
);

/** the hangar with its test stand at the origin */
export const HangarWorld: React.FC<{ f: number; pose: Pose; focus?: V3 | null; stand?: number; children?: React.ReactNode }> = ({ f, pose, focus = null, stand = 4.4, children }) => (
  <Freeze frame={f}>
    <DayStage sun={HANGAR_SUN} fog={HANGAR_FOG} fogColor={HANGAR_FOG_COLOR} shadowBox={7} shadowAt={[0, 1, 0]} focus={focus} grade="day">
      <Cam pose={pose} />
      <Hangar />
      <TestStand len={stand} />
      {children}
    </DayStage>
  </Freeze>
);

export default { k01 };
