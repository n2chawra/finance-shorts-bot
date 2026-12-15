// Thumbnail A (3D, P3 scale shock, after Aevy TV's 0.69M data-centre building with its per-prompt figure, BBC's 2.09M
// laptop in a swirl of water and Hank Green's 6.3M water myth): one huge glowing water drop in front of a data-centre
// building whose roof tower pours vapour into the night; words left.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { glow, mat, rnd, TECH, ThumbCamera, type V3 } from "../../three/index";
import { Dots, Dust, FloorGrid, SkyDome } from "./kit";

export default function ThumbDrop(_: ThumbProps) {
  const mist = Array.from({ length: 40 }, (_, i): V3 => [2.6 + rnd("tm", i) * 2.5 + i * 0.05, 3.6 + rnd("tm", i + 40) * 4 + i * 0.08, -2.2 + (rnd("tm", i + 80) - 0.5) * 1.5]);
  const city = Array.from({ length: 260 }, (_, i): V3 => [(rnd("tc", i) - 0.5) * 60, 0.05, -8 - rnd("tc", i + 300) * 30]);
  return (
    <group>
      <SkyDome tint="#0a1426" key2="ThumbDrop" specks={2600} />
      <ThumbCamera target={[1.6, 2.6, 0]} dist={7.0} yaw={-0.35} pitch={0.32} fov={38} shift={0.3} range={7} />
      <Dust f={0} spec={{ c: [0, 2, 0], r0: 4, r1: 12, size: 0.12, n: 900, color: "#a8d8ff" }} />
      <Dots pts={city} color="#ffd59a" size={0.3} o={0.7} />
      {/* the building and its cooling tower, behind */}
      <group position={[2.8, 0, -2.8]}>
        <mesh position={[0, 1.6, 0]} material={mat("clay", "#262c36")}><boxGeometry args={[6.4, 3.2, 3]} /></mesh>
        {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-2.6 + i * 0.74, 1.7, 1.51]} material={glow(i % 2 ? "#5ad17a" : TECH.cyan, 0.85)}><boxGeometry args={[0.4, 1.8, 0.02]} /></mesh>)}
        <mesh position={[1.6, 4.0, -0.2]} material={mat("brushed", "#4a505a")}><boxGeometry args={[1.8, 1.6, 1.8]} /></mesh>
        <mesh position={[1.6, 4.85, -0.2]} rotation-x={Math.PI / 2} material={glow(TECH.cyan, 0.9)}><torusGeometry args={[0.8, 0.05, 6, 32]} /></mesh>
      </group>
      <Dots pts={mist.map(([x, y, z]): V3 => [x + 1.6, y + 0.6, z - 0.4])} color="#e6f0ff" size={1.4} o={0.4} />
      {/* the drop, in front */}
      <group position={[1.4, 2.1, 1.6]}>
        <mesh scale={[1, 1.15, 1]} material={mat("glossy", "#2a86e0", { emissive: "#1f6fd0", emissiveIntensity: 0.55, roughness: 0.1 })}><sphereGeometry args={[1.0, 48, 32]} /></mesh>
        <mesh position={[0, 1.18, 0]} material={mat("glossy", "#2a86e0", { emissive: "#1f6fd0", emissiveIntensity: 0.55, roughness: 0.1 })}><coneGeometry args={[0.69, 1.15, 48]} /></mesh>
        <mesh position={[-0.35, 0.4, 0.82]} material={glow("#ffffff", 0.9)}><sphereGeometry args={[0.14, 16, 12]} /></mesh>
        <mesh position={[0, -1.12, 0]} rotation-x={-Math.PI / 2} material={glow("#5ab8ff", 0.6)}><ringGeometry args={[1.0, 1.15, 48]} /></mesh>
      </group>
      <FloorGrid x0={-10} x1={10} z0={-8} z1={6} y={0.01} step={0.4} color="#2a4a70" o={0.7} />
      <pointLight position={[0.5, 3.5, 4]} intensity={3} distance={8} color="#bfe6ff" />
      <pointLight position={[5, 4, 1]} intensity={3} distance={8} color="#ffb070" />
    </group>
  );
}
