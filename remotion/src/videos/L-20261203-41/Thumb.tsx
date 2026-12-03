// Thumbnail A (3D, engine "3d", playbook P1 THE REAL THING): Ariane 5 big in a deep blue sky high over the Kourou
// coast, ARIANE 5 down its white main stage, its exhaust trail standing over the jungle, the nozzles swinging and the
// rocket already leaning off its path, the booster joint glowing red.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, glow, ThumbCamera } from "../../three/index";
import { Ariane5, CoastBelow } from "./world";

export default function Thumb(_: ThumbProps) {
  return (
    <DLookProvider look="nightGrid">
      <ThumbCamera target={[2, 22, 0]} dist={60} yaw={0.22} pitch={0.45} fov={42} shift={0.22} range={3000} />
      <mesh><sphereGeometry args={[240, 32, 16]} /><meshBasicMaterial color="#123f86" side={1} fog={false} /></mesh>
      <CoastBelow y={-90} size={420} />
      <group rotation={[0, 0, -0.32]}>
        <Ariane5 f={40} flame={1} swing={0.9} strain={1} />
        <mesh position={[4.6, 24, 1.6]} material={glow("#ff2a1a", 0.95)}><sphereGeometry args={[1.1, 16, 12]} /></mesh>
        <pointLight position={[5, 24, 4]} intensity={600} distance={30} color="#ff3b30" />
        {Array.from({ length: 22 }, (_, i) => <mesh key={i} position={[Math.sin(i * 1.7) * 2, -36 - i * 13, Math.cos(i * 1.3) * 2]} scale={5 + i * 1.3}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color="#f4f1ea" roughness={1} /></mesh>)}
      </group>
      <directionalLight position={[60, 80, 90]} intensity={1.8} color="#fff4e0" />
      <ambientLight intensity={0.45} color="#cfe0ff" />
    </DLookProvider>
  );
}
