// Thumbnail B (3D, P2 hero, after Not What You Think's 3.22M shot of the plane from above and behind with both afterburners
// glowing, and Real Engineering's 10.37M hero): the whole Blackbird from above and behind on a deep blue sky, both
// afterburners lit long and orange, the pods' outlines glowing.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { Blackbird, ThumbCamera } from "../../three/index";
import { SkyDome } from "./kit";

export default function ThumbHero(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#082050" key2="ThumbHero" specks={4200} />
      <ThumbCamera target={[-2.2, 0, 0]} dist={12} yaw={-1.75} pitch={0.85} fov={40} shift={0.3} range={10} />
      <Blackbird f={20} spike={1} burn={1} podLit={1} />
      <directionalLight position={[-4, 12, 6]} intensity={5.5} color="#fff2e0" />
      <pointLight position={[-9, 2, 0]} intensity={70} distance={18} color="#ff8a3a" />
      <pointLight position={[2, 6, 6]} intensity={60} distance={26} color="#e6efff" />
    </group>
  );
}
