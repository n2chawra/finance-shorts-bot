// Thumbnail B (3D, P5 split view, after Kurzgesagt's 8.25M and 9.96M covers of cooling towers on a bright ground): the
// plant's round reactor building sliced open on its glowing vessel, two cooling towers steaming behind it.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { mat, ThumbCamera } from "../../three/index";
import { SkyDome } from "./kit";
import { Plume, Vessel } from "./reactor";

const TowerT: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    {Array.from({ length: 8 }, (_, i) => {
      const r = (u: number) => 3.6 * (0.6 + 0.4 * Math.pow(Math.abs(u - 0.75) / 0.75, 1.7));
      return <mesh key={i} position={[0, ((i + 0.5) / 8) * 13, 0]} material={mat("clay", "#9aa0aa")}><cylinderGeometry args={[r((i + 1) / 8), r(i / 8), 13 / 8 + 0.01, 40, 1, true]} /></mesh>;
    })}
  </group>
);

export default function ThumbPlant(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#0d1d48" key2="ThumbPlant2" specks={5200} />
      <ThumbCamera target={[0.4, 4.4, 0]} dist={10.5} yaw={0.3} pitch={0.12} fov={40} shift={0.3} range={30} />
      <hemisphereLight args={["#bcd0ff", "#2a2a30", 0.9]} />
      <directionalLight position={[-10, 12, 12]} intensity={2.4} color="#fff0d8" />
      <mesh rotation-x={-Math.PI / 2} material={mat("clay", "#2c3a24")}><planeGeometry args={[120, 80]} /></mesh>
      <TowerT x={-8} z={-9} />
      <TowerT x={9} z={-12} />
      <TowerT x={-16} z={-16} />
      <Plume f={90} at={[-16, 13, -16]} k={1} h={9} w={3.2} seed="tC" />
      <Plume f={60} at={[-8, 13, -9]} k={1} h={9} w={3.2} seed="tA" />
      <Plume f={20} at={[9, 13, -12]} k={1} h={9} w={3.2} seed="tB" />
      {/* the reactor building, its front cut open */}
      <mesh position={[0, 5, 0]} material={mat("clay", "#5d6068", { side: 2 })}><cylinderGeometry args={[3.4, 3.4, 10, 48, 1, true, 0.8, Math.PI * 2 - 1.6]} /></mesh>
      <mesh position={[0, 10.9, 0]} material={mat("clay", "#4f525a", { side: 2 })}><coneGeometry args={[3.45, 1.8, 48, 1, true, 0.8, Math.PI * 2 - 1.6]} /></mesh>
      <group position={[0, 0.3, 0.3]} scale={0.95}><Vessel f={40} cut={1} glowK={1} bright={0.8} rods={0.3} flow={1} /></group>
      {/* the turbine hall beside it, its windows lit */}
      <mesh position={[6.4, 2.6, -2]} material={mat("clay", "#8f96a0")}><boxGeometry args={[5, 5.2, 6]} /></mesh>
      {Array.from({ length: 12 }, (_, i) => <mesh key={`hw${i}`} position={[4.4 + (i % 6) * 0.8, 1.4 + Math.floor(i / 6) * 2, 1.02]} material={mat("clay", "#ffd890", { emissive: "#ffcf70", emissiveIntensity: 1 })}><boxGeometry args={[0.45, 0.8, 0.02]} /></mesh>)}
      {/* power lines and pylons leaving the plant */}
      {[[-7, 3], [-12, 5]].map(([x, z], i) => (
        <group key={i} position={[x!, 0, z!]}>
          <mesh position={[0, 4, 0]} material={mat("clay", "#3b4048")}><cylinderGeometry args={[0.12, 0.35, 8, 4]} /></mesh>
          <mesh position={[0, 8, 0]} material={mat("clay", "#3b4048")}><boxGeometry args={[3, 0.14, 0.14]} /></mesh>
        </group>
      ))}
      {[-1.2, 0, 1.2].map((dz, i) => <mesh key={`w${i}`} position={[-9.5, 7.9, 4 + dz * 0.2]} rotation-y={Math.atan2(5, 2)} material={mat("clay", "#2a2e35")}><boxGeometry args={[0.04, 0.04, 5.4]} /></mesh>)}
      {/* the steel deck ring and the rim of the cut */}
      <mesh position={[0, 0.2, 0]} material={mat("clay", "#5c5f66")}><cylinderGeometry args={[3.6, 3.6, 0.4, 48]} /></mesh>
      <pointLight position={[0, 4, 5]} intensity={16} distance={14} color="#ffc070" />
      <pointLight position={[-8, 16, 4]} intensity={10} distance={30} color="#ffe2c0" />
    </group>
  );
}
