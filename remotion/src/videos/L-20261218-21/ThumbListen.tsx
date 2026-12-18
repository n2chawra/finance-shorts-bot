// Thumbnail A (3D, P1 INSIDE, after sciBRIGHT's 1.19M satellites-round-the-Earth cover, Zem TV's 1.43M phone with a map
// pin beside a satellite and engineerguy's 1.35M atomic clock): the phone cut open, its map and blue dot lit, the tiny
// clock crystal glowing inside it, and lines from three satellites converging on it.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { glow, TECH, ThumbCamera, type V3 } from "../../three/index";
import { Beam, Dust, SkyDome, Stars } from "./kit";
import { GpsSat, Phone } from "./gps";

const SATS: V3[] = [[-1.6, 3.6, -2.5], [2.4, 4.4, -3.5], [4.6, 2.8, -2]];

export default function ThumbListen(_: ThumbProps) {
  const top: V3 = [0.6, 2.4, 0.5];
  return (
    <group>
      <SkyDome tint="#0a1226" key2="ThumbListen" specks={2600} />
      <Stars n={120} r={40} bright={0.6} seed="thl" />
      <ThumbCamera target={[0.9, 1.1, 0]} dist={6.6} yaw={0.12} pitch={0.05} fov={40} shift={0.34} range={7} />
      <Dust f={0} spec={{ c: [0, 2, 0], r0: 3, r1: 12, size: 0.1, n: 700, color: "#a8d8ff" }} />
      <group position={[0.6, 0.4, 0.4]} rotation={[-0.05, -0.08, -0.06]} scale={1.35}>
        <Phone screen={1} dotOn={1} acc={0.35} send={0} bars={1} xray={0.55} crystal={1} />
      </group>
      {SATS.map((s, i) => (
        <group key={i}>
          <group position={s}><GpsSat scale={0.55} rotation={[0, 0.6 + i, 0.2]} antenna={1} /><mesh material={glow("#e6efff", 0.35)}><sphereGeometry args={[0.7, 14, 10]} /></mesh></group>
          <Beam a={s} b={top} r={0.07} color={TECH.cyan} o={0.85} />
        </group>
      ))}
      <mesh position={[1.05, -0.45, 0.45]} material={glow(TECH.amber, 0.85)}><sphereGeometry args={[0.32, 16, 12]} /></mesh>
      <pointLight position={[0.6, 0.6, 3]} intensity={5} distance={9} color="#9fd0ff" />
      <pointLight position={[-3, 2, 3]} intensity={3} distance={9} color="#ffb070" />
    </group>
  );
}
