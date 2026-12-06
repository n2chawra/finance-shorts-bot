// Thumbnail C (3D, playbook P4 THE NAME AS TITLE): the burning fertilizer building low and close at dusk, flames
// towering out of its cupola over the plywood-walled shed, the ammonia tanks in front, the place's name huge over it.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { FireEngine, Flames, Ground, Houses, Plant, Railway, Roads, Shed, ShedSmoke, Trees } from "./world";

export default function ThumbC(_: ThumbProps) {
  return (
    <DLookProvider look="nightGrid">
      <ThumbCamera target={[0, 5, -4]} dist={17} yaw={0.55} pitch={0.08} fov={40} shift={-0.2} range={20} />
      <mesh><sphereGeometry args={[400, 32, 16]} /><meshBasicMaterial color="#1a2038" side={1} fog={false} /></mesh>
      <fog attach="fog" args={["#4a3a3a", 50, 220]} />
      <Ground />
      <Roads />
      <Railway />
      <Trees />
      <Houses />
      <Shed f={60} burn={0.95} />
      <Plant f={60} />
      <Flames f={60} level={1.6} at={[[0, 7.2, -5], [0, 4.6, -7]]} scale={1.8} />
      <ShedSmoke f={60} kind="flare" />
      <FireEngine at={[6.5, 0, -6]} f={0} />
      <directionalLight position={[-160, 14, 20]} intensity={0.7} color="#ff9a5a" castShadow />
      <ambientLight intensity={0.28} color="#8a8aa8" />
    </DLookProvider>
  );
}
