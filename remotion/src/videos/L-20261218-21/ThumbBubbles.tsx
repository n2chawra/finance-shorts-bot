// Thumbnail C (3D, P3 scale shock, after BRIGHT SIDE's 1.01M satellites with signal lines over the land, sciBRIGHT's
// 1.19M satellites round the Earth and Zem TV's 1.43M phone map pin): a tiny blue dot on a night city grid under the
// huge distance bubbles of four satellites, all crossing at that one dot.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { glow, TECH, ThumbCamera, type V3 } from "../../three/index";
import { Dust, SkyDome, Stars } from "./kit";
import { BLUE, Bubble, GpsSat, Tower } from "./gps";

const SATS: V3[] = [[-9, 11, -4], [8, 12, -6], [2, 14, -12], [11, 9, 3]];

export default function ThumbBubbles(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#0a1024" key2="ThumbBubbles" specks={2400} />
      <Stars n={120} r={60} bright={0.55} seed="thb" />
      <ThumbCamera target={[0.5, 4.5, 0]} dist={30} yaw={0.3} pitch={0.45} fov={40} shift={0.25} range={18} />
      <Dust f={0} spec={{ c: [0, 4, 0], r0: 6, r1: 20, size: 0.14, n: 700 }} />
      <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#0d1424" roughness={0.9} /></mesh>
      {Array.from({ length: 11 }, (_, i) => <mesh key={`x${i}`} rotation-x={-Math.PI / 2} position={[-15 + i * 3, 0.02, 0]}><planeGeometry args={[0.12, 40]} /><meshBasicMaterial color="#5a7ab0" toneMapped={false} /></mesh>)}
      {Array.from({ length: 11 }, (_, i) => <mesh key={`z${i}`} rotation-x={-Math.PI / 2} position={[0, 0.02, -15 + i * 3]}><planeGeometry args={[40, 0.12]} /><meshBasicMaterial color="#5a7ab0" toneMapped={false} /></mesh>)}
      {[[-4.5, -4], [4.5, -5], [-6, 3], [6, 2]].map(([x, z], i) => <Tower key={i} position={[x!, 0, z!]} w={2} h={3 + i} d={2} lit={0.7} seed={`thb${i}`} />)}
      {SATS.map((s, i) => (
        <group key={i}>
          <group position={s}><GpsSat scale={1.1} rotation={[0, i, 0.2]} antenna={1} /><mesh material={glow(i === 3 ? TECH.amber : "#e6efff", 0.4)}><sphereGeometry args={[1.3, 14, 10]} /></mesh></group>
          <Bubble r={Math.hypot(s[0], s[1], s[2])} position={s} o={0.6} color={i === 3 ? TECH.amber : TECH.cyan} thick={2.5} />
        </group>
      ))}
      <mesh position={[0, 0.4, 0]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.5, 16, 12]} /></mesh>
      <mesh position={[0, 0.4, 0]} material={glow(BLUE, 0.9)}><sphereGeometry args={[0.65, 16, 12]} /></mesh>
      <mesh position={[0, 0.06, 0]} rotation-x={-Math.PI / 2} material={glow(BLUE, 0.6)}><ringGeometry args={[1.0, 1.3, 40]} /></mesh>
      <pointLight position={[0, 3, 2]} intensity={5} distance={10} color="#8fc2ff" />
    </group>
  );
}
