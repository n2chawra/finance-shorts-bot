// Thumbnail C (3D, P2 HERO + VERDICT, after the 5.05M lit keyboard hero and Ben Eater's 3.77M USB thumbnail with its one
// big claim): the keyboard glowing on a dark stage, one key nobody pressed burning red, a red phantom letter rising from
// it.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { glow, TECH, ThumbCamera } from "../../three/index";
import { Dust, FloorGrid, SkyDome } from "./kit";
import { CYAN, Glyph, J, Keyboard, keyX, keyZ, RED } from "./kb";

export default function ThumbGhost(_: ThumbProps) {
  const g = { r: 1, c: 10 };
  return (
    <group>
      <SkyDome tint="#1a0c14" key2="ThumbGhost" specks={3000} />
      <ThumbCamera target={[1.6, 0.9, 0]} dist={4.6} yaw={0.4} pitch={0.35} fov={38} shift={0.3} range={5} />
      <Dust f={0} spec={{ c: [0, 0, 0], r0: 4, r1: 12, size: 0.25, n: 500, color: "#ff9aa8" }} />
      <Keyboard capColor="#7c8496" see={0} grid={0} lit={[{ r: J.r, c: J.c, color: CYAN, k: 1 }, { r: 1, c: 2, color: CYAN, k: 1 }, { r: 3, c: 2, color: CYAN, k: 1 }, { r: g.r, c: g.c, color: RED, k: 1 }]} />
      <Glyph ch="K" color={RED} s={1.5} position={[keyX(g.c), 1.5, keyZ(g.r)]} rotation-x={-0.3} />
      <mesh position={[keyX(g.c), 0.6, keyZ(g.r)]} material={glow(RED, 0.5)}><cylinderGeometry args={[0.05, 0.3, 1.0, 16, 1, true]} /></mesh>
      <FloorGrid x0={-14} x1={14} z0={-10} z1={10} y={-0.01} step={0.45} color="#7a4a5a" o={0.6} />
      <pointLight position={[keyX(g.c), 1.2, keyZ(g.r)]} intensity={10} distance={4} color={RED} />
      <pointLight position={[-1.5, 1.5, 1]} intensity={4} distance={5} color={TECH.cyan} />
    </group>
  );
}
