// Thumbnail B (3D, playbook P5 THE PART THAT FAILED): rail level in the storm-dark cutting at Carmont, the bank of
// gravel washed out of the drain lying across both rails, the scoured trench running up the slope behind it glowing red.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { Bund, Catchpits, Debris, Drain, Ground, RainFx, Rails, Scenery } from "./world";

export default function ThumbB(_: ThumbProps) {
  return (
    <DLookProvider look="storm">
      <ThumbCamera target={[-0.6, 0.9, -2.4]} dist={6} yaw={1.25} pitch={0.18} fov={42} shift={0.12} range={20} />
      <mesh><sphereGeometry args={[300, 32, 16]} /><meshBasicMaterial color="#1a2129" side={1} fog={false} /></mesh>
      <fog attach="fog" args={["#1e252c", 20, 90]} />
      <Ground wet={1} />
      <Rails />
      <Scenery sun={0} />
      <Drain wash={1} glowK={1} />
      <Catchpits />
      <Bund k={1} />
      <Debris w={1} />
      <RainFx f={40} k={1} at={[0, 1, -1]} />
      <pointLight position={[-1.5, 3.5, -4]} intensity={30} distance={10} color="#ff3b30" />
      <directionalLight position={[30, 30, 20]} intensity={1.8} color="#e6edf4" castShadow />
      <directionalLight position={[-20, 10, -30]} intensity={0.7} color="#9fd3ff" />
      <ambientLight intensity={0.15} color="#c9d3dc" />
    </DLookProvider>
  );
}
