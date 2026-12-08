// Thumbnail C (3D, P4 EXPLODED STACK, after Silicon Up Close's 1.02M sliced chip layers and Tradeoff Layer's 2.42M GPU
// board): the GPU pulled apart in a tall stack: the nickel cold plate on top, the two lit dies and the memory stacks
// floating in the middle, the green substrate at the bottom, one die glowing amber.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { TECH, ThumbCamera } from "../../three/index";
import { Dust, FloorGrid, SkyDome } from "./kit";
import { ColdPlate, Package } from "./chip";

export default function ThumbStack(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#140d20" key2="ThumbStack" specks={3500} />
      <ThumbCamera target={[0, 1.2, 0]} dist={6.4} yaw={0.5} pitch={0.32} fov={38} shift={0.33} range={6} />
      <Dust f={0} spec={{ c: [0, 1, 0], r0: 4, r1: 12, size: 0.22, n: 500, color: "#d0b0ff" }} />
      <Package lit={0.9} seam={1} lift={1.2} mem={0.8} />
      <ColdPlate w={3.4} d={3.0} cool={0.8} position={[0, 2.9, 0]} />
      <FloorGrid x0={-12} x1={12} z0={-10} z1={10} y={-0.01} step={0.45} color="#5a4a7a" o={0.6} />
      <pointLight position={[0, 1.4, 1.5]} intensity={6} distance={5} color={TECH.amber} />
      <pointLight position={[-2.5, 2.5, 2]} intensity={4} distance={7} color={TECH.cyan} />
    </group>
  );
}
