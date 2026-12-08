// Thumbnail B (3D, P2 HERO + VERDICT, after Silicon Up Close's 0.52M glowing NVIDIA chip with one word and CNBC's
// 3.84M machine shot): the whole rack glowing as one giant GPU on a dark stage, every GPU window lit, a green outline
// round the rack, a single small chip package floating beside it for scale.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { TECH, ThumbCamera } from "../../three/index";
import { Dust, FloorGrid, SkyDome } from "./kit";
import { GREEN, Package, Rack, RACK_H } from "./chip";

export default function ThumbRack(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#0b1620" key2="ThumbRack" specks={3500} />
      <ThumbCamera target={[0.4, RACK_H / 2, 0.5]} dist={7.2} yaw={0.42} pitch={0.12} fov={38} shift={0.34} range={6} />
      <Dust f={0} spec={{ c: [0, 2, 0], r0: 5, r1: 14, size: 0.25, n: 500, color: "#a8ffd0" }} />
      <Rack f={0} trays={1} gpus={1} switches={1} lanes={1} whole={1} mesh={1} />
      <group position={[1.9, 1.2, 1.6]} scale={0.32} rotation-x={0.7}><Package lit={0.9} seam={1} part={0.2} /></group>
      <FloorGrid x0={-12} x1={12} z0={-10} z1={10} y={-0.01} step={0.5} color="#3f6a50" o={0.6} />
      <pointLight position={[0, 3, 2.5]} intensity={6} distance={7} color={GREEN} />
      <pointLight position={[-3, 3, 2]} intensity={4} distance={8} color={TECH.cyan} />
    </group>
  );
}
