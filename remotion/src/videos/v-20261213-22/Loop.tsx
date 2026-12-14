// Loop: "One arm or a wall of punched cards: which would you trust in IBM's first hard drive?"
// Trays of punched cards on a table beside the cabinet (medium on "cards"). "arm": the arm in the cabinet slides up;
// "wall": the trays fill; "punched": the front cards riffle; "cards": the trays light; "trust" (medium on "room"): the
// camera swings to the cabinet; "IBM's": its plate catches the light; "drive": the stack spins as in the first frame.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, CardBoxes, Focus, glow, Stage3D, TECH } from "../../three/index";
import { calmKeys, Drive, FLOOR, k01, pulse, RecTag, ROOM } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const arm = m.at("arm", 2);
  const wall = m.at("wall", 10);
  const punched = m.at("punched", 20);
  const cards = m.at("cards", 30);
  const trust = m.at("trust", 50);
  const ibms = m.at("ibms", 70);
  const drive = m.at("drive", 84);
  const tableY = FLOOR + 0.75;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ROOM} floor={false} bloom={0.7} dof={0.4} blur={1} light={1} threshold={0.92} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={calmKeys(p, m.at, undefined, 40)} seed="v1322-loop" drift={0.01} />
        <Focus at={[-0.5, 0.2, 0.45]} range={3.5} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} color="#fff1dc" castShadow />
        <pointLight position={[1.2, 1.6, 1.5]} intensity={6} color="#cfe3ff" />
        <Drive f={f} spin={f * 0.5} see={1} armY={0.5 - 0.45 * k01(f, arm, 30)} cabHit={[ibms]} hit={[arm, drive]} />
        <group position={[-1.25, tableY, 0.9]} rotation-y={0.25} scale={1.5}>
          <CardBoxes k={k01(f, wall, 14)} riffle={k01(f, punched, 24)} f={f} />
          {pulse(f, cards + 6, 14) > 0.02 && <mesh position={[0, 0.12, 0]} material={glow(TECH.amber, 0.12 * pulse(f, cards + 6, 14))}><boxGeometry args={[1.5, 0.02, 0.62]} /></mesh>}
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
