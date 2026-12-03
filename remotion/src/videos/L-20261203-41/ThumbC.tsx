// Thumbnail C (3D, engine "3d", playbook P4 THE NAME AS TITLE): the break-up high over the Kourou coast, the boosters
// tearing away from the main stage inside the fireball, burning pieces falling, the name huge over it.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { Ariane5, CoastBelow, FallingDebris, Fireball } from "./world";

export default function ThumbC(_: ThumbProps) {
  return (
    <DLookProvider look="nightGrid">
      <ThumbCamera target={[0, 22, 0]} dist={85} yaw={-0.35} pitch={0.45} fov={42} shift={-0.2} range={3000} />
      <mesh><sphereGeometry args={[240, 32, 16]} /><meshBasicMaterial color="#1a4a8f" side={1} fog={false} /></mesh>
      <CoastBelow y={-90} size={420} />
      <group rotation={[0, 0, -0.9]}>
        <Ariane5 f={52} flame={0.7} swing={1} sep={0.35} />
      </group>
      {Array.from({ length: 20 }, (_, i) => <mesh key={i} position={[-8 - i * 4, -10 - i * 12, Math.cos(i) * 2]} scale={5 + i * 1.2}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color="#f2efe8" roughness={1} /></mesh>)}
      <Fireball k={22} at={[6, 22, 0]} scale={0.7} />
      <FallingDebris k={14} at={[0, 26, 0]} n={16} />
      <directionalLight position={[60, 80, 90]} intensity={1.6} color="#fff4e0" />
      <ambientLight intensity={0.45} color="#cfe0ff" />
    </DLookProvider>
  );
}
