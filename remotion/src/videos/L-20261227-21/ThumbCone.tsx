// Thumbnail C (3D, P6 one labelled secret, after Dark Skies' 2.42M red-ringed plane and The RC Geek's 4.69M red arrow on
// one part, and Montgomery College's 3.55M nose-and-inlets view): the whole Blackbird seen from ahead and low on a warm
// ground, its two engine pods with the cones in their mouths lit cyan, the near cone ringed in the overlay.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { BB, Blackbird, ThumbCamera } from "../../three/index";
import { SkyDome } from "./kit";

export default function ThumbCone(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#7e2a0e" key2="ThumbCone" specks={5200} />
      <ThumbCamera target={[0.6, 0, BB.podZ * 0.4]} dist={8.8} yaw={0.95} pitch={0.22} fov={40} shift={0.3} range={10} />
      <Blackbird f={30} spike={0.2} burn={0.8} podLit={0.5} pod={{ spikeLit: 1 }} />
      <directionalLight position={[8, 8, 8]} intensity={4.5} color="#fff2e0" />
      <pointLight position={[6, 2, 6]} intensity={60} distance={24} color="#dff2ff" />
      <pointLight position={[-6, 4, -4]} intensity={30} distance={24} color="#ffd0a0" />
    </group>
  );
}
