/**
 * A test sheet for the daylight kit's nature pieces (three/daylight/nature.tsx, 2026-12-28), 1080×1920 over 90 frames.
 * Row 1: `RiverSurface` breaking round a 4 m pillar, seen 25 degrees down. Row 2: a `rockMaterial` cliff over an
 * `earthMaterial` cut face (alluvial layers) with a boulder. Row 3: `WaterBurst` from frame 0 beside an `Inrush` from
 * a wall, over the river. Row 4: concrete `Debris` from frame 0 falling and settling. Not part of any video.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { DayStage, ShotCamera, type V3 } from "../three/daylight/stage";
import { Debris, EARTH, earthMaterial, Inrush, RiverSurface, rockMaterial, WaterBurst } from "../three/daylight/nature";

const cam = (pos: V3, look: V3, fov = 34) => [{ from: 0, to: 200, pos: [pos, pos] as [V3, V3], look: [look, look] as [V3, V3], fov: [fov, fov] as [number, number] }];
const Row: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <AbsoluteFill style={{ top, height: 480 }}>
    <DayStage size={[1080, 480]} shadowBox={14} fog={{ near: 80, far: 260 }} quality="fast">{children}</DayStage>
  </AbsoluteFill>
);

export const DaylightNatureSheet: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps;
  const concrete = new THREE.MeshStandardMaterial({ color: "#a8a49c", roughness: 0.85 });
  return (
    <AbsoluteFill style={{ background: "#16202c" }}>
      <Row top={0}>
        <ShotCamera frame={f} shots={cam([0, 14, 30], [0, 0, 0])} />
        <RiverSurface size={[160, 90]} t={t} flow={[2.5, 0]} wave={0.5} scale={9} foam={0.35} murk={0.6} foamAt={[[0, 0, 2]]} />
        <mesh material={concrete} position={[0, 4, 0]} castShadow><cylinderGeometry args={[2, 2, 14, 40]} /></mesh>
      </Row>
      <Row top={480}>
        <ShotCamera frame={f} shots={cam([4, 6, 26], [0, 2, 0])} />
        <mesh material={rockMaterial({ tint: "#8d857a", scale: 8 })} position={[-9, 6, -6]} receiveShadow><boxGeometry args={[18, 14, 6]} /></mesh>
        <mesh material={earthMaterial({ top: 4, layers: EARTH.alluvial, depth: 14 })} position={[6, -3, -4]} receiveShadow><boxGeometry args={[16, 14, 2]} /></mesh>
        <mesh material={rockMaterial({ tint: "#7d776e", scale: 1.5, space: "object" })} position={[1, 0.6, 4]} castShadow><icosahedronGeometry args={[1.3, 3]} /></mesh>
        <mesh position={[0, -0.05, 0]} receiveShadow rotation-x={-Math.PI / 2} material={rockMaterial({ tint: "#9a8f80", scale: 4, cracks: 0.3 })}><planeGeometry args={[80, 60]} /></mesh>
      </Row>
      <Row top={960}>
        <ShotCamera frame={f} shots={cam([0, 7, 28], [0, 3, 0])} />
        <RiverSurface size={[120, 70]} t={t} flow={[1.2, 0]} wave={0.3} scale={8} foam={0.2} murk={0.5} />
        <WaterBurst at={[-5, 0, 0]} t={t} size={7} murk={0.5} />
        <mesh material={concrete} position={[9, 4, -2]}><boxGeometry args={[2, 10, 8]} /></mesh>
        <Inrush at={[7.9, 4, 0]} dir={[-1, 0.15, 0]} t={t} speed={7} radius={0.6} floorY={0} murk={0.5} />
      </Row>
      <Row top={1440}>
        <ShotCamera frame={f} shots={cam([0, 6, 18], [0, 2, 0])} />
        <mesh position={[0, -0.05, 0]} receiveShadow rotation-x={-Math.PI / 2} material={earthMaterial({ top: 0, layers: EARTH.deccan })}><planeGeometry args={[80, 60]} /></mesh>
        <Debris kind="concrete" at={[0, 7, 0]} t={t} area={[3, 1, 2]} size={0.6} floorY={0} />
        <Debris kind="rock" at={[-5, 5, -1]} t={t - 0.4} size={0.4} floorY={0} seed={2} />
      </Row>
    </AbsoluteFill>
  );
};
