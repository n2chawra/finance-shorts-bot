// Thumbnail B (3D, P6 one labelled secret, after Real Engineering's 4.69M satellite drawn big, engineerguy's 1.35M
// atomic clock and sciBRIGHT's 1.19M satellites over the Earth): one GPS satellite huge over the Earth's curve, its side
// panel open on the glowing clock cabinet, one ring round the clocks.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { ThumbCamera } from "../../three/index";
import { Dust, SkyDome, Stars } from "./kit";
import { Earth, GpsSat } from "./gps";

export default function ThumbClock(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#08101f" key2="ThumbClock" specks={2400} />
      <Stars n={140} r={60} bright={0.6} seed="thc" />
      <ThumbCamera target={[0.2, 0.0, 0.8]} dist={4.6} yaw={0.32} pitch={0.1} fov={40} shift={0.3} range={4} />
      <Dust f={0} spec={{ c: [0, 0, 0], r0: 4, r1: 14, size: 0.12, n: 600 }} />
      <directionalLight position={[-6, 4, 6]} intensity={2.2} />
      <Earth R={30} position={[0, -36, -6]} lights={0.5} clouds={0.8} />
      <GpsSat scale={1.6} wings={1} cut={1} clock={1} antenna={0.8} sun={0.4} rotation-y={0.35} />
      <pointLight position={[0.6, 0.4, 3]} intensity={6} distance={8} color="#7fd8ff" />
    </group>
  );
}
