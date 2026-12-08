// Thumbnail A (3D, P1 INSIDE, after Silicon Up Close's 1.02M "INSIDE ONE CHIP" sliced package and CNBC's 5.08M NVIDIA
// chip close-up): the bare Blackwell-style package seen close at three-quarters, its two dies lit and parted a hair,
// the green seam between them blazing, memory stacks along the edges.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { TECH, ThumbCamera } from "../../three/index";
import { Dust, FloorGrid, SkyDome } from "./kit";
import { GREEN, Package } from "./chip";

export default function ThumbSeam(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#0d1428" key2="ThumbSeam" specks={3500} />
      <ThumbCamera target={[0.1, 0.25, 0.1]} dist={3.6} yaw={0.45} pitch={0.62} fov={38} shift={0.32} range={4} />
      <Dust f={0} spec={{ c: [0, 0, 0], r0: 4, r1: 12, size: 0.22, n: 500, color: "#a8ffd0" }} />
      <Package lit={0.9} seam={1} part={0.35} mem={0.5} />
      <FloorGrid x0={-12} x1={12} z0={-10} z1={10} y={-0.01} step={0.45} color="#3f6a50" o={0.6} />
      <pointLight position={[0, 0.9, 0.2]} intensity={8} distance={3} color={GREEN} />
      <pointLight position={[-2, 1.8, 1.5]} intensity={4} distance={6} color={TECH.cyan} />
      <pointLight position={[2.5, 1.2, -1]} intensity={4} distance={5} color="#ffb060" />
    </group>
  );
}
