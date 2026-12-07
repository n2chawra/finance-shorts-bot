// Thumbnail A (3D, P1 INSIDE, after Branch Education's 1.86M keyboard cutaway and the 1.59M opened keyboard with its
// traces showing): the keyboard seen close at three-quarters, its case and keycaps gone see-through over the glowing
// grid of amber row wires and cyan column wires, the J key lit, the controller chip glowing at the edge.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { TECH, ThumbCamera } from "../../three/index";
import { Dust, FloorGrid, SkyDome } from "./kit";
import { CYAN, J, Keyboard } from "./kb";

export default function ThumbGrid(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#0d1428" key2="ThumbGrid" specks={4000} />
      <ThumbCamera target={[1.0, 0.25, 0.1]} dist={4.3} yaw={0.5} pitch={0.55} fov={38} shift={0.3} range={5} />
      <Dust f={0} spec={{ c: [0, 0, 0], r0: 4, r1: 12, size: 0.25, n: 600, color: "#8fe8ff" }} />
      <Keyboard capColor="#7c8496" see={0.6} grid={1} chip={1} rowLit={J.r} colLit={J.c} lit={[{ r: J.r, c: J.c, color: CYAN, k: 1 }]} />
      <FloorGrid x0={-14} x1={14} z0={-10} z1={10} y={-0.01} step={0.45} color="#5f7fb0" o={0.7} />
      <pointLight position={[0.4, 1.2, 0.2]} intensity={6} distance={4} color={TECH.cyan} />
      <pointLight position={[2.6, 1.0, -0.9]} intensity={5} distance={3} color="#ffb060" />
    </group>
  );
}
