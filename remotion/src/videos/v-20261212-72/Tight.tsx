// Tight: "तार सीधा खींच दें, तो गर्मी की दोपहर में सब ठीक दिखता है।"
// Same street: "तार": the wire rises toward the dotted line; "खींच": it snaps taut, dead straight, the sparrows fly
// off; "गर्मी": the light turns to summer noon; "ठीक": a green tick over the straight wire.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { CrossMark, Span, wirePoint, insulator } from "../../three/daylight/powerline";
import { Birds, SAG } from "./Hook";
import { camAt, k01, MID, Street } from "./props";

export const Tick: React.FC<{ at: [number, number, number]; k: number }> = ({ at, k }) => {
  if (k <= 0.01) return null;
  const s = 0.55 * (k < 1 ? 1.2 * k : 1);
  return (
    <group position={at} scale={s}>
      <mesh position={[-0.22, -0.1, 0]} rotation-z={-Math.PI / 4}><boxGeometry args={[0.5, 0.16, 0.05]} /><meshBasicMaterial color="#2fd067" toneMapped={false} /></mesh>
      <mesh position={[0.18, 0.12, 0]} rotation-z={Math.PI / 4}><boxGeometry args={[0.85, 0.16, 0.05]} /><meshBasicMaterial color="#2fd067" toneMapped={false} /></mesh>
    </group>
  );
};

const Tight: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wire = m.at("तार", 2);
  const pull = m.at("खींच", 16);
  const heat = m.at("गर्मी", 30);
  const ok = m.at("ठीक", 56);
  const sag = SAG * (1 - 0.6 * k01(f, wire, 12)) * (1 - k01(f, pull, 6)) + 0.01;
  const mid = wirePoint(insulator(0, 2), insulator(1, 2), 0.5, sag);
  const pose = camAt(f, [
    { at: 0, pos: [0.6, 4.4, 9.5], look: [MID[0], MID[1] - 0.6, MID[2]], fov: 48 },
    { at: heat, pos: [0.8, 3.0, 13], look: [0, 5.0, -1.2], fov: 48 },
    { at: ok, pos: [0.5, 3.8, 10.5], look: [mid[0], mid[1] - 1.8, mid[2]], fov: 46 },
  ], 16);
  return (
    <Street f={f} pose={pose} weather={f >= heat ? "summer" : "winter"}>
      <Punch f={f} hit={pull} at={mid} amt={0.06}><Span sag={sag} /></Punch>
      <Birds f={f} hop={-100} sway={sag - SAG} fly={k01(f, pull, 30)} />
      <Tick at={[mid[0], mid[1] + 1.0, mid[2] + 0.6]} k={k01(f, ok, 8)} />
      <CrossMark at={[0, -10, 0]} k={0} />
    </Street>
  );
};
export default Tight;
