// Thumbnail C (3D, playbook P4 THE NAME AS TITLE): the Thruway bridge side-on in the rain at the moment pier three
// tips, its two spans folding into the brown flood, the name SCHOHARIE huge over it.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { Banks, Bed, Bridge, Car, PIER_X, RainFall, SLAB_TOP, Stones, Water } from "./world";

export default function ThumbC(_: ThumbProps) {
  return (
    <DLookProvider look="storm">
      <ThumbCamera target={[1.8, 1.0, 0]} dist={8.2} yaw={0.18} pitch={0.06} fov={40} shift={-0.22} range={10} />
      <mesh><sphereGeometry args={[400, 32, 16]} /><meshBasicMaterial color="#2a323a" side={1} fog={false} /></mesh>
      <fog attach="fog" args={["#6f7a82", 18, 70]} />
      <Banks snow={1} />
      <Bridge piers={{ 3: { drop: 0.3, tilt: 0.3, hot: 1 } }} spans={{ 2: { fold: 0.55, hinge: "left", hot: 0.8, riders: <group position={[2.4, 0, 0.5]}><Car /></group> }, 3: { fold: 0.55, hinge: "right", hot: 0.8 } }} />
      {[1, 2, 3, 4].map((i) => <group key={i} position={[PIER_X[i]!, SLAB_TOP, 0]}><Bed scour={i === 3 ? 0.9 : 0} /></group>)}
      <group position={[PIER_X[3]!, SLAB_TOP, 0]}><Stones left={0.25} wash={1} /></group>
      <Water f={60} level={0} />
      <RainFall f={60} />
      <directionalLight position={[-30, 40, 20]} intensity={1.4} color="#e8eef2" castShadow />
      <ambientLight intensity={0.55} color="#b8c4cf" />
    </DLookProvider>
  );
}
