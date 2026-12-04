// Thumbnail C (3D, P2 hero plus a verdict word, after CNBC's 1.3M "How A Million Miles Of Undersea Cables Power The
// Internet" (the cable held up as the hero) and VISION's 11.9M coil): the cable's cut end blazing with light, rising
// out of dark water, a satellite faint and dim behind it.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { glow, mat, TECH, ThumbCamera } from "../../three/index";
import { Beam, Cross, Dust, Satellite } from "./kit";
import { FloorGrid, grainTexture, SkyDome } from "./kit";

export default function ThumbBeam(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#081a2c" key2="ThumbBeam" specks={5000} />
      <ThumbCamera target={[0.6, 0.6, 0]} dist={4.2} yaw={0.55} pitch={0.14} fov={40} shift={0.3} range={5} />
      <Dust f={0} spec={{ c: [0, 1, 0], r0: 3, r1: 12, size: 0.3, n: 700, color: "#9fd4f0" }} />
      <group rotation-z={0.65}>
        <mesh position={[-2, 0, 0]} rotation-z={Math.PI / 2} material={mat("glossy", "#14161b", { roughness: 0.3 })}><cylinderGeometry args={[0.55, 0.55, 6, 48]} /></mesh>
        <mesh position={[1.02, 0, 0]} rotation-y={Math.PI / 2} material={glow("#ffffff", 1)}><circleGeometry args={[0.3, 32]} /></mesh>
        <mesh position={[1.01, 0, 0]} rotation-y={Math.PI / 2} material={glow(TECH.cyan, 1)}><ringGeometry args={[0.3, 0.5, 40]} /></mesh>
        {Array.from({ length: 12 }, (_, i) => <Beam key={i} a={[1.05, 0, 0]} b={[4.5, 0.9 * Math.sin(i * 0.52), 0.9 * Math.cos(i * 0.52)]} r={0.03} color={i % 3 ? TECH.cyan : "#ffffff"} o={0.9} />)}
      </group>
      <Satellite position={[-1.6, 1.9, -2.2]} scale={1.1} rotation={[0.3, 0.6, 0.2]} o={0.75} />
      <FloorGrid x0={-14} x1={14} z0={-10} z1={10} y={-1.39} step={0.45} color="#6fb0d8" o={1} />
      <pointLight position={[-1.2, 3.2, -1]} intensity={4} distance={4} color="#9fb6ff" />
      <Cross position={[-1.6, 1.9, -1.9]} s={1.1} />
      <mesh position={[0, -1.4, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[30, 30]} /><meshStandardMaterial map={grainTexture("thumbC", "#0a2236", 50, 9000, "rgba(200,230,255,0.4)", 1024, 1024, 0.5, 1.2, 8)} roughness={0.3} /></mesh>
      <pointLight position={[1.6, 1.8, 1.2]} intensity={12} distance={7} color={TECH.cyan} />
      <pointLight position={[-1.5, 0.5, 2]} intensity={4} distance={6} color="#ffb060" />
    </group>
  );
}
