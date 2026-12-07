// Thumbnail C (3D, playbook P4 THE NAME AS TITLE): CARMONT over the cutting in the storm: the steep drain trench on the
// slope glowing red where its gravel washed out, the low earth bank across the field, the line below with the HST
// approaching in the distance.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { Bund, Catchpits, Debris, Drain, Ground, HST, onRails, RainFx, Rails, Scenery } from "./world";

export default function ThumbC(_: ThumbProps) {
  return (
    <DLookProvider look="storm">
      <ThumbCamera target={[-4, 3.6, -3]} dist={11} yaw={0.62} pitch={0.04} fov={42} shift={0.18} range={30} />
      <mesh><sphereGeometry args={[300, 32, 16]} /><meshBasicMaterial color="#0d1115" side={1} fog={false} /></mesh>
      <fog attach="fog" args={["#0d1115", 10, 55]} />
      <Ground wet={1} />
      <Rails />
      <Scenery sun={0} />
      <Drain wash={1} glowK={1} />
      <Catchpits />
      <Bund k={1} />
      <Debris w={1} />
      <HST poses={onRails(-6.5)} travelled={0} f={40} />
      <RainFx f={40} k={1} at={[-2, 2, -3]} />
      <pointLight position={[-2, 5, -5]} intensity={25} distance={10} color="#ff3b30" />
      <directionalLight position={[30, 40, 30]} intensity={2.3} color="#e6edf4" castShadow />
      <directionalLight position={[-20, 10, -30]} intensity={0.8} color="#9fd3ff" />
      <ambientLight intensity={0.06} color="#c9d3dc" />
    </DLookProvider>
  );
}
