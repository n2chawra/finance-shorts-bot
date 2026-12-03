// Thumbnail C (3D, engine "3d", playbook P4 THE NAME AS TITLE): the break-up over the Kourou coast, the boosters
// tearing away from the main stage inside the fireball, the name huge over it.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { Ariane5, Fireball, FallingDebris } from "./world";

export default function ThumbC(_: ThumbProps) {
  return (
    <DLookProvider look="nightGrid">
      <ThumbCamera target={[0, 24, 0]} dist={110} yaw={-0.35} pitch={0.05} fov={40} shift={-0.2} range={40} />
      <mesh><sphereGeometry args={[340, 32, 16]} /><meshBasicMaterial color="#3d78bf" side={1} fog={false} /></mesh>
      <group rotation={[0, 0, -0.9]}>
        <Ariane5 f={52} flame={0.7} swing={1} sep={0.35} />
      </group>
      <Fireball k={7} at={[6, 22, 0]} scale={0.9} />
      <FallingDebris k={14} at={[0, 26, 0]} n={16} />
      <directionalLight position={[60, 80, 90]} intensity={1.5} color="#fff4e0" />
      <ambientLight intensity={0.5} color="#cfe0ff" />
    </DLookProvider>
  );
}
