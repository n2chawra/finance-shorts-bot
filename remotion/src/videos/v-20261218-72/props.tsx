// Shared sets for v-20261218-72 (Sholay's three clicks: one stop of the drum, not three bits of luck): our own rebuild
// of a ravine hideout at noon with the revolver on a flat rock, a gunsmith's workbench, the ravine's rim against the
// sky, and the ravine floor with the cylinder drawn giant. The revolver's six chambers: 0, 1, 2 empty (fired into the
// air), 3, 4, 5 loaded; the chamber in line with the barrel is `rot` (mod 6).
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { random } from "remotion";
import { BENCH_FOG, BENCH_FOG_COLOR, BENCH_SUN, Boulder, RAVINE, RAVINE_FOG, RAVINE_FOG_COLOR, RAVINE_SUN, Ravine, RavineRim, Scrub, Workbench } from "../../three/daylight/revolver";

export { Cam, camAt, k01 };
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };

export function figOf(p: { beat: { params?: unknown } }, key: string): string {
  const fig = (p.beat.params as { fig?: Record<string, string> } | undefined)?.fig;
  return fig?.[key] ?? "";
}

/** after the three shots into the air */
export const AFTER: boolean[] = [false, false, false, true, true, true];
export const FULL: boolean[] = [true, true, true, true, true, true];

/** one double-action pull starting at frame `s` (11 frames): the trigger goes back, the cylinder turns one chamber and
 * the hammer rises with it, then the hammer falls */
export function pullAt(f: number, s: number): { pull: number; turn: number; cock: number; fell: boolean } {
  const u = f - s;
  if (u < 0) return { pull: 0, turn: 0, cock: 0, fell: false };
  const pull = u < 7 ? u / 7 : Math.max(0, 1 - (u - 7) / 5);
  const turn = Math.min(1, u / 6);
  const cock = u < 7 ? u / 7 : 0;
  return { pull, turn, cock, fell: u >= 7 };
}
/** several pulls: the summed turn and the current trigger/hammer */
export function pulls(f: number, starts: number[]): { pull: number; turn: number; cock: number; lastFall: number } {
  let turn = 0, pull = 0, cock = 0, lastFall = -999;
  for (const s of starts) {
    const p = pullAt(f, s);
    turn += p.turn;
    if (f >= s && f < s + 12) { pull = p.pull; cock = p.cock; }
    if (p.fell) lastFall = s + 7;
  }
  return { pull, turn, cock, lastFall };
}

/** where the revolver lies on the rock table (on its side, barrel toward +x) and its scale */
export const ON_ROCK: V3 = [0, RAVINE.table[1] + 0.012, 0];
export const GUN_S = 0.1;
/** the revolver is turned on the rock so its length runs up a tall frame (barrel away from the camera) */
export const YAW = 1.15;
/** the revolver's local point → the world, lying on its side at `at` */
export const lying = (at: V3, x: number, y: number, z = 0): V3 => {
  const lx = x * GUN_S, lz = -y * GUN_S, c = Math.cos(YAW), s = Math.sin(YAW);
  return [at[0] + lx * c + lz * s, at[1] + z * GUN_S, at[2] - lx * s + lz * c];
};

export const RavineWorld: React.FC<{ f: number; pose: Pose; focus?: V3 | null; children?: React.ReactNode; overlay?: React.ReactNode }> = ({ f, pose, focus = null, children, overlay }) => (
  <Freeze frame={f}>
    <DayStage sun={RAVINE_SUN} fog={RAVINE_FOG} fogColor={RAVINE_FOG_COLOR} shadowBox={3} shadowAt={[0, 0.8, 0]} focus={focus} grade="day" overlay={overlay}>
      <Cam pose={pose} />
      <Ravine t={f} />
      {children}
    </DayStage>
  </Freeze>
);

export const BenchWorld: React.FC<{ f: number; pose: Pose; focus?: V3 | null; children?: React.ReactNode }> = ({ f, pose, focus = null, children }) => (
  <Freeze frame={f}>
    <DayStage sun={BENCH_SUN} fog={BENCH_FOG} fogColor={BENCH_FOG_COLOR} shadowBox={1.5} shadowAt={[0, 0.95, 0]} focus={focus} grade="day">
      <Cam pose={pose} />
      <Workbench />
      {children}
    </DayStage>
  </Freeze>
);

export const RimWorld: React.FC<{ f: number; pose: Pose; focus?: V3 | null; children?: React.ReactNode }> = ({ f, pose, focus = null, children }) => (
  <Freeze frame={f}>
    <DayStage sun={RAVINE_SUN} fog={{ near: 60, far: 300 }} fogColor={RAVINE_FOG_COLOR} shadowBox={3} shadowAt={[0, 1, 0]} focus={focus} grade="day">
      <Cam pose={pose} />
      <RavineRim />
      {/* dry scrub and loose stones at the foot of the rim's boulders */}
      {Array.from({ length: 12 }, (_, i) => <Scrub key={`rs${i}`} at={[-2.4 + i * 0.42 + random(`rsx${i}`) * 0.2, 0, -0.6 - random(`rsz${i}`) * 1.0]} s={0.5 + random(`rss${i}`) * 0.5} seed={`rsc${i}`} />)}
      {Array.from({ length: 26 }, (_, i) => <Boulder key={`rp${i}`} at={[-2.6 + random(`rpx${i}`) * 5.2, 0.05, -0.2 - random(`rpz${i}`) * 1.4]} s={0.06 + random(`rps${i}`) * 0.18} seed={`rpb${i}`} color={i % 2 ? "#9c7a55" : "#c4a074"} />)}
      {children}
    </DayStage>
  </Freeze>
);

/** the ravine floor for the giant drum */
export const FloorWorld: React.FC<{ f: number; pose: Pose; focus?: V3 | null; children?: React.ReactNode }> = ({ f, pose, focus = null, children }) => (
  <Freeze frame={f}>
    <DayStage sun={RAVINE_SUN} fog={RAVINE_FOG} fogColor={RAVINE_FOG_COLOR} shadowBox={5} shadowAt={[0, 1, 0]} focus={focus} grade="day">
      <Cam pose={pose} />
      <group position={[0, 0, -26]}><Ravine t={f} /></group>
      {/* stones and dry scrub scattered on the sand round the giant drum */}
      {Array.from({ length: 34 }, (_, i) => {
        const a = random(`fs${i}`) * Math.PI * 2, r = 1.7 + random(`fr${i}`) * 3.2;
        return <Boulder key={`fs${i}`} at={[Math.cos(a) * r, 0.04, Math.sin(a) * r]} s={0.08 + random(`fz${i}`) * 0.22} seed={`fl${i}`} color={i % 3 ? "#a3825c" : "#8c6c4a"} />;
      })}
      {Array.from({ length: 7 }, (_, i) => {
        const a = random(`fb${i}`) * Math.PI * 2, r = 2.4 + random(`fbr${i}`) * 2.2;
        return <Scrub key={`fb${i}`} at={[Math.cos(a) * r, 0, Math.sin(a) * r]} s={0.7 + random(`fbs${i}`) * 0.5} seed={`fsc${i}`} />;
      })}
      {children}
    </DayStage>
  </Freeze>
);

export default { k01 };

/** the barrel's direction on the rock (world, horizontal) */
export const BARREL_DIR: V3 = [Math.cos(YAW), 0, -Math.sin(YAW)];
/** a camera looking at `c` from behind the revolver's grip (so the barrel points up a tall frame), `dist` away, `elev`
 * radians above the rock, turned `az` radians round it */
export function over(c: V3, dist: number, elev: number, az = 0, fov = 22): Pose {
  const bx = -BARREL_DIR[0], bz = -BARREL_DIR[2];
  const ca = Math.cos(az), sa = Math.sin(az);
  const hx = bx * ca - bz * sa, hz = bx * sa + bz * ca;
  const h = dist * Math.cos(elev);
  return { pos: [c[0] + hx * h, c[1] + dist * Math.sin(elev), c[2] + hz * h], look: c, fov };
}
/** the middle of the revolver lying at `at` (between the grip and the muzzle) */
export const gunMid = (at: V3): V3 => lying(at, 0.3, -0.42);
