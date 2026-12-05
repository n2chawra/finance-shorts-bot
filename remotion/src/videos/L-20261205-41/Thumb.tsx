// Thumbnail A (3D, playbook P1 THE REAL THING): the High Speed Train's yellow-fronted power car in ScotRail's
// colours, big in the rain-dark cutting at Carmont, a bank of washed-out gravel across the rails just ahead of its
// nose, glowing red; the scoured drain on the slope behind.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, glow, ThumbCamera } from "../../three/index";
import { Bund, Catchpits, Debris, Drain, Ground, HST, onRails, Rails, Scenery } from "./world";

export default function Thumb(_: ThumbProps) {
  return (
    <DLookProvider look="storm">
      <ThumbCamera target={[-4.2, 0.8, 0]} dist={6.5} yaw={0.6} pitch={0.12} fov={34} shift={0.22} range={40} />
      <mesh><sphereGeometry args={[300, 32, 16]} /><meshBasicMaterial color="#3a434d" side={1} fog={false} /></mesh>
      <fog attach="fog" args={["#59646e", 40, 160]} />
      <Ground wet={1} />
      <Rails />
      <Scenery sun={0} />
      <Drain wash={1} />
      <Catchpits />
      <Bund k={1} />
      <Debris w={1} />
      <HST poses={onRails(-4.6)} travelled={0} f={40} />
      <mesh position={[0.2, 0.25, -0.4]} rotation={[-Math.PI / 2, 0, 0]} material={glow("#ff3b30", 0.9)}><ringGeometry args={[1.6, 1.78, 48]} /></mesh>
      <pointLight position={[0.4, 1.2, 0.6]} intensity={40} distance={6} color="#ff3b30" />
      <directionalLight position={[30, 40, 30]} intensity={1.4} color="#e6edf4" castShadow />
      <directionalLight position={[-20, 10, -30]} intensity={0.9} color="#9fd3ff" />
      <ambientLight intensity={0.35} color="#c9d3dc" />
    </DLookProvider>
  );
}
