// Thumbnail A (3D, P2 the hero glowing plus a verdict word, after CNBC's 5.1M NVIDIA chip close-up and WSJ's 0.5M chip
// held up big): the Blackwell package filling the frame at an angle, its two dies lit and split by a blazing seam.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { TECH, ThumbCamera } from "../../three/index";
import { BWPackage } from "./chip";
import { Dust, FloorGrid, SkyDome } from "./kit";

export default function ThumbSeam(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#2a1c10" key2="ThumbSeam" specks={4000} />
      <ThumbCamera target={[0.2, 0.3, 0]} dist={4.6} yaw={0.35} pitch={0.62} fov={40} shift={0.28} range={3} />
      <Dust f={0} spec={{ c: [0, 1, 0], r0: 3, r1: 10, size: 0.2, n: 500, color: "#ffd6a0" }} />
      <BWPackage lit={0.85} seam={1} hbm={0.5} sub={0.3} sep={0.1} f={4} />
      <FloorGrid x0={-10} x1={10} z0={-8} z1={8} y={-0.01} step={0.5} color="#6a4a2a" o={0.8} />
      <pointLight position={[0, 1.4, 0.4]} intensity={12} distance={5} color={TECH.white} />
      <pointLight position={[-2, 1.5, 2]} intensity={6} distance={6} color="#ffb060" />
    </group>
  );
}
