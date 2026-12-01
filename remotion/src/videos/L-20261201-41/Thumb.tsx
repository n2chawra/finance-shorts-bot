// Thumbnail A (3D, engine "3d", playbook P2 THE PEOPLE AT RISK): the Silver Bridge at dusk, rush-hour headlights
// nose to tail on its deck, the north chain's joint C13N glowing red above the Ohio side span; the words sit left.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, glow, ThumbCamera } from "../../three/index";
import { C13N, CZ, Land, SilverBridge } from "./world";

export default function Thumb(_: ThumbProps) {
  return (
    <DLookProvider look="nightGrid">
      <ThumbCamera target={[-47, 16, 0]} dist={30} yaw={0.42} pitch={0.08} fov={42} shift={0} range={20} />
      <mesh><sphereGeometry args={[340, 32, 16]} /><meshBasicMaterial color="#3b2e48" side={1} fog={false} /></mesh>
      <Land lights={1} xmas={1} day={0.35} />
      <SilverBridge c={0} f={0} cars="jam" lights={1} stress={1} />
      <mesh position={[C13N[0], C13N[1], CZ]} material={glow("#ff2a1a", 1)}><sphereGeometry args={[0.7, 16, 12]} /></mesh>
      <pointLight position={[C13N[0], C13N[1], CZ + 2]} intensity={60} distance={14} color="#ff3b30" />
      <directionalLight position={[-200, 14, -60]} intensity={1.0} color="#ffad73" />
      <ambientLight intensity={0.35} color="#8090c0" />
    </DLookProvider>
  );
}
