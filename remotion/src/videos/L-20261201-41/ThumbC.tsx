// Thumbnail C (3D, engine "3d", playbook P4 THE NAME AS TITLE): the whole Silver Bridge across the Ohio at dusk,
// its silver towers and chains lit, the event's name huge over it.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { Land, SilverBridge } from "./world";

export default function ThumbC(_: ThumbProps) {
  return (
    <DLookProvider look="nightGrid">
      <ThumbCamera target={[-34, 15, 0]} dist={26} yaw={-0.45} pitch={-0.02} fov={44} shift={-0.2} range={20} />
      <mesh><sphereGeometry args={[340, 32, 16]} /><meshBasicMaterial color="#3b2e48" side={1} fog={false} /></mesh>
      <Land lights={1} xmas={1} day={0.35} />
      <SilverBridge c={0} f={0} cars="rush" lights={1} stress={1} />
      <directionalLight position={[-200, 14, -60]} intensity={1.0} color="#ffad73" />
      <ambientLight intensity={0.35} color="#8090c0" />
    </DLookProvider>
  );
}
