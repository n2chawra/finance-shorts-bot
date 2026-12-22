// Thumbnail C (3D, P6 one labelled secret, after Elearnin's 5.04M cutaway of the core and the heat exchanger): the reactor
// vessel cut open beside the steam generator, the hot pipe between them glowing orange, U-tubes inside, steam rising
// out of the top, on a deep blue ground.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { glow, mat, ThumbCamera, type V3 } from "../../three/index";
import { SkyDome } from "./kit";
import { HOT, MET, Pipe, Vessel } from "./reactor";

export default function ThumbLoops(_: ThumbProps) {
  const sg: V3 = [6.2, 0, 0];
  return (
    <group>
      <SkyDome tint="#0f2a5c" key2="ThumbLoops" specks={5200} />
      <ThumbCamera target={[3.4, 5, 0]} dist={15} yaw={0.18} pitch={0.1} fov={40} shift={0.28} range={12} />
      <Vessel f={40} cut={1} glowK={1} bright={0.8} rods={0.3} flow={1} />
      <Pipe a={[3.3, 5.46, 0]} b={[sg[0] - 1.2, 5.46, 0]} r={0.5} m={mat("brushed", "#8d96a6", { ...MET, emissive: HOT, emissiveIntensity: 0.6 })} />
      <group position={sg}>
        <mesh position={[0, 5.5, 0]} material={mat("brushed", "#7d8696", { ...MET, side: 2 })}><cylinderGeometry args={[1.5, 1.5, 10, 40, 1, true, 0.9, Math.PI * 2 - 1.8]} /></mesh>
        <mesh position={[0, 10.5, 0]} material={mat("brushed", "#8d96a6", MET)}><sphereGeometry args={[1.5, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        {[0, 1, 2, 3].map((i) => {
          const w = 0.22 + i * 0.22, top = 4 + i * 0.5;
          return (
            <group key={i}>
              {[-w, w].map((x, j) => <mesh key={j} position={[x, (1 + top) / 2, 0.4]} material={glow(HOT, 0.9)}><cylinderGeometry args={[0.07, 0.07, top - 1, 10]} /></mesh>)}
              <mesh position={[0, top, 0.4]} material={glow(HOT, 0.9)}><torusGeometry args={[w, 0.07, 8, 24, Math.PI]} /></mesh>
            </group>
          );
        })}
        {Array.from({ length: 8 }, (_, i) => <mesh key={`s${i}`} position={[Math.sin(i * 2) * 0.6, 8.2 + i * 0.4, 0.3]} material={mat("clay", "#ffffff", { transparent: true, opacity: 0.6 })}><sphereGeometry args={[0.4 + 0.05 * i, 14, 10]} /></mesh>)}
      </group>
      <pointLight position={[3, 9, 9]} intensity={16} distance={26} color="#ffe6c8" />
      <pointLight position={[-5, 6, 6]} intensity={9} distance={20} color="#bfe0ff" />
    </group>
  );
}
