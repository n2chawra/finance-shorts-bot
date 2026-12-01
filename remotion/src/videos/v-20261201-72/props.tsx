// Shared places for v-20261201-72: the classroom desk (Hook, Loop), the old editor's desk (Old, Patent), the street
// (Marbles, Puddle) and the cut-open tip in a studio (Ball, Roll, Seal).
import React from "react";
import { Cam, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { BallPen, Classroom, EditorDesk, InkLine, Notebook, OldStreet, PEN_FOG, PEN_SUN_CLASS, PEN_SUN_OLD, PEN_SUN_STREET, PEN_SUN_STUDIO, PenCup, TipPaper, TipSection } from "../../three/daylight/pen";
import { mottleMap } from "../../three/daylight/pin";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";

export { k01 };
export type { CamKey };
type Pose = { pos: V3; look: V3; fov: number };

/** The camera never settles (the motion gate, owner 2026-11-29: "the camera never stops"): a slow push toward the
 * look point and a slow sideways arc round it, small enough to keep the framing, on top of the beat's own moves. */
export function drift(pose: Pose, f: number): Pose {
  const d: V3 = [pose.pos[0] - pose.look[0], pose.pos[1] - pose.look[1], pose.pos[2] - pose.look[2]];
  const push = 1 - Math.min(0.1, f * 0.0012);
  const a = Math.sin(f * 0.035) * 0.07;
  const c = Math.cos(a), s = Math.sin(a);
  const x = d[0] * c - d[2] * s, z = d[0] * s + d[2] * c;
  return { pos: [pose.look[0] + x * push, pose.look[1] + d[1] * push + Math.sin(f * 0.05) * 0.01 * Math.hypot(...d), pose.look[2] + z * push], look: pose.look, fov: pose.fov };
}

/** the page's top surface, the row the pen writes on, where the line starts */
export const PAGE_Y = 0.66;
export const ROW_Z = 0;
export const LINE_X = 3;
/** the glass pen cup on the desk, and where the hero pen stands in it, point-down */
export const CUP: V3 = [-27, 0, -14];
export const IN_CUP: V3 = [-26, 0.9, -14];
/** the hook's opening view (the loop ends on it): the full pen standing point-down in the glass cup */
export const HOOK0: CamKey = { at: 0, pos: [-24.5, 9, 14], look: [-26.2, 7, -14], fov: 36 };

/** where the pen's point is at `s` along its route: 0 in the cup, 1 lifted out, 2 over the line's start, 3 on the
 * page; and its tilt */
export function penRoute(s: number): { at: V3; tilt: number } {
  const keys: { at: V3; tilt: number }[] = [
    { at: IN_CUP, tilt: 0.1 },
    { at: [-26, 17, -14], tilt: 0.15 },
    { at: [LINE_X, 4, ROW_Z], tilt: 0.35 },
    { at: [LINE_X, PAGE_Y, ROW_Z], tilt: 0.35 },
  ];
  const i = Math.max(0, Math.min(keys.length - 2, Math.floor(s)));
  const t = Math.max(0, Math.min(1, s - i));
  const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const a = keys[i]!, b = keys[i + 1]!;
  return { at: [a.at[0] + (b.at[0] - a.at[0]) * e, a.at[1] + (b.at[1] - a.at[1]) * e, a.at[2] + (b.at[2] - a.at[2]) * e], tilt: a.tilt + (b.tilt - a.tilt) * e };
}

/** the classroom desk: the pen cup, the notebook, the pen at its point `pen` (tilted), `line` how far the ink has run */
export const ClassDesk: React.FC<{ pose: Pose; pen: { at: V3; tilt: number }; line: number }> = ({ pose, pen, line }) => (
  <DayStage sun={PEN_SUN_CLASS} fog={PEN_FOG} shadowBox={30} shadowAt={[-12, 0, -6]}>
    <Cam pose={pose} />
    <Classroom />
    <Notebook at={[0, 0, 4]} />
    <InkLine from={[LINE_X, PAGE_Y, ROW_Z]} len={line} />
    <PenCup at={CUP} />
    {/* two more pens in the cup, point-down */}
    <group position={[-28.2, 0.9, -13.2]} rotation-z={0.18} rotation-x={-0.1}><BallPen ink={0.6} /></group>
    <group position={[-27.4, 0.9, -15.4]} rotation-z={-0.12} rotation-x={0.16}><BallPen ink={0.4} /></group>
    <group position={pen.at} rotation-y={-0.25} rotation-z={-pen.tilt}><BallPen ink={0.92} /></group>
  </DayStage>
);

export const OldDesk: React.FC<{ pose: Pose; children?: React.ReactNode }> = ({ pose, children }) => (
  <DayStage sun={PEN_SUN_OLD} fog={PEN_FOG} shadowBox={40} shadowAt={[0, 0, 0]}>
    <Cam pose={pose} />
    <EditorDesk />
    {children}
  </DayStage>
);

export const Street: React.FC<{ pose: Pose; children?: React.ReactNode }> = ({ pose, children }) => (
  <DayStage sun={PEN_SUN_STREET} fog={PEN_FOG} shadowBox={200} shadowAt={[-60, 0, 0]}>
    <Cam pose={pose} />
    <OldStreet />
    {/* an old wooden doorway in the house front */}
    <mesh position={[-150, 110, -98]} castShadow><boxGeometry args={[90, 220, 6]} /><meshStandardMaterial color="#4a2c1a" roughness={0.6} /></mesh>
    {children}
  </DayStage>
);

/** the cut-open tip, scaled TS (the ball's radius in cm), its ball touching the paper at the origin when `lift` is 0 */
export const TS = 3;
export const TipStudio: React.FC<{ pose: Pose; spin?: number; seat?: number; film?: number; ballY?: number; lift?: number; paper?: number; travel?: number }> = ({
  pose, spin = 0, seat = 0, film = 1, ballY = 0, lift = 0, paper = 0, travel = 0,
}) => (
  <DayStage sun={PEN_SUN_STUDIO} fog={PEN_FOG} shadowBox={40} shadowAt={[0, 10, 0]}>
    <Cam pose={pose} />
    <mesh position={[0, 60, -80]} receiveShadow><planeGeometry args={[600, 400]} /><meshStandardMaterial map={mottleMap("#5f6e7c", "tipstudio2", [3, 2], 0.14)} roughness={0.95} /></mesh>
    <mesh position={[0, -0.4, 0]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[600, 300]} /><meshStandardMaterial map={mottleMap("#8f9ba6", "tipfloor2", [4, 2], 0.14)} roughness={0.95} /></mesh>
    {paper > 0 && <group position={[-travel, 0, 0]} scale={[1, 1, paper]}><TipPaper y={0} len={travel} /></group>}
    <group position={[0, TS + lift * 4, 0]} scale={TS}>
      <TipSection spin={spin} seat={seat} film={film} ballY={ballY} />
    </group>
  </DayStage>
);

export default ClassDesk;
