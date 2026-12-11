// Thumbnail C (3D, P1 INSIDE, after What about it!?'s 1.51M Raptor with a magnified cutaway and Droider's 507K engine
// close-up): one Raptor cut open down the middle, its pumps spinning, preburners and chamber lit, fire in the bell.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { TECH, ThumbCamera } from "../../three/index";
import { Dust, FloorGrid, SkyDome } from "./kit";
import { Raptor } from "./engine";

export default function ThumbInside(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#0b0f1d" key2="ThumbInside" specks={2500} />
      <ThumbCamera target={[0, 2.0, 0]} dist={3.9} yaw={0.35} pitch={0.12} fov={38} shift={0.3} range={3} />
      <Dust f={0} spec={{ c: [0, 2, 0], r0: 2, r1: 8, size: 0.08, n: 1400, color: "#ffd2a8" }} />
      <Raptor f={12} cut={1} fuelIn={1} oxIn={1} fuelOut={1} oxOut={1} toPre={0.6} preF={1} preO={1} hotF={1} hotO={1} spinF={1} spinO={1} burn={1} jet={0.8} cool={0.6} />
      <FloorGrid x0={-6} x1={6} z0={-5} z1={5} y={-0.2} step={0.18} color="#5a6e96" o={1} />
      <pointLight position={[0, 1.6, 1.2]} intensity={6} distance={4} color="#ffb060" />
      <pointLight position={[-2, 3, 2]} intensity={3} distance={6} color={TECH.cyan} />
    </group>
  );
}
