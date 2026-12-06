// Thumbnail A (3D, playbook P1 THE REAL THING): the West Fertilizer plant at dusk from above, its long wooden shed
// burning with flames out of the cupola and a black column of smoke, the grain silos and the fire engine beside it,
// the town's rooftops behind: the picture the topic's own hits use (the CSB's aerial of the burning plant).
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { DLookProvider, ThumbCamera } from "../../three/index";
import { Crew, FireEngine, Flames, Ground, Houses, Plant, Railcar, Railway, Roads, Shed, ShedSmoke, TownBuildings, Trees } from "./world";

export default function Thumb(_: ThumbProps) {
  return (
    <DLookProvider look="nightGrid">
      <ThumbCamera target={[-1, 3.5, -3]} dist={26} yaw={0.85} pitch={0.42} fov={38} shift={0.2} range={30} />
      <mesh><sphereGeometry args={[400, 32, 16]} /><meshBasicMaterial color="#1f2238" side={1} fog={false} /></mesh>
      <fog attach="fog" args={["#4a3a3a", 60, 260]} />
      <Ground />
      <Roads />
      <Railway />
      <Trees />
      <Houses />
      <TownBuildings lit={1} f={40} />
      <Shed f={40} burn={0.9} />
      <Plant f={40} />
      <Railcar />
      <Flames f={40} level={1.6} at={[[0, 7.2, -5], [0, 4.6, -7]]} scale={1.7} />
      <ShedSmoke f={40} kind="dark" />
      <FireEngine at={[6.5, 0, -6]} f={0} />
      <Crew f={40} spots={[[4.4, 0.3, -7.2], [4.9, 0.3, -6.6], [5.6, 0.3, -8.0]]} />
      <directionalLight position={[-160, 14, 20]} intensity={0.9} color="#ff9a5a" castShadow />
      <directionalLight position={[40, 30, 60]} intensity={0.6} color="#9fb4e0" />
      <ambientLight intensity={0.3} color="#8a8aa8" />
    </DLookProvider>
  );
}
