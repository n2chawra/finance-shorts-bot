// Thumbnail A (3D, engine "3d", playbook P1 THE REAL THING): Ariane 5 big against a blue morning sky, ARIANE 5 down its
// white main stage, the nozzles swinging and the rocket already leaning off its path, the booster joint glowing red.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { Ariane5 } from "./world";

export default function Thumb(_: ThumbProps) {
  return (
    <DLookProvider look="nightGrid">
      <ThumbCamera target={[2, 26, 0]} dist={64} yaw={0.18} pitch={-0.05} fov={40} shift={0.22} range={30} />
      <mesh><sphereGeometry args={[240, 32, 16]} /><meshBasicMaterial color="#2a6ab8" side={1} fog={false} /></mesh>
      <group rotation={[0, 0, -0.32]}>
        <Ariane5 f={40} flame={1} swing={0.9} strain={1} />
        <pointLight position={[5, 24, 4]} intensity={600} distance={30} color="#ff3b30" />
        {Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[(i % 3 - 1) * 2, -34 - i * 14, (i % 2) * 2]} scale={6 + i * 1.6}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color="#f2efe8" transparent opacity={0.6 * (1 - i / 16)} depthWrite={false} roughness={1} /></mesh>)}
      </group>
      {Array.from({ length: 30 }, (_, i) => {
        const x = -200 + 400 * ((i * 0.618) % 1), y = -60 + 180 * ((i * 0.271) % 1), z = -90 - 60 * ((i * 0.433) % 1);
        const s = 14 + (i % 6) * 6;
        return <mesh key={i} position={[x, y, z]} scale={[s * 1.7, s * 0.45, s]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color={i % 4 === 0 ? "#cfd9e4" : "#ffffff"} transparent opacity={0.92} depthWrite={false} roughness={1} /></mesh>;
      })}
      <directionalLight position={[60, 80, 90]} intensity={1.6} color="#fff4e0" />
      <ambientLight intensity={0.55} color="#cfe0ff" />
    </DLookProvider>
  );
}
