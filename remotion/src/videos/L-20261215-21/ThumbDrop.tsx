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
      <ThumbCamera target={[1.3, 2.0, 0]} dist={6.0} yaw={0.18} pitch={0.08} fov={38} shift={0.3} range={6} />
      <Dust f={0} spec={{ c: [0, 2, 0], r0: 4, r1: 12, size: 0.12, n: 900, color: "#a8d8ff" }} />
      <Dots pts={city} color="#ffd59a" size={0.3} o={0.7} />
      {/* the building and its cooling tower */}
      <group position={[2.6, 0, -2.6]}>
        <mesh position={[0, 1.4, 0]} material={mat("clay", "#20252e")}><boxGeometry args={[5.2, 2.8, 3]} /></mesh>
        {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[-2.1 + i * 0.7, 1.6, 1.51]} material={glow(i % 2 ? "#5ad17a" : TECH.cyan, 0.8)}><boxGeometry args={[0.4, 1.4, 0.02]} /></mesh>)}
        <mesh position={[1.0, 3.6, -0.2]} material={mat("brushed", "#4a505a")}><boxGeometry args={[1.6, 1.6, 1.6]} /></mesh>
        <mesh position={[1.0, 4.5, -0.2]} rotation-x={Math.PI / 2} material={glow(TECH.cyan, 0.9)}><torusGeometry args={[0.72, 0.05, 6, 32]} /></mesh>
      </group>
      <Dots pts={mist} color="#e6f0ff" size={1.4} o={0.4} />
      {/* the drop */}
      <group position={[-0.2, 2.3, 1.4]}>
        <mesh scale={[1, 1.15, 1]} material={glow("#5ab8ff", 0.9)}><sphereGeometry args={[1.05, 48, 32]} /></mesh>
        <mesh position={[0, 1.25, 0]} material={glow("#5ab8ff", 0.9)}><coneGeometry args={[0.72, 1.2, 48]} /></mesh>
        <mesh position={[-0.35, 0.35, 0.8]} material={glow("#ffffff", 0.8)}><sphereGeometry args={[0.18, 16, 12]} /></mesh>
      </group>
      <FloorGrid x0={-10} x1={10} z0={-8} z1={6} y={0.01} step={0.4} color="#2a4a70" o={0.7} />
      <pointLight position={[-0.2, 2.3, 3]} intensity={6} distance={7} color="#5ab8ff" />
      <pointLight position={[4, 4, 1]} intensity={3} distance={8} color="#ffb070" />
    </group>
  );
}
