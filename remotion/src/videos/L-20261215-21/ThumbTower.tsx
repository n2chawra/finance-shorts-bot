// Thumbnail C (3D, P6 one labelled secret, after the 1.02M demand video's cut-open chip and Aevy TV's 0.69M building with
// one pointer): the data-centre building cut open, its hall of racks lit, a ring round the roof's cooling tower where the
// water leaves as vapour.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { glow, mat, rnd, TECH, ThumbCamera, type V3 } from "../../three/index";
import { Beam, Dots, Dust, FloorGrid, SkyDome } from "./kit";

export default function ThumbTower(_: ThumbProps) {
  const mist = Array.from({ length: 50 }, (_, i): V3 => [2.4 + rnd("cm", i) * 1.8 + i * 0.04, 6.4 + rnd("cm", i + 50) * 4 + i * 0.05, -0.6 + (rnd("cm", i + 100) - 0.5) * 1.6]);
  const rain = Array.from({ length: 40 }, (_, i): V3 => [2.4 + (rnd("cr", i) - 0.5) * 1.8, 5.4 + rnd("cr", i + 40) * 2.4, -0.6 + (rnd("cr", i + 80) - 0.5) * 1.8]);
  return (
    <group>
      <SkyDome tint="#0b1420" key2="ThumbTower" specks={2600} />
      <ThumbCamera target={[1.2, 3.6, 0]} dist={13} yaw={0.3} pitch={0.18} fov={38} shift={0.3} range={10} />
      <Dust f={0} spec={{ c: [0, 3, 0], r0: 5, r1: 16, size: 0.14, n: 900, color: "#a8d8ff" }} />
      <mesh position={[0, 0.1, 0]} material={mat("clay", "#1a1e26")}><boxGeometry args={[9, 0.2, 5]} /></mesh>
      <mesh position={[0, 2.5, -2.5]} material={mat("clay", "#20252e")}><boxGeometry args={[9, 5, 0.2]} /></mesh>
      <mesh position={[0, 5, 0]} material={mat("clay", "#2a2f38")}><boxGeometry args={[9.3, 0.25, 5.3]} /></mesh>
      {[-1.1, 0.9].map((z, r) => Array.from({ length: 6 }, (_, i) => (
        <group key={`${r}-${i}`} position={[-3.2 + i * 1.15, 0, z]}>
          <mesh position={[0, 1.35, 0]} material={mat("brushed", "#15181e")}><boxGeometry args={[0.8, 2.5, 1.1]} /></mesh>
          <mesh position={[0, 1.35, 0.56]} material={glow(i % 2 ? "#5ad17a" : TECH.cyan, 0.85)}><boxGeometry args={[0.6, 2.2, 0.01]} /></mesh>
        </group>
      )))}
      <Beam a={[3.4, 0.6, 2]} b={[3.4, 5.6, 2]} r={0.14} color="#ff6a4a" o={0.9} />
      <Beam a={[3.9, 0.6, 2]} b={[3.9, 5.4, 2]} r={0.14} color="#3fa9ff" o={0.9} />
      <group position={[2.4, 5, -0.6]}>
        {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz], i) => <mesh key={i} position={[sx! * 1.1, 1.3, sz! * 1.1]} material={mat("brushed", "#4a505a")}><boxGeometry args={[0.1, 2.6, 0.1]} /></mesh>)}
        <mesh position={[0, 2.9, 0]} material={mat("brushed", "#3a404a")}><cylinderGeometry args={[1.0, 1.1, 0.6, 32, 1, true]} /></mesh>
        <mesh position={[0, 0.25, 0]} material={glow("#3fa9ff", 0.7)}><boxGeometry args={[2.1, 0.3, 2.1]} /></mesh>
      </group>
      <Dots pts={rain} color="#a8dcff" size={0.14} o={0.95} />
      <Dots pts={mist} color="#e6f0ff" size={1.5} o={0.45} />
      <FloorGrid x0={-12} x1={12} z0={-8} z1={8} y={0.01} step={0.6} color="#2a4a70" o={0.6} />
      <pointLight position={[2.4, 7, 2]} intensity={5} distance={9} color="#bfe6ff" />
      <pointLight position={[-2, 3, 4]} intensity={3} distance={9} color="#ffb070" />
    </group>
  );
}
