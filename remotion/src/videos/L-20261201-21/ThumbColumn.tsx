// Thumbnail A (3D, P1 INSIDE with a P3 loupe, after Branch Education's 4.8M "Taking Pictures of Atoms" and the cutaway
// columns in the topic's other hits): the electron microscope's column cut open, its beam glowing blue down the middle
// through copper coils; a magnifier on the right shows the atoms it sees.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { Block, glow, mat, TECH, ThumbCamera } from "../../three/index";
import { Beam, Coil, Dust, EBLUE } from "./kit";

export default function ThumbColumn(_: ThumbProps) {
  return (
    <group>
      <ThumbCamera target={[0, 4.6, 0]} dist={6.6} yaw={0.45} pitch={0.12} fov={40} shift={0.3} range={4} />
      <Dust f={0} spec={{ c: [0, 4, 0], r0: 4, r1: 14, size: 0.35, n: 900, color: "#8fe8ff" }} />
      <Block size={[3, 0.5, 2.4]} radius={0.05} material={mat("white", "#cfd6de")} position={[0, 0.25, 0]} />
      <mesh position={[0, 4.4, 0]} material={mat("white", "#dfe4ea", { side: 2 })} rotation-y={Math.PI}><cylinderGeometry args={[1.5, 1.5, 7.2, 40, 1, true, 0, Math.PI]} /></mesh>
      <mesh position={[0, 8.6, 0]} material={mat("white", "#e6eaef")}><cylinderGeometry args={[0.8, 1.0, 1.4, 32]} /></mesh>
      {[6.6, 5.8, 3.7, 2.9, 2.1].map((y, i) => <Coil key={i} position={[0, y, 0]} r={1.05} h={0.5} turns={7} cut={1} lit={0.9} />)}
      <Beam a={[0, 7.8, 0]} b={[0, 6.0, 0]} r={0.18} color={EBLUE} o={0.6} />
      <Beam a={[0, 6.0, 0]} b={[0, 4.3, 0]} r={0.05} color={TECH.white} o={1} />
      <Beam a={[0, 4.3, 0]} b={[0, 1.0, 0]} r={0.3} color={EBLUE} o={0.45} />
      <mesh position={[0, 4.3, 0]} material={glow(TECH.amber, 1)}><sphereGeometry args={[0.16, 16, 10]} /></mesh>
      <mesh position={[0, 1.0, 0]} rotation-x={-Math.PI / 2} material={glow("#3ab8ff", 0.8)}><planeGeometry args={[1.6, 1.6]} /></mesh>
      <pointLight position={[0, 4.4, 1.2]} intensity={8} distance={6} color={EBLUE} />
      <mesh position={[0, -0.01, 0]} rotation-x={-Math.PI / 2} material={mat("brushed", "#141a22")}><planeGeometry args={[16, 10]} /></mesh>
    </group>
  );
}
