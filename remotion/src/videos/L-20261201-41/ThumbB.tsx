// Thumbnail B (3D, engine "3d", playbook P5 THE PART THAT FAILED): joint C13N up close at dusk, eyebar 330's eye
// glowing red where its lower limb cracked, the pin and the other bars around it.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { EyebarJoint } from "./world";

export default function ThumbB(_: ThumbProps) {
  return (
    <DLookProvider look="nightGrid">
      <ThumbCamera target={[-0.6, -0.4, 0]} dist={8} yaw={0.5} pitch={0.12} fov={36} shift={-0.25} range={4} />
      <EyebarJoint crack={1} stress={1} />
      <pointLight position={[-0.5, -1, 1.2]} intensity={14} distance={4} color="#ff3b30" />
      <directionalLight position={[6, 10, 9]} intensity={1.1} color="#ffb27a" />
      <pointLight position={[-4, 3, 6]} intensity={25} distance={30} color="#7aa0ff" />
      <ambientLight intensity={0.3} color="#7f8fc0" />
    </DLookProvider>
  );
}
