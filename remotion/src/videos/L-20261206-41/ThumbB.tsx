// Thumbnail B (3D, playbook P6 THE SCALE OF IT): the fireball and the white shock dome rising over West's rooftops
// at dusk, the grain silos silhouetted at its foot, the apartments and the school in the foreground: the size of it,
// no people.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { Blast, Ground, Houses, Plant, Railway, Roads, TownBuildings, Trees } from "./world";

export default function ThumbB(_: ThumbProps) {
  return (
    <DLookProvider look="nightGrid">
      <ThumbCamera target={[-4, 10, -3]} dist={44} yaw={-0.9} pitch={0.08} fov={40} shift={0.18} range={60} />
      <mesh><sphereGeometry args={[400, 32, 16]} /><meshBasicMaterial color="#1c2238" side={1} fog={false} /></mesh>
      <fog attach="fog" args={["#4a3a3a", 80, 300]} />
      <Ground />
      <Roads />
      <Railway />
      <Trees />
      <Houses />
      <TownBuildings lit={1} f={40} />
      <Plant f={40} />
      <Blast age={14} f={40} ringSpeed={1.6} />
      <directionalLight position={[-160, 14, 20]} intensity={0.8} color="#ff9a5a" castShadow />
      <ambientLight intensity={0.3} color="#8a8aa8" />
    </DLookProvider>
  );
}
