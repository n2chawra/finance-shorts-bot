// Thumbnail A (3D, P1 INSIDE, after Cleo Abram's 2.4M "So You Just Cut A Deep Sea Internet Cable" and Factron's cable
// with its fibres fanned out): the sea cable sliced open in steps, armour, copper, steel and the tube, its glass fibres
// fanned out and blazing at the cut.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { glow, mat, TECH, ThumbCamera } from "../../three/index";
import { Beam, Dust } from "./kit";
import { FloorGrid, grainTexture, SkyDome } from "./kit";

export default function ThumbCable(_: ThumbProps) {
  const Y = 0;
  return (
    <group>
      <SkyDome tint="#0d1428" key2="ThumbCable" specks={5000} />
      <ThumbCamera target={[1.4, Y + 0.1, 0]} dist={5.6} yaw={0.5} pitch={0.22} fov={40} shift={0.3} range={4} />
      <Dust f={0} spec={{ c: [0, 0, 0], r0: 4, r1: 12, size: 0.3, n: 700, color: "#8fe8ff" }} />
      <group position={[-2.6, 0, 0]}>
      <mesh position={[-3.5, Y, 0]} rotation-z={Math.PI / 2} material={mat("glossy", "#14161b", { roughness: 0.3 })}><cylinderGeometry args={[0.8, 0.8, 7, 48]} /></mesh>
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return <mesh key={i} position={[0.35, Y + Math.sin(a) * 0.74, Math.cos(a) * 0.74]} rotation-z={Math.PI / 2} material={mat("brushed", "#b8bfc9")}><cylinderGeometry args={[0.07, 0.07, 0.7, 10]} /></mesh>;
      })}
      <mesh position={[0.9, Y, 0]} rotation-z={Math.PI / 2} material={mat("copper", undefined, { emissive: "#ff9a3a", emissiveIntensity: 0.3 })}><cylinderGeometry args={[0.6, 0.6, 1.8, 40]} /></mesh>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return <mesh key={i} position={[1.4, Y + Math.sin(a) * 0.42, Math.cos(a) * 0.42]} rotation-z={Math.PI / 2} material={mat("brushed", "#dde2ea")}><cylinderGeometry args={[0.1, 0.1, 2.8, 10]} /></mesh>;
      })}
      <mesh position={[2.0, Y, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#eef1f5")}><cylinderGeometry args={[0.22, 0.22, 4, 28]} /></mesh>
      {Array.from({ length: 32 }, (_, i) => {
        const z = (i - 15.5) * 0.06, yy = Y + ((i * 5) % 7 - 3) * 0.07;
        return <group key={i}><Beam a={[4, Y, 0]} b={[5.6, yy + 0.35 + 0.08 * (i % 4), z * 3.2]} r={0.03} color={["#38e1ff", "#ffb340", "#7fe0ff", "#ff6a8a"][i % 4]!} o={1} /><mesh position={[5.6, yy + 0.35 + 0.08 * (i % 4), z * 3.2]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.05, 10, 8]} /></mesh></group>;
      })}
      <mesh position={[4.02, Y, 0]} rotation-y={Math.PI / 2} material={glow("#ffffff", 1)}><circleGeometry args={[0.2, 24]} /></mesh>
      </group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -1.2, 0]}><planeGeometry args={[40, 30]} /><meshStandardMaterial map={grainTexture("thumbA", "#1b1f26", 40, 8000, "rgba(150,170,200,0.3)", 1024, 1024, 0.5, 1.2, 8)} roughness={0.8} /></mesh>
      <FloorGrid x0={-14} x1={14} z0={-10} z1={10} y={-1.19} step={0.45} color="#7f9fd0" o={1} />
      <pointLight position={[4.6, 0.6, 0.8]} intensity={10} distance={6} color={TECH.cyan} />
      <pointLight position={[0.9, 1.6, 1.4]} intensity={6} distance={5} color="#ffb060" />
    </group>
  );
}
