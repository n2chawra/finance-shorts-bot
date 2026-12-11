// Thumbnail A (3D, P2 hero glowing + verdict word, after The Space Race's 2.2M and Curious Droid's 1.37M close-ups of
// the booster's underside): Super Heavy's 33 Raptor bells seen from below at three-quarters, every bell lit hot orange,
// a faint ghost of one giant bell over them; words left.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { TECH, ThumbCamera } from "../../three/index";
import { Dust, FloorGrid, SkyDome } from "./kit";
import { Booster, GhostBell } from "./rocket";

export default function ThumbRing(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#140c08" key2="ThumbRing" specks={2500} />
      <ThumbCamera target={[0, 0.05, 0]} dist={2.1} yaw={0.55} pitch={-0.8} fov={40} shift={0.3} range={3} />
      <Dust f={0} spec={{ c: [0, 0, 0], r0: 2, r1: 8, size: 0.16, n: 3000, color: "#ffd9a8" }} />
      <Booster f={0} rings={[1, 1, 1]} flame={0.02} frost={0.15} outerMark={0.9} innerMark={0.6} />
      <GhostBell k={0.7} y={-0.05} />
      <FloorGrid x0={-6} x1={6} z0={-6} z1={6} y={-1.6} step={0.18} color="#6a4a30" o={0.7} />
      <pointLight position={[0, -0.8, 0.3]} intensity={6} distance={3} color="#ff9a40" />
      <pointLight position={[-1.5, 0.5, 1.5]} intensity={3} distance={5} color={TECH.cyan} />
    </group>
  );
}
