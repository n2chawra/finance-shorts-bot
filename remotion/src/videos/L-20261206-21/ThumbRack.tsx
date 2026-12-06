// Thumbnail C (3D, P3 scale, after WSJ's 4.1M NVIDIA headquarters from above and CNBC's 3.8M machine dwarfing a
// person): the rack towering in a dark hall, every tray lit and outlined green as one, a single small chip glowing in
// front of it.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { TECH, ThumbCamera } from "../../three/index";
import { BWPackage, HeroRack } from "./chip";
import { Dust, FloorGrid, SkyDome } from "./kit";

export default function ThumbRack(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#0e1834" key2="ThumbRack" specks={4000} />
      <ThumbCamera target={[0.4, 3.0, 0]} dist={10.5} yaw={0.4} pitch={0.08} fov={42} shift={0.28} range={6} />
      <Dust f={0} spec={{ c: [0, 3, 0], r0: 4, r1: 14, size: 0.25, n: 600, color: "#9cc4ff" }} />
      <HeroRack f={12} lit={1} sw={0.8} one={1} cool={0.6} />
      <group position={[-1.6, 0.9, 2.6]} rotation-x={0.9} scale={0.35}><BWPackage lit={0.9} seam={1} hbm={0.5} f={4} /></group>
      <FloorGrid x0={-10} x1={10} z0={-8} z1={8} y={0.01} step={0.8} color="#3a5070" o={0.9} />
      <pointLight position={[-1.6, 1.8, 3.2]} intensity={8} distance={4} color={TECH.white} />
    </group>
  );
}
