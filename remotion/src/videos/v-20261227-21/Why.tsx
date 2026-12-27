// Why: "So why not just tie it tight?"
// Back on the deck, an illustration (tagged): the same wire across the empty landing lane. "tie": its two ends snap off
// their slots onto big bolts in the deck, a WHAT IF tag on it. "tight" (close on the near bolt): the wire lights and
// pulls straight and taut between them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor } from "../../three/index";
import { camKeys, DECK, DeckWorld, IllTag, k01, pulse, WIRE_X } from "./props";

/** The tied-wire illustration's anchors (the deck still: X = 0). */
export const TIE_A: Record<string, CamAnchor> = {
  bolts: { look: [WIRE_X + 1, 0.2, -5], dir: [-0.45, 0.62, -1], d: 23 },
  bolt: { look: [WIRE_X, 0.25, -DECK.endZ + 1.2], dir: [-0.5, 0.65, -0.8], d: 15 },
};

const Why: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tie = m.at("tie", 25);
  const tight = m.at("tight", 34);
  const tied = k01(f, tie - 3, 6);
  return (
    <DeckWorld f={f} X={0} hit={[tie, tight]} deck={{ catchWire: -1, tied, wireLit: 0 }} overlay={<IllTag />}
      under={tied > 0.5 ? <TautGlow f={f} tight={tight} /> : null}>
      <Camera3D keys={camKeys(p, TIE_A)} seed="v2721-why" />
      <Focus at={f < tight ? TIE_A.bolts!.look : TIE_A.bolt!.look} range={8} />
      <Label3D at={[WIRE_X, 0.3, -7]} offset={[0.8, 1.8, 0.4]} text="WHAT IF" sub="bolted at both ends" start={tie - 6} px={64} color={TECH.amber} dot={0.15} />
      {pulse(f, tie, 6) > 0 && <mesh position={[WIRE_X, 0.3, -DECK.endZ]}><sphereGeometry args={[0.6 * pulse(f, tie, 6), 12, 10]} /><meshBasicMaterial color="#fff6d0" transparent opacity={0.7} toneMapped={false} /></mesh>}
    </DeckWorld>
  );
};

/** A glowing line along the tied wire (deck frame), lighting from "tight". */
const TautGlow: React.FC<{ f: number; tight: number }> = ({ f, tight }) => {
  const k = k01(f, tight, 6);
  if (k <= 0.02) return null;
  return (
    <mesh position={[WIRE_X, DECK.wireY + 0.1, 0]} rotation-x={Math.PI / 2}>
      <cylinderGeometry args={[0.11, 0.11, 2 * DECK.endZ * k, 10]} />
      <meshBasicMaterial color="#ffcf3a" transparent opacity={0.8} toneMapped={false} />
    </mesh>
  );
};
export default Why;
