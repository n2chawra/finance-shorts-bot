// Shared sets for v-20261217-71 (why every milk pouch is the same though the milk comes from thousands of animals): the
// village society at dawn (the counter along x at z = 0, its front at z = 0.4, the farmers on the +z side), the society's
// chilling room, the highway, and the district dairy's process hall. Each world freezes the stage on the story frame.
import React from "react";
import { AbsoluteFill, Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { Person } from "../../three/daylight/models";
import { Bovine, ChillRoom, DAIRY_FOG, DAIRY_FOG_COLOR, DAIRY_SUN, HALL_FOG, HALL_FOG_COLOR, HALL_SUN, Highway, MilkCan, ProcessHall, SOC, VillageSociety } from "../../three/daylight/dairy";

export { Cam, camAt, k01 };
export { Cap } from "../../three/daylight/dairy";
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };

export const BOARD_LABEL = "दूध उत्पादक सहकारी मंडली";
export const POUCH_WORD = "दूध";

export function figOf(p: { beat: { params?: unknown } }, key: string): string {
  const fig = (p.beat.params as { fig?: Record<string, string> } | undefined)?.fig;
  return fig?.[key] ?? "";
}
export const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const blend = (a: Pose, b: Pose, k: number): Pose => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k });

/** the hook's first view and the payoff's last: close on the two pouches on the counter, the queue soft behind */
export const FIRST: CamKey = { at: 0, pos: [0.75, 1.62, 1.95], look: [-0.3, 1.38, 0.1], fov: 40 };
/** where the pouches stand on the counter, clear of the tank's pipe */
export const PCH: V3 = [0.45, 1.05, 0.18];
/** the close on the two pouches (the hook's end and the payoff's last frame) */
export const PCH_CLOSE = { pos: [0.56, 1.42, 1.78] as V3, look: [0.45, 1.2, 0.18] as V3, fov: 36 };

/** the society wide: the counter, the queue and the herd under the neem */
export const WIDE: CamKey = { at: 0, pos: [-1.2, 2.6, 9.6], look: [-2.4, 1.3, 0.6], fov: 44 };

/** a farmer in the queue with a can at his feet; `i` picks his clothes */
const SHIRTS = ["#f2efe6", "#c9563a", "#3d6e9e", "#e8d27a", "#6a8f4e"];
export const Farmer: React.FC<{ at: V3; i: number; carry?: boolean }> = ({ at, i, carry = false }) => (
  <group>
    <Person feet={at} yaw={Math.PI / 2} shirt={SHIRTS[i % SHIRTS.length]} lean={0.05}
      hands={carry ? [[at[0] - 0.12, 0.62, at[2] - 0.3], [at[0] + 0.12, 0.62, at[2] - 0.3]] : [[at[0] - 0.25, 0.85, at[2] - 0.05], [at[0] + 0.25, 0.85, at[2] - 0.05]]} />
    <MilkCan at={[at[0] + (carry ? 0 : 0.35), carry ? 0.3 : 0, at[2] - (carry ? 0.3 : 0.1)]} s={carry ? 0.7 : 1} />
  </group>
);

/** the queue in front of the counter; `move` 0..1 steps it forward one place */
export const Queue: React.FC<{ move?: number }> = ({ move = 0 }) => (
  <group>
    {[0, 1, 2, 3, 4].map((i) => <Farmer key={i} at={[3.2 + i * 0.95 - 0.95 * move, 0, 1.35 + (i % 2) * 0.15]} i={i + 1} />)}
  </group>
);

/** the farmer at the grille, tipping his can into the collection tank on `tip` 0..1 */
export const Pourer: React.FC<{ tip: number }> = ({ tip }) => {
  const a = 1.6 * tip;
  const can: V3 = [SOC.grille[0] + 0.25, 1.15 + 0.15 * tip, 0.35];
  return (
    <group>
      <Person feet={[SOC.grille[0] + 0.35, 0, 1.05]} yaw={Math.PI / 2} shirt="#f2efe6" lean={0.18 * tip}
        hands={[[can[0] - 0.12, can[1] + 0.35, can[2] + 0.05], [can[0] + 0.15, can[1] + 0.05, can[2] + 0.1]]} />
      <MilkCan at={can} tip={a} s={0.8} />
      {tip > 0.6 && <mesh position={[SOC.grille[0] + 0.05, 1.45, 0.17]}><cylinderGeometry args={[0.025, 0.03, 0.5, 10]} /><meshStandardMaterial color="#f8f7f2" roughness={0.3} /></mesh>}
    </group>
  );
};

type WorldProps = { f: number; pose: Pose; focus?: V3 | null; overlay?: React.ReactNode; children?: React.ReactNode };

/** the society's big herd: rows of buffaloes and cows tied in the open yard left of the counter, receding toward the
 * fields, each breathing and nodding on its own seed (the "thousands" of the hook) */
export const Herd: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {Array.from({ length: 30 }, (_, i) => {
      const row = Math.floor(i / 5), col = i % 5;
      const x = -4.6 - col * 2.0 - (row % 2) * 1.0 - row * 0.6;
      const z = 6.2 - row * 2.4 + ((i * 37) % 7) * 0.1;
      return <Bovine key={i} at={[x, 0, z]} yaw={-1.25 + ((i * 13) % 7) * 0.12 - (i % 3 === 1 ? 0.5 : 0)} kind={(i * 7) % 3 === 0 ? "cow" : "buffalo"} t={f} seed={i + 1} />;
    })}
  </group>
);

/** the society's board: narrower than the kit's default so it reads whole in a vertical frame, over the grille side */
export const BOARD_AT: V3 = [-0.75, 2.72, -0.62];
export const BOARD_W = 2.1;

/** the village society at dawn, with its big herd in the yard */
export const SocietyWorld: React.FC<WorldProps & { boardText: string; boardK?: number; boardHit?: number }> = ({ f, pose, focus = null, overlay, children, boardText, boardK = 1, boardHit = 0 }) => (
  <Freeze frame={f}>
    <DayStage sun={DAIRY_SUN} fog={DAIRY_FOG} fogColor={DAIRY_FOG_COLOR} shadowBox={9} shadowAt={[pose.look[0], 0, pose.look[2]]} focus={focus} overlay={overlay}>
      <Cam pose={pose} />
      <VillageSociety f={f} label={BOARD_LABEL} text={boardText} boardK={boardK} boardHit={boardHit} herd={false} boardAt={BOARD_AT} boardW={BOARD_W} />
      <Herd f={f} />
      {children}
    </DayStage>
  </Freeze>
);

/** the society's chilling room */
export const ChillWorld: React.FC<WorldProps> = ({ f, pose, focus = null, overlay, children }) => (
  <Freeze frame={f}>
    <DayStage sun={HALL_SUN} fog={HALL_FOG} fogColor={HALL_FOG_COLOR} shadowBox={6} shadowAt={[pose.look[0], 0, pose.look[2]]} focus={focus} overlay={overlay}>
      <Cam pose={pose} />
      <ChillRoom />
      {children}
    </DayStage>
  </Freeze>
);

/** the highway at sunrise */
export const RoadWorld: React.FC<WorldProps> = ({ f, pose, focus = null, overlay, children }) => (
  <Freeze frame={f}>
    <DayStage sun={DAIRY_SUN} fog={{ near: 40, far: 260 }} fogColor={DAIRY_FOG_COLOR} shadowBox={14} shadowAt={[pose.look[0], 0, pose.look[2]]} focus={focus} overlay={overlay}>
      <Cam pose={pose} />
      <Highway f={f} />
      {children}
    </DayStage>
  </Freeze>
);

/** the dairy's process hall */
export const HallWorld: React.FC<WorldProps> = ({ f, pose, focus = null, overlay, children }) => (
  <Freeze frame={f}>
    <DayStage sun={HALL_SUN} fog={HALL_FOG} fogColor={HALL_FOG_COLOR} shadowBox={7} shadowAt={[pose.look[0], 0, pose.look[2]]} focus={focus} overlay={overlay}>
      <Cam pose={pose} />
      <ProcessHall />
      {children}
    </DayStage>
  </Freeze>
);

/** a white flash on a cut inside a beat */
export const CutFlash: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const k = Math.max(0, 1 - Math.abs(f - at) / 5);
  return k > 0 ? <AbsoluteFill style={{ background: "#fffdf6", opacity: 0.55 * k, pointerEvents: "none" }} /> : null;
};

export default { k01 };
