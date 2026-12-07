// Shared sets for v-20261207-71 (the bullet train's Narmada bridge stands on hollow wells sunk into the riverbed):
// the brown Narmada at dawn with the bridge half built along x (finished piers and spans at -x, open wells with
// crane barges at +x), the hero well at x = 0; and the riverbed cut open at z = 0 for the section beats.
// Cameras sit at +z looking toward -z.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { BulletTrain, CraneBarge, Grab, FarBanks, FinishedBridge, Gush, NarmadaWater, NM, NM_SUN, RimWorkers, SandIsland, Well, boomTip } from "../../three/daylight/narmada";

export { Cam, camAt, k01, NM };
export type { CamKey };

/** the piers already standing (x) */
export const PIERS = [-50, -100, -150, -200, -250, -300, -350, -400, -450];
/** the hook's first view (the loop ends on it): beside the hero well, low over the water */
export const FIRST: CamKey = { at: 0, pos: [13, 5.5, 20], look: [0, 1.6, 0], fov: 42 };

/** boom yaw and luff for a crane barge at (bx, bz) to hang its hook over (tx, tz) */
export function aim(bx: number, bz: number, tx: number, tz: number): { yaw: number; luff: number } {
  const yaw = Math.atan2(-(tz - bz), tx - bx);
  const d = Math.hypot(tx - bx, tz - bz) - 3;
  return { yaw, luff: Math.acos(Math.min(0.98, Math.max(0.2, d / 30))) };
}
export { boomTip };

/** the pale see-through future train gliding over the finished spans (the line is not open yet) */
export const FutureTrain: React.FC<{ f: number; x0?: number; v?: number }> = ({ f, x0 = -120, v = -0.9 }) => (
  <BulletTrain x={x0 + v * f} dir={-1} cars={4} ghost={1} />
);

/** the other wells still being sunk (x = 50, 100), each on a sand island with its crane barge */
export const OtherWells: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {[50, 100].map((x, i) => {
      const a = aim(x - 4, -24, x, 0);
      const hy = 4 + 3 * Math.sin(f * 0.03 + i * 2);
      return (
        <group key={x}>
          <SandIsland x={x} />
          <Well x={x} top={5 - i} bottom={-25} water={0} />
          <CraneBarge x={x - 4} z={-24} yaw={a.yaw} luff={a.luff} hook={[x, hy, 0]} f={f + i * 30} />
          <Grab at={[x, hy, 0]} open={0.2} load={0.8} />
        </group>
      );
    })}
  </group>
);

/** the open river at dawn: water, banks, the finished bridge, the other wells */
export const River: React.FC<{ f: number; look: V3; sun?: V3; fogColor?: string; others?: boolean; train?: boolean; children: React.ReactNode }> = ({ f, look, sun = NM_SUN, fogColor = "#e6dac4", others = true, train = true, children }) => (
  <Freeze frame={f}>
    <DayStage sun={sun} fog={{ near: 120, far: 700 }} fogColor={fogColor} shadowBox={90} shadowAt={[look[0], 0, look[2] * 0.4]}>
      <NarmadaWater f={f} />
      <FarBanks />
      <FinishedBridge xs={PIERS} />
      {others && <OtherWells f={f} />}
      {train && <FutureTrain f={f} />}
      {children}
    </DayStage>
  </Freeze>
);

/** the riverbed cut open at z = 0 */
export const Cutaway: React.FC<{ f: number; look: V3; children: React.ReactNode }> = ({ f, look, children }) => (
  <Freeze frame={f}>
    <DayStage sun={NM_SUN} fog={{ near: 260, far: 1100 }} fogColor="#e6dac4" shadowBox={110} shadowAt={[look[0], look[1], -10]}>
      <NarmadaWater f={f} cut />
      {children}
    </DayStage>
  </Freeze>
);

/** the hero well lurching down at frame f (the hook; the loop ends on it): its top, and the gush ages */
export function lurch(f: number, second: number): { top: number; jolt: number; ages: number[] } {
  const a = k01(f, -6, 9), b = k01(f, second, 9);
  const top = 3.6 - 0.9 * a - 1.2 * b;
  const jolt = -0.25 * Math.max(0, Math.sin(Math.max(0, f + 6) * 0.5)) * Math.exp(-Math.max(0, f + 6) / 6) - 0.3 * Math.max(0, Math.sin(Math.max(0, f - second) * 0.5)) * Math.exp(-Math.max(0, f - second) / 6);
  return { top, jolt, ages: [f + 6, f - second] };
}

/** the hook's set: the hero well lurching, workers on its rim, its crane barge lifting the grab out */
export const HookSet: React.FC<{ f: number; second: number }> = ({ f, second }) => {
  const l = lurch(f, second);
  const a = aim(0, -24, 0, 0);
  const gy = -4 + 12 * k01(f, second - 20, 40);
  return (
    <group>
      <Well top={l.top + l.jolt} bottom={l.top - 30} water={0} />
      <RimWorkers top={l.top + l.jolt} f={f} jolt={l.jolt} />
      {l.ages.map((g, i) => <Gush key={i} age={g} amt={i === 0 ? 0.8 : 1} />)}
      <CraneBarge x={0} z={-24} yaw={a.yaw} luff={a.luff} hook={[0, gy, 0]} f={f} />
      <Grab at={[0, gy, 0]} open={0.15} load={1} />
    </group>
  );
};

export default {};

/** a slow orbit round the look point added to any pose, so a held shot keeps moving (`rate` radians a frame) */
export function orbit(pose: { pos: V3; look: V3; fov: number }, f: number, rate = 0.004, lift = 0.02): { pos: V3; look: V3; fov: number } {
  const [px, py, pz] = pose.pos, [lx, , lz] = pose.look;
  const a = f * rate, dx = px - lx, dz = pz - lz;
  return { ...pose, pos: [lx + dx * Math.cos(a) - dz * Math.sin(a), py + f * lift, lz + dx * Math.sin(a) + dz * Math.cos(a)] };
}
