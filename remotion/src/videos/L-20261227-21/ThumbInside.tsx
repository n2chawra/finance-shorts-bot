// Thumbnail A (3D, P1 INSIDE, after Animagraffs' 11.97M cutaway of the whole plane and Real Engineering's 10.37M hero):
// the whole Blackbird big on a bright blue ground, its near engine pod cut open, cyan air racing round the dark engine
// core into a long orange flame.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { BB, Blackbird, ThumbCamera } from "../../three/index";
import { SkyDome } from "./kit";

export default function ThumbInside(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#124a96" key2="ThumbInside" specks={3000} />
      <ThumbCamera target={[-0.8, 0, BB.podZ * 0.7]} dist={12} yaw={0.42} pitch={0.55} fov={40} shift={0.3} range={10} />
      <Blackbird f={40} spike={1} burn={1} cut={1} air={1} podLit={1} airProps={{ slow: 0.6, hot: 0.4, bypass: 0.75 }}
        pod={{ spikeLit: 0.8, shock: 0.8, doors: 1, doorLit: 0.6, tubes: 1, dim: 0.8, fuel: 0.8, soft: true }} />
      <directionalLight position={[6, 12, 9]} intensity={4} color="#fff2e0" />
      <pointLight position={[2, 6, 8]} intensity={70} distance={30} color="#ffe6c8" />
      <pointLight position={[-6, 3, 6]} intensity={22} distance={24} color="#bfe0ff" />
    </group>
  );
}
