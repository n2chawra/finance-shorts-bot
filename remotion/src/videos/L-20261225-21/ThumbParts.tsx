// Thumbnail C (3D, P4 exploded stack, after Quasar-Ed's two cut-open locks side by side (1.2M), Lockfall's cutaway
// (1.8M) and the demand video's stacks (5.1M)): the lock taken apart in order on a teal ground: the clear housing up
// top, the springs and top tumblers, the brass bottom tumblers, the plug, and the key below.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { ThumbCamera } from "../../three/index";
import { DotGrid, Grain, SkyDome } from "./kit";
import { PinLock, RIGHT } from "./lock";

export default function ThumbParts(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#0b5a4e" key2="ThumbParts" specks={2600} />
      <mesh position={[-1, 1, -1.35]}><planeGeometry args={[30, 18]} /><Grain k="ThumbParts.tsx" c="#137a68" amp={50} /></mesh>
      <DotGrid x0={-14} x1={12} y0={-7} y1={9} z={-1.3} gap={0.5} size={0.22} color="#06101e" />
      <ThumbCamera target={[0.2, 1.0, 0]} dist={12.5} yaw={0.35} pitch={0.14} fov={40} shift={0.44} range={40} />
      <PinLock f={40} ins={1} cuts={RIGHT} split={0.5} plugK={0.6} keypins={0.3} drivers={0.2} springs={0.3} glassK={1}
        pull={{ 0: [0, 0.4, 0.6], 1: [0, 0.6, 0.9], 2: [0, 0.8, 1.2], 3: [0, 0.6, 0.9], 4: [0, 0.4, 0.6] }} />
      <pointLight position={[3, 7, 8]} intensity={18} distance={24} color="#ffe6c8" />
      <pointLight position={[-6, 4, 6]} intensity={10} distance={20} color="#cfe6ff" />
    </group>
  );
}
