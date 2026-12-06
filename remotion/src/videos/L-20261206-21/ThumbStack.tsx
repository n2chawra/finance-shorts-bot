// Thumbnail B (3D, P4 exploded stack, after the 1.0M "What Happens Inside an AI Chip" cut-open chip and CNBC's 5.1M
// chip on its board): the Blackwell package taken apart in layers, the dies and memory floating over the package.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { TECH, ThumbCamera } from "../../three/index";
import { BWPackage } from "./chip";
import { Dust, FloorGrid, SkyDome } from "./kit";

export default function ThumbStack(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#1e1438" key2="ThumbStack" specks={4000} />
      <ThumbCamera target={[0.1, 0.9, 0]} dist={6.2} yaw={0.55} pitch={0.32} fov={40} shift={0.28} range={4} />
      <Dust f={0} spec={{ c: [0, 1, 0], r0: 3, r1: 10, size: 0.2, n: 500, color: "#c9b8ff" }} />
      <BWPackage lit={0.9} seam={0.9} hbm={0.9} sub={0.8} explode={1} f={4} />
      <FloorGrid x0={-10} x1={10} z0={-8} z1={8} y={-0.01} step={0.5} color="#4a3a7a" o={0.8} />
      <pointLight position={[0, 2.6, 1]} intensity={10} distance={6} color={TECH.white} />
      <pointLight position={[2, 1, 2]} intensity={6} distance={6} color={TECH.cyan} />
    </group>
  );
}
