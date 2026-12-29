// Thumbnail A (3D, P1 INSIDE, after the topic's own hits: the demand video's macro of the crown, click and mainspring
// (6.4M), Red Dead Restoration's opened movement with its gears and rubies (3.8M) and the macro of gold and steel wheels
// (1.9M)): our hand-wound movement opened from the back, close on the crown, the ratchet, the coiled mainspring and the
// gold train, lit bright on a teal ground.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { ThumbCamera } from "../../three/index";
import { Grain, SkyDome } from "./kit";
import { Movement } from "./watch";

export default function ThumbInside(_: ThumbProps) {
  const s = { f: 40, wind: 3.2, coil: 0.85, run: 37, explode: 0, hl: {}, caseK: 1 };
  return (
    <group>
      <SkyDome tint="#0f5a66" key2="ThumbInside" specks={2400} />
      <mesh position={[0, 0, -1.6]}><planeGeometry args={[40, 24]} /><Grain k="ThumbInside.tsx" c="#178a94" amp={44} /></mesh>
      <ThumbCamera target={[-0.9, 0.5, 0.4]} dist={6.4} yaw={0.3} pitch={0.2} fov={40} shift={0.3} range={40} />
      <Movement s={s} />
      <pointLight position={[3, 6, 8]} intensity={22} distance={26} color="#fff0d8" />
      <pointLight position={[-6, 3, 6]} intensity={12} distance={20} color="#d8ecff" />
    </group>
  );
}
