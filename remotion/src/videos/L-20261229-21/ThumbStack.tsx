// Thumbnail B (3D, P4 exploded stack, after the topic's own hits: Bidle's train of gold wheels floating in a row
// toward a coiled spring (470K), De Griff's movement opened in layers in 3D (436K) and the demand video's coiled
// mainspring beside the crown (6.4M)): the mainspring barrel lifted out of our movement, big and open with its
// coiled spring, the rest of the movement floating apart in layers behind it, on a warm orange ground.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { ThumbCamera } from "../../three/index";
import { Grain, SkyDome } from "./kit";
import { Barrel, Movement, P, STEELC, Wheel } from "./watch";

export default function ThumbStack(_: ThumbProps) {
  const s = { f: 40, wind: 2, coil: 0.7, run: 22, explode: 0.55, hl: {}, caseK: 0 };
  return (
    <group>
      <SkyDome tint="#8a4416" key2="ThumbStack" specks={2400} />
      <mesh position={[0, 0, -5]}><planeGeometry args={[60, 34]} /><Grain k="ThumbStack.tsx" c="#e07a26" amp={40} /></mesh>
      <ThumbCamera target={[0.6, 0.4, 1.6]} dist={9} yaw={0.18} pitch={0.12} fov={40} shift={0.3} range={50} />
      <group position={[3.4, 0.6, -1.5]} rotation-y={-0.5} scale={0.8}><Movement s={s} /></group>
      <group position={[-0.6, 0.2, 2.6]} rotation-y={0.25} scale={1.7}>
        <Barrel coil={0.9} angle={0.3} arbor={-0.8} kSpring={0.35} open={1} />
        <Wheel n={40} r={P.ratchetR} angle={-0.8} kind="ratchet" holes={5} color={STEELC} position={[0, 0, 0.9]} o={0.45} />
      </group>
      <pointLight position={[2, 6, 10]} intensity={22} distance={30} color="#fff0d8" />
      <pointLight position={[-8, 4, 12]} intensity={9} distance={40} color="#d8ecff" />
    </group>
  );
}
