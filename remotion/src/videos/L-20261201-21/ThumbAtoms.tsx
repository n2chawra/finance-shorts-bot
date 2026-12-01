// Thumbnail B (3D, P2 hero glowing plus a verdict word, after the atom lattice in Branch Education's 4.8M and the
// glowing beams of the topic's hits): one crystal of atoms filling the frame, a thin blue beam striking it, the atoms
// under it lit like the dots on the microscope's picture.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { TECH, ThumbCamera } from "../../three/index";
import { Atoms, Beam, Dust, EBLUE, latticePts } from "./kit";

export default function ThumbAtoms(_: ThumbProps) {
  const pts = latticePts(8, 3, 6, 0.62);
  return (
    <group>
      <ThumbCamera target={[0, 0.2, 0]} dist={5.4} yaw={0.5} pitch={0.45} fov={38} shift={0.33} range={4} />
      <Dust f={0} spec={{ c: [0, 1, 0], r0: 3, r1: 11, size: 0.22, n: 2400, color: "#a9b8ff" }} />
      <Atoms pts={pts} r={0.21} tone={(i) => { const x = i % 8, z = Math.floor(i / 24); return Math.abs(x - 4) + Math.abs(z - 3) < 3 && i % 24 >= 16 ? 1 : 0.15; }} />
      <Beam a={[0.3, 7, 0.3]} b={[0.3, 1.45, 0.3]} r={0.07} color={EBLUE} o={0.9} />
      <Beam a={[0.3, 7, 0.3]} b={[0.3, 1.45, 0.3]} r={0.22} color={EBLUE} o={0.25} />
      <pointLight position={[0.3, 2.4, 0.3]} intensity={12} distance={5} color={TECH.cyan} />
    </group>
  );
}
