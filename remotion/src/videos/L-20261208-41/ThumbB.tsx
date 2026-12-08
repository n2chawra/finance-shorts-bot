// Thumbnail B (3D, playbook P3 INTENDED vs BUILT, as one cutaway): pier three's footing under the flood, the ring of
// stones that should armour it almost gone on the upstream side, the slab's front end hanging over a red-lit hole.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { Bed, Bridge, P3, SLAB_TOP, Stones, Water } from "./world";

export default function ThumbB(_: ThumbProps) {
  return (
    <DLookProvider look="storm">
      <ThumbCamera target={[P3, 0.2, -0.5]} dist={6.8} yaw={0.62} pitch={0.16} fov={44} shift={-0.2} range={7} />
      <mesh><sphereGeometry args={[400, 32, 16]} /><meshBasicMaterial color="#3b2f20" side={1} fog={false} /></mesh>
      <fog attach="fog" args={["#4a3c2a", 8, 26]} />
      <Bridge piers={{ 3: { hot: 1 } }} />
      <group position={[P3, SLAB_TOP, 0]}><Bed scour={0.9} open /></group>
      <group position={[P3, SLAB_TOP, 0]}><Stones left={0.3} wash={1} lit={0.6} /></group>
      <Water f={60} level={0} murk={1} cutX={P3 + 1.3} />
      <pointLight position={[P3 + 0.6, -1.4, -1.2]} intensity={7} distance={3.5} color="#ff4a2a" />
      <directionalLight position={[10, 10, 10]} intensity={0.8} color="#e8d8c0" castShadow />
      <ambientLight intensity={0.6} color="#c8a27a" />
    </DLookProvider>
  );
}
