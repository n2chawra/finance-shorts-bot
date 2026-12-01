// The loupe scene for thumbnail A: rows of grey atoms seen close, lit blue from above.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { TECH, ThumbCamera } from "../../three/index";
import { Atoms, latticePts } from "./kit";

export default function ThumbLoupe(_: ThumbProps) {
  const pts = latticePts(7, 2, 5, 0.62);
  return (
    <group>
      <ThumbCamera target={[0, 0.5, 0]} dist={3.6} yaw={0.4} pitch={0.55} fov={40} range={3} />
      <Atoms pts={pts} r={0.22} tone={(i) => (i % 9 === 4 ? 0.9 : 0.35)} />
      <pointLight position={[0, 3, 1]} intensity={10} distance={8} color={TECH.cyan} />
    </group>
  );
}
