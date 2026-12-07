// Thumbnail B (3D, P3 scale, after VISION's 11.9M "How The Internet Travels Across Oceans" (the huge coil of cable) and
// Map Men's cable held against the map): one thin cable glowing across a vast dark sea floor, a ship tiny on the
// surface far above.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { glow, mat, TECH, ThumbCamera } from "../../three/index";
import { Dust } from "./kit";
import { FloorGrid, grainTexture, SkyDome } from "./kit";
import { Seabed } from "./sea";

export default function ThumbSeabed(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#06233a" key2="ThumbSeabed" specks={5000} />
      <ThumbCamera target={[1.5, 0.8, 0]} dist={6.5} yaw={0.55} pitch={0.2} fov={42} shift={0.3} range={8} />
      <Seabed size={80} seed="thumb-bed" />
      <Dust f={0} spec={{ c: [0, 4, 0], r0: 3, r1: 14, size: 0.25, n: 600, color: "#9fd4f0" }} />
      <mesh position={[0, 0.25, 0]} rotation-z={Math.PI / 2} material={mat("glossy", "#111318")}><cylinderGeometry args={[0.25, 0.25, 60, 32]} /></mesh>
      <mesh position={[0, 0.5, 0]} material={glow(TECH.cyan, 1)}><boxGeometry args={[60, 0.05, 0.1]} /></mesh>
      {Array.from({ length: 30 }, (_, i) => <mesh key={i} position={[-14 + i, 0.52, 0]} material={glow("#ffffff", 1)}><boxGeometry args={[0.35, 0.05, 0.11]} /></mesh>)}
      <FloorGrid x0={-14} x1={14} z0={-10} z1={10} y={0.01} step={0.5} color="#4f88a8" o={1} />
      <pointLight position={[3, 1, 1.5]} intensity={6} distance={6} color={TECH.cyan} />
      {/* the surface far above, a tiny ship on it */}
      <mesh position={[0, 9, 0]} rotation-x={Math.PI / 2} material={mat("glass", "#3a8ac0", { opacity: 0.3, side: 2 })}><planeGeometry args={[80, 80]} /></mesh>
      <mesh position={[-4, 9.2, -3]} material={mat("clay", "#0b1620")}><boxGeometry args={[2.2, 0.35, 0.6]} /></mesh>
      <pointLight position={[2, 2, 3]} intensity={8} distance={10} color={TECH.cyan} />
      <pointLight position={[-4, 9, -2]} intensity={4} distance={6} color="#ffb060" />
    </group>
  );
}
