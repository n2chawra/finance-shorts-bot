// Thumbnail B (3D, P4 EXPLODED STACK, after Branch Education's 1.86M floating keycaps over glowing traces): one key taken
// apart in a tall stack, keycap on top, then the blue stem, the spring, the clear shell and the base with its two copper
// leaves, floating over a glowing circuit board.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { Block, glow, mat, TECH, ThumbCamera } from "../../three/index";
import { Dust, SkyDome } from "./kit";
import { AMBER, Keycap, KeySwitch, Wall } from "./kb";

export default function ThumbExplode(_: ThumbProps) {
  return (
    <group>
      <SkyDome tint="#101a30" key2="ThumbExplode" specks={4000} />
      <ThumbCamera target={[0.2, 2.4, 0]} dist={6.6} yaw={0.5} pitch={0.08} fov={40} shift={0.3} range={5} />
      <Dust f={0} spec={{ c: [0, 1, 0], r0: 3, r1: 10, size: 0.25, n: 500, color: "#9fd8ff" }} />
      <group position={[0, -0.9, 0]} scale={1.7}>
        <KeySwitch part="base" leafLit={1} />
        <KeySwitch part="leaves" explode={0.5} leafLit={1} />
        <KeySwitch part="spring" explode={1.2} springLit={1} />
        <KeySwitch part="shell" explode={0.6} />
        <KeySwitch part="stem" explode={1.4} stemLit={1} />
        <Keycap position={[0, 3.4, 0]} color="#d9dde6" />
      </group>
      {/* the circuit board below, its traces glowing */}
      <Block size={[12, 0.12, 8]} radius={0.03} material={mat("pcb")} position={[0, -0.9, 0]} />
      <Wall z={-4} y0={-1} tint="#3a7a9a" />
      {[-3.2, -2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4].map((z, i) => <mesh key={z} position={[0, -0.83, z]} material={glow(i % 2 ? TECH.cyan : AMBER, 0.9)}><boxGeometry args={[11, 0.02, 0.06]} /></mesh>)}
      <pointLight position={[1.2, 2.4, 1.4]} intensity={7} distance={6} color="#ffd9a0" />
      <pointLight position={[-1.2, 1.2, 1.0]} intensity={5} distance={5} color={TECH.cyan} />
    </group>
  );
}
