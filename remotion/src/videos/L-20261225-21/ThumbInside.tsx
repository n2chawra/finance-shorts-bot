// Thumbnail A (3D, P1 INSIDE, after the topic's own hits: the demand video's cut-open lock with its key and five pin
// stacks (5.1M), Lockfall's cutaway with the stacks in the plug (1.8M) and the brass cutaway lock (2.3M)): our
// front-door lock cut in half in its clear case, the key all the way in, every stack lifted to one bright shear line.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { ThumbCamera } from "../../three/index";
import { DotGrid, Grain, SkyDome } from "./kit";
import { PinLock, RIGHT } from "./lock";

export default function ThumbInside(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#0f2f60" key2="ThumbInside" specks={3000} />
      <mesh position={[-1, 1, -1.35]}><planeGeometry args={[30, 18]} /><Grain k="ThumbInside.tsx" c="#1a4a8e" amp={50} /></mesh>
      <DotGrid x0={-14} x1={12} y0={-7} y1={9} z={-1.3} gap={0.5} size={0.22} color="#06101e" />
      <ThumbCamera target={[-1.9, 1.4, 0]} dist={7.2} yaw={0.42} pitch={0.16} fov={40} shift={0.34} range={40} />
      <PinLock f={40} ins={1} cuts={RIGHT} line={1} keypins={0.3} drivers={0} glassK={0.9} />
      <pointLight position={[3, 7, 8]} intensity={18} distance={24} color="#ffe6c8" />
      <pointLight position={[-6, 4, 6]} intensity={10} distance={20} color="#cfe6ff" />
    </group>
  );
}
