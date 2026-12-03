// Thumbnail B (3D, engine "3d", playbook P5 THE PART THAT FAILED): inside the equipment bay, the reference box glowing
// red with its screen overflowing, its twin beside it, the flight computer and the cables in the dark ring.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { Bay, BOX } from "./world";

export default function ThumbB(_: ThumbProps) {
  return (
    <DLookProvider look="nightGrid">
      <ThumbCamera target={[BOX.backup[0] + 0.5, BOX.backup[1], BOX.backup[2]]} dist={2.6} yaw={0.25} pitch={0.12} fov={40} shift={0.2} range={1.2} />
      <mesh><sphereGeometry args={[60, 32, 16]} /><meshBasicMaterial color="#07090b" side={1} fog={false} /></mesh>
      <Bay f={30} open={1} pulse={1} bh={1.2} failB={1} failA={0.6} codeK={1} sri={1} garbage={1} />
      <pointLight position={[-0.9, 0.6, -1.2]} intensity={10} distance={4} color="#ff3b30" />
      <directionalLight position={[2, 4, 4]} intensity={0.8} color="#cfe0ff" />
      <ambientLight intensity={0.3} color="#7f8fc0" />
    </DLookProvider>
  );
}
