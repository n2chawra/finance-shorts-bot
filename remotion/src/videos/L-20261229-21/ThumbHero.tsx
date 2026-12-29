// Thumbnail C (3D, P2 the hero object glowing plus a verdict, after the topic's own hits: Wristwatch Revival's
// movement on a green bench mat (690K), Red Dead Restoration's movement on dark with its tools (3.8M) and the
// documentary's macro (1.9M)): the finished chronograph dial up beside its opened movement on a bright green mat.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { mat, ThumbCamera } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Grain, SkyDome } from "./kit";
import { Movement, Watch } from "./watch";

export default function ThumbHero(_: ThumbProps) {
  const s = { f: 40, wind: 1, coil: 0.8, run: 30, explode: 0, hl: {}, caseK: 1, chrono: { hand: 1.2, col: 1, couple: 1, hammer: 0 } };
  return (
    <group>
      <SkyDome tint="#1d6b45" key2="ThumbHero" specks={2400} />
      <mesh position={[0, -0.3, 0]}><BevelGeometry args={[40, 0.4, 30]} /><Grain k="ThumbHero.tsx" c="#2f9a63" amp={40} /></mesh>
      <ThumbCamera target={[0.8, 0.6, 0]} dist={10} yaw={0.15} pitch={0.95} fov={40} shift={0.3} range={50} />
      <group position={[-1.2, 0.5, 0.3]} rotation-x={-Math.PI / 2} rotation-z={0.25}><Watch s={s} strap glass={0.15} /></group>
      <group position={[5.2, 0.4, 1.4]} rotation-x={-Math.PI / 2} rotation-z={-0.3} scale={0.75}><Movement s={s} /></group>
      <mesh position={[3, 0.1, 4.2]} rotation-y={0.4} material={mat("brushed", "#d6dae2")}><BevelGeometry args={[3, 0.06, 0.08]} /></mesh>
      <pointLight position={[2, 9, 6]} intensity={30} distance={30} color="#fff2dc" />
      <pointLight position={[-6, 5, 6]} intensity={12} distance={24} color="#d8ecff" />
    </group>
  );
}
