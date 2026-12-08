// Thumbnail A (3D, playbook P2 THE PEOPLE AT RISK): the Schoharie Creek bridge in the brown spring flood, cars and a
// tractor-trailer on the deck, pier three's footing cut open under the water with the hole beneath it glowing red.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { Banks, Bed, Bridge, Car, DECK, P3, PIER_X, Semi, SLAB_TOP, Stones, Water } from "./world";

export default function Thumb(_: ThumbProps) {
  return (
    <DLookProvider look="storm">
      <ThumbCamera target={[1.4, 1.2, 0.2]} dist={8.5} yaw={0.42} pitch={0.14} fov={40} shift={-0.2} range={10} />
      <mesh><sphereGeometry args={[400, 32, 16]} /><meshBasicMaterial color="#3a434c" side={1} fog={false} /></mesh>
      <fog attach="fog" args={["#5a646c", 18, 70]} />
      <Banks snow={1} />
      <Bridge piers={{ 3: { hot: 1, edge: 1 } }} spans={{ 2: { hot: 0.5 }, 3: { hot: 0.5 } }} />
      {[1, 2, 3, 4].map((i) => <group key={i} position={[PIER_X[i]!, SLAB_TOP, 0]}><Bed scour={i === 3 ? 0.85 : 0} open={i === 3} /></group>)}
      <group position={[P3, SLAB_TOP, 0]}><Stones left={0.25} wash={1} /></group>
      <Water f={60} level={0} murk={1} cutX={P3 + 1.3} />
      <group position={[0.5, DECK, 0.3]}><Semi /></group>
      <group position={[3.6, DECK, 0.9]}><Car color="#7d2a24" /></group>
      <group position={[-4.2, DECK, -0.3]} rotation={[0, Math.PI, 0]}><Car color="#c9c4b8" /></group>
      <directionalLight position={[-30, 40, 20]} intensity={0.9} color="#e8eef2" castShadow />
      <pointLight position={[P3 + 1, -0.6, 1.5]} intensity={6} distance={4} color="#ff5a3a" />
      <ambientLight intensity={0.5} color="#b8c4cf" />
    </DLookProvider>
  );
}
