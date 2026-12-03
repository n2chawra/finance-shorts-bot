// Thumbnail C (3D, engine "3d", playbook P4 THE NAME AS TITLE): the break-up over the Kourou coast, the boosters
// tearing away from the main stage inside the fireball, the name huge over it.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { Ariane5, Fireball, FallingDebris } from "./world";

export default function ThumbC(_: ThumbProps) {
  return (
    <DLookProvider look="nightGrid">
      <ThumbCamera target={[0, 24, 0]} dist={80} yaw={-0.35} pitch={0.05} fov={40} shift={-0.2} range={40} />
      <mesh><sphereGeometry args={[240, 32, 16]} /><meshBasicMaterial color="#3d78bf" side={1} fog={false} /></mesh>
      <group rotation={[0, 0, -0.9]}>
        <Ariane5 f={52} flame={0.7} swing={1} sep={0.35} />
      </group>
      <Fireball k={7} at={[6, 22, 0]} scale={0.9} />
      <FallingDebris k={14} at={[0, 26, 0]} n={16} />
      {Array.from({ length: 30 }, (_, i) => {
        const x = -200 + 400 * ((i * 0.618) % 1), y = -60 + 180 * ((i * 0.271) % 1), z = -90 - 60 * ((i * 0.433) % 1);
        const s = 14 + (i % 6) * 6;
        return <mesh key={i} position={[x, y, z]} scale={[s * 1.7, s * 0.45, s]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color={i % 4 === 0 ? "#cfd9e4" : "#ffffff"} transparent opacity={0.92} depthWrite={false} roughness={1} /></mesh>;
      })}
      <directionalLight position={[60, 80, 90]} intensity={1.5} color="#fff4e0" />
      <ambientLight intensity={0.5} color="#cfe0ff" />
    </DLookProvider>
  );
}
