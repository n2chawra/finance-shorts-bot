// Thumbnail C (3D, P5 A becomes B, after the "tiny inside the familiar" frames of the topic's hits): a phone lying lit
// on the left, its screen's glass opening on the right into a grid of single grey atoms, a glowing seam between.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { glow, mat, Phone as PhoneModel, TECH, ThumbCamera, type V3 } from "../../three/index";
import { Atoms, Beam, Dust, latticePts } from "./kit";

export default function ThumbGlass(_: ThumbProps) {
  const pts = latticePts(11, 2, 14, 0.3).map((p): V3 => [p[0] + 2.2, p[1] + 0.15, p[2] - 0.6]);
  return (
    <group>
      <ThumbCamera target={[1.0, 0.4, 0]} dist={3.7} yaw={0.15} pitch={0.5} fov={40} shift={0.28} range={4} />
      <Dust f={0} spec={{ c: [1, 1, 0], r0: 2, r1: 9, size: 0.22, n: 3200, color: "#8fc2ff" }} />
      <mesh position={[1, -0.05, 0]} rotation-x={-Math.PI / 2} material={mat("clay", "#2a1e16", { roughness: 0.7 })}><planeGeometry args={[14, 10]} /></mesh>
      {Array.from({ length: 60 }, (_, i) => <mesh key={i} position={[-6 + i * 0.22, -0.04, 0]} material={glow(i % 2 ? "#9a7450" : "#5a4028", 0.9)}><boxGeometry args={[0.03, 0.002, 10]} /></mesh>)}
      <group position={[-0.6, 0, 0.3]} rotation-y={-0.3} scale={1.15}><PhoneModel glowScreen={1} /></group>
      <Beam a={[0.1, 0.32, 0.2]} b={[1.3, 0.5, 0.1]} r={0.04} color={TECH.amber} o={1} />
      <mesh position={[0.1, 0.32, 0.2]} material={glow(TECH.amber, 1)}><sphereGeometry args={[0.1, 12, 8]} /></mesh>
      <Atoms pts={pts} r={0.12} tone={(i) => (i % 7 === 3 ? 0.9 : i % 5 === 1 ? 0.45 : 0.05)} />
      <pointLight position={[2.4, 2, 0.5]} intensity={8} distance={6} color={TECH.cyan} />
    </group>
  );
}
