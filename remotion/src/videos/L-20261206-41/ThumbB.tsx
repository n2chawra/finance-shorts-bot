// Thumbnail B (3D, playbook P5 THE PART THAT FAILED): the fertilizer building cut open while it burns, the main
// plywood bin's pile of ammonium nitrate glowing red-hot under the burning rafters, the flames above it: the one
// thing that detonated, shown in its bin.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { Flames, Ground, Plant, Railway, Roads, Shed, ShedSmoke } from "./world";

export default function ThumbB(_: ThumbProps) {
  return (
    <DLookProvider look="nightGrid">
      <ThumbCamera target={[0, 1.2, -3.2]} dist={8.5} yaw={1.4} pitch={0.3} fov={40} shift={0.22} range={6} />
      <mesh><sphereGeometry args={[400, 32, 16]} /><meshBasicMaterial color="#140f18" side={1} fog={false} /></mesh>
      <fog attach="fog" args={["#120e12", 30, 140]} />
      <Ground />
      <Roads />
      <Railway />
      <Shed f={60} cut={1} burn={0.9} dirty={0.8} hot={1} />
      <Plant f={60} />
      <Flames f={60} level={1.1} at={[[0, 3.6, -4.6], [1.6, 3.2, -6], [-1.4, 3.4, -2.4]]} scale={1.1} />
      <ShedSmoke f={60} kind="dark" />
      <directionalLight position={[-160, 14, 20]} intensity={0.3} color="#ff9a5a" />
      <ambientLight intensity={0.12} color="#8a8aa8" />
    </DLookProvider>
  );
}
