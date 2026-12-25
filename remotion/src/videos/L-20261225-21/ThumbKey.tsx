// Thumbnail B (3D, P6 one labelled secret, after Inventor 101's key held up with a red arrow at its blade (8.3M) and the
// demand video's key under the pin stacks (5.1M)): the front-door key huge and bright on a warm ground, a ghost stack
// standing over each cut, the arrow (from the spec) on the deepest cut.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { ThumbCamera } from "../../three/index";
import { DotGrid, Grain, SkyDome } from "./kit";
import { PinLock, RIGHT } from "./lock";

export default function ThumbKey(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#9a3412" key2="ThumbKey" specks={2400} />
      <mesh position={[-1, 1, -1.05]}><planeGeometry args={[30, 18]} /><Grain k="ThumbKey.tsx" c="#b4501c" amp={50} /></mesh>
      <DotGrid x0={-14} x1={12} y0={-7} y1={9} z={-1.0} gap={0.5} size={0.22} color="#06101e" />
      <ThumbCamera target={[-2.2, 0.6, 0]} dist={6.0} yaw={0.12} pitch={0.08} fov={40} shift={0.3} range={40} />
      <PinLock f={40} ins={1} cuts={RIGHT} line={0.8} keypins={0.6} glassK={1} keyGlow={0.15} />
      <pointLight position={[2, 5, 7]} intensity={16} distance={22} color="#fff1dc" />
      <pointLight position={[-5, 2, 5]} intensity={8} distance={18} color="#cfe6ff" />
    </group>
  );
}
