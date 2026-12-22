// Thumbnail A (3D, P1 INSIDE, after the Breazeale reactor's 9.45M core glowing in its pool, the Chernobyl reactor hall's
// 20.4M top view and Elearnin's 5.04M cutaway): the whole reactor vessel cut open on a deep blue ground, its domed lid
// and control rod drives on top, the core of rod bundles glowing hot inside, short neutron streaks in the core.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { glow, ThumbCamera, type V3 } from "../../three/index";
import { Beam, SkyDome } from "./kit";
import { Vessel } from "./reactor";

const STREAKS: [V3, V3][] = [[[-0.9, 3.1, 1.5], [-0.5, 3.4, 1.5]], [[0.3, 2.2, 1.5], [0.7, 2.5, 1.5]], [[0.6, 3.9, 1.5], [0.2, 4.2, 1.5]], [[-0.4, 1.6, 1.5], [-0.1, 1.3, 1.5]], [[0.9, 3.0, 1.5], [1.2, 3.3, 1.5]]];

export default function ThumbCore(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#123a7a" key2="ThumbCore2" specks={5200} />
      <ThumbCamera target={[0, 5.2, 0]} dist={13.5} yaw={0.32} pitch={0.14} fov={40} shift={0.3} range={10} />
      <Vessel f={40} cut={1} glowK={1} bright={1} rods={0.3} flow={1} sparks={[0.1, 0.3, 0.5, 0.2, 0.7, 0.4]} />
      {STREAKS.map(([a, b], i) => (
        <group key={i}>
          <Beam a={a} b={b} r={0.035} color="#fff2c8" o={1} />
          <mesh position={b} material={glow("#fff2c8", 1)}><sphereGeometry args={[0.08, 10, 8]} /></mesh>
        </group>
      ))}
      <pointLight position={[4, 9, 9]} intensity={16} distance={24} color="#ffe6c8" />
      <pointLight position={[-6, 6, 6]} intensity={10} distance={20} color="#bfe0ff" />
      <pointLight position={[0, 3, 3.5]} intensity={6} distance={5} color="#ffb060" />
    </group>
  );
}
