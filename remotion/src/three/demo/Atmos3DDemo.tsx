// Atmos3DDemo (2026-12-18): the Atmos pieces for stills. A dark stage with a satellite-sized block in the middle,
// motes in a shell round it and a star dome behind: the frame has depth without pulling the eye off the block.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Camera3D, mat, moves, Motes, Stage3D, StarDome, type CamKey } from "../index";

export const ATMOS3D_DEMO = { fps: 30, durationInFrames: 120, width: 1920, height: 1080 } as const;

export const Atmos3DDemo: React.FC = () => {
  const f = useCurrentFrame();
  const cam: CamKey[] = [...moves.pushIn(0, 120, [0, 1, 0], [0, 0.25, 1], 12, 10, 38)];
  return (
    <Stage3D backdrop="void" floor="reflect" shadowBox={6}>
      <Camera3D keys={cam} />
      <StarDome f={f} spin={0.0004} />
      <Motes f={f} spec={{ c: [0, 1.5, 0], r0: 3, r1: 18, size: 0.09 }} />
      <mesh material={mat("aluminium", "#b8c0ca")} castShadow position={[0, 1, 0]}><boxGeometry args={[1.6, 1.2, 1.2]} /></mesh>
    </Stage3D>
  );
};
