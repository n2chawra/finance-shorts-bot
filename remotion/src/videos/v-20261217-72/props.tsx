// Shared sets for v-20261217-72 (only one stroke in four pushes; the flywheel carries the rest): the village road at
// morning (the bike heading +x), the tea stall beside it, and the mechanic's workbench where the same engine sits cut open.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { Engine4, ROAD_FOG, ROAD_FOG_COLOR, ROAD_SUN, SHOP_FOG, SHOP_FOG_COLOR, SHOP_SUN, VillageRoad, Workshop } from "../../three/daylight/bike";

export { Cam, camAt, k01 };
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };
export const TAU = Math.PI * 2;

export function figOf(p: { beat: { params?: unknown } }, key: string): string {
  const fig = (p.beat.params as { fig?: Record<string, string> } | undefined)?.fig;
  return fig?.[key] ?? "";
}

/** the engine on the bench: crank centre in the world, and its scale (engine units → metres) */
export const BENCH_AT: V3 = [0, 1.2, -0.6];
export const BENCH_S = 0.62;
/** a world point from engine units */
export const eng = (x: number, y: number, z = 0): V3 => [BENCH_AT[0] + x * BENCH_S, BENCH_AT[1] + y * BENCH_S, BENCH_AT[2] + z * BENCH_S];
/** framings on the bench engine */
export const BENCH_MED: CamKey = { at: 0, pos: [0.9, 1.75, 2.0], look: [0, 1.65, -0.6], fov: 38 };
export const BENCH_HEAD: CamKey = { at: 0, pos: [0.35, 2.05, 0.9], look: [0, 2.0, -0.55], fov: 34 };
export const BENCH_BACK: CamKey = { at: 0, pos: [1.6, 1.7, -2.2], look: [0, 1.3, -0.8], fov: 38 };

/** a camera pose given relative to a moving point (keys in offsets from `x` along the road) */
export const relCam = (f: number, keys: CamKey[], x: number, glide = 26): Pose => {
  const p = camAt(f, keys, glide);
  return { pos: [p.pos[0] + x, p.pos[1], p.pos[2]], look: [p.look[0] + x, p.look[1], p.look[2]], fov: p.fov };
};

/** the bike's x on the road at frame f (it rides at `v` metres a frame from `x0`) */
export const bikeX = (f: number, x0 = -6, v = 0.18) => x0 + f * v;

/** a roadside two-wheeler garage: an oil-stained floor, a blue corrugated shutter, a stack of tyres, a red engine stand
 * under the engine (instead of the bench) and a hanging work lamp */
const Garage: React.FC = () => (
  <group>
    <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#4b4a48" roughness={0.9} /></mesh>
    <mesh position={[0.8, 0.012, 0.4]} rotation-x={-Math.PI / 2}><circleGeometry args={[0.7, 32]} /><meshStandardMaterial color="#2a2826" roughness={0.6} /></mesh>
    <mesh position={[0, 2.5, -2.4]} receiveShadow><boxGeometry args={[16, 5, 0.1]} /><meshStandardMaterial color="#2f6fb8" roughness={0.55} metalness={0.3} /></mesh>
    {Array.from({ length: 40 }, (_, i) => <mesh key={i} position={[-8 + i * 0.4, 2.5, -2.33]}><boxGeometry args={[0.06, 5, 0.04]} /><meshStandardMaterial color="#255a99" roughness={0.5} metalness={0.3} /></mesh>)}
    {[0, 1, 2, 3].map((i) => <mesh key={`t${i}`} position={[-1.6, 0.14 + i * 0.22, -1.6]} rotation-x={Math.PI / 2}><torusGeometry args={[0.32, 0.11, 12, 28]} /><meshStandardMaterial color="#1b1b1c" roughness={0.9} /></mesh>)}
    {[-0.28, 0.28].map((x) => <mesh key={x} position={[x, 0.45, -0.6]} castShadow><boxGeometry args={[0.07, 0.9, 0.5]} /><meshStandardMaterial color="#c8312b" roughness={0.5} metalness={0.3} /></mesh>)}
    <mesh position={[0, 0.9, -0.6]} castShadow><boxGeometry args={[0.7, 0.06, 0.5]} /><meshStandardMaterial color="#c8312b" roughness={0.5} metalness={0.3} /></mesh>
    <mesh position={[0.9, 3.4, 0.2]}><cylinderGeometry args={[0.18, 0.28, 0.25, 20, 1, true]} /><meshStandardMaterial color="#e0b030" roughness={0.5} side={2} /></mesh>
    <mesh position={[0.9, 3.27, 0.2]}><sphereGeometry args={[0.08, 12, 8]} /><meshStandardMaterial color="#fff6d8" emissive="#fff0c0" emissiveIntensity={1.4} /></mesh>
  </group>
);

/** the bench world: the workshop and the engine at crank angle `th` */
export const BenchWorld: React.FC<{ f: number; pose: Pose; th: number; spark?: number; flyK?: number; flyGlow?: number; heat?: number; injector?: number; hit?: number; focus?: V3 | null; overlay?: React.ReactNode; children?: React.ReactNode; boom?: number; spin?: number; stopMark?: number; caseO?: number; dial?: number; dialDark?: number; garage?: boolean }> = ({ f, pose, th, spark, flyK = 0, flyGlow = 0, heat = 0, injector, hit, focus, overlay, children, boom = 0, spin = 0, stopMark = 0, caseO, dial = 0, dialDark = 0, garage = false }) => (
  <Freeze frame={f}>
    <DayStage sun={SHOP_SUN} fog={SHOP_FOG} fogColor={SHOP_FOG_COLOR} shadowBox={4} shadowAt={[0, 0.9, -0.6]} focus={focus === undefined ? eng(0, 1.3) : focus} overlay={overlay}>
      <Cam pose={pose} />
      {garage ? <Garage /> : <Workshop />}
      <group position={BENCH_AT} scale={BENCH_S}>
        <Engine4 rich f={f} th={th} spark={spark} flyK={flyK} flyGlow={flyGlow} heat={heat} injector={injector} hit={hit} boom={boom} spin={spin} stopMark={stopMark} caseO={caseO} dial={dial} dialDark={dialDark} />
      </group>
      {children}
    </DayStage>
  </Freeze>
);

/** the road world */
export const RoadWorld: React.FC<{ f: number; pose: Pose; focus?: V3 | null; overlay?: React.ReactNode; children?: React.ReactNode }> = ({ f, pose, focus = null, overlay, children }) => (
  <Freeze frame={f}>
    <DayStage sun={ROAD_SUN} fog={ROAD_FOG} fogColor={ROAD_FOG_COLOR} shadowBox={6} shadowAt={[pose.look[0], 0, pose.look[2]]} focus={focus} overlay={overlay}>
      <Cam pose={pose} />
      <VillageRoad stallX={14} />
      {children}
    </DayStage>
  </Freeze>
);

/** the small engine inside the bike (bike coordinates), seen through its ghosted casing */
export const BikeEngine: React.FC<{ f: number; th: number; o: number; flyK?: number; spark?: number; hit?: number; boom?: number; spin?: number; heat?: number; flyGlow?: number }> = ({ f, th, o, flyK = 0, spark, hit, boom = 0, spin = 0, heat = 0, flyGlow = 0 }) => o > 0.02 ? (
  <group position={[0.1, 0.36, 0.06]} rotation-z={-0.35} scale={0.2 * o}>
    <Engine4 rich f={f} th={th} cut={1} flyK={flyK} spark={spark} hit={hit} boom={boom} spin={spin} heat={heat} flyGlow={flyGlow} caseO={0.3} />
  </group>
) : null;

export default { k01 };
