// Thumbnail B (3D, P3 scale contrast, after Curious Droid's 1.37M "SpaceX 33 vs NASA 5" and Tech Fans' 377K split):
// one huge F-1-sized bell glowing beside one small Raptor-sized bell, both firing, on a dark field; words left.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { TECH, ThumbCamera } from "../../three/index";
import { Dust, FloorGrid, SkyDome } from "./kit";
import { Flame, Nozzle } from "./rocket";

export default function ThumbVs(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#0c0a18" key2="ThumbVs" specks={2500} />
      <ThumbCamera target={[0.6, -0.3, 0]} dist={5.1} yaw={0.25} pitch={-0.05} fov={38} shift={0.28} range={3} />
      <Dust f={0} spec={{ c: [0, 0, 0], r0: 3, r1: 10, size: 0.1, n: 1400, color: "#e0d0ff" }} />
      <group position={[-0.2, 2.2, 0]}>
        <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.5, 0.55, 0.6, 24]} /><meshStandardMaterial color="#4a4f57" metalness={0.6} roughness={0.4} /></mesh>
        <Nozzle r={1.0} len={3.0} hot={0} lit={1} />
        <group position={[0, -3.0, 0]}><Flame f={0} k={0.7} r={1.0} len={3.2} seed={1} /></group>
      </group>
      <group position={[1.75, 0.4, 0.4]}>
        <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.18, 0.2, 0.24, 16]} /><meshStandardMaterial color="#5a6069" metalness={0.6} roughness={0.4} /></mesh>
        <Nozzle r={0.33} len={0.8} hot={0} lit={1} />
        <group position={[0, -0.8, 0]}><Flame f={0} k={0.7} r={0.33} len={1.6} seed={2} /></group>
      </group>
      <FloorGrid x0={-8} x1={8} z0={-6} z1={6} y={-2.2} step={0.2} color="#8a76c0" o={1} />
      <pointLight position={[-0.2, -1.5, 1.5]} intensity={8} distance={6} color="#ff9a40" />
      <pointLight position={[2.5, 1.5, 2]} intensity={4} distance={6} color={TECH.cyan} />
    </group>
  );
}
