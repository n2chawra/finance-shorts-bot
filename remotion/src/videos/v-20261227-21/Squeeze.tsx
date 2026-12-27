// Squeeze: "and the fluid squeezes out through a valve whose gap keeps closing."
// The engine cut open, see-through. "fluid": amber fluid starts jetting out of the cylinder's far end. "squeezes": the
// ram drives deeper. "valve" (close on the control valve): CONTROL VALVE lands on it, the jet streaming through its
// orifice toward the accumulator. "gap": a glowing ring marks the orifice's opening. "closing": the metering pin pushes
// in, the opening shrinks, the ring tightens and the stream thins, while the accumulator's gauge climbs.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor } from "../../three/index";
import { camKeys, Engine, ENG, ENG_A, EngineRoom, engPoint, IllTag, k01 } from "./props";

const A: Record<string, CamAnchor> = {
  ...ENG_A,
  valve: { look: [ENG.valveX + 0.2, ENG.Y, -0.5], dir: [0.3, 0.5, 1], d: 7.5 },
  flow: { look: [ENG.valveX, ENG.Y + 0.2, -1.3], dir: [0.45, 0.6, 1], d: 8 },
};

const Squeeze: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fluid = m.at("fluid", 9);
  const squeezes = m.at("squeezes", 20);
  const valveW = m.at("valve", 48);
  const gap = m.at("gap", 66);
  const closing = m.at("closing", 81);
  const stroke = 0.65 + 0.2 * k01(f, squeezes, 50, (t) => 1 - Math.pow(1 - t, 2));
  const valve = 1 - 0.85 * k01(f, closing, 22);
  const flow = k01(f, fluid, 8) * (1 - 0.65 * k01(f, closing, 22));
  const orR = 0.04 + 0.13 * valve;
  const ring = k01(f, gap, 6);
  return (
    <EngineRoom f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v2721-squeeze" />
      <Focus at={f < valveW ? A.cylinder!.look : engPoint("orifice")} range={f < valveW ? 8 : 3} />
      <Engine f={f} stroke={stroke} see={1} valve={valve} flow={flow} cableLit={0.4} meter={0.45} hit={[squeezes, closing]} />
      {/* (the setting dial's post is left out here: from the valve's side it stood in front of the valve) */}
      {ring > 0.02 && (
        // the orifice's opening drawn over the valve body (seen through it), shrinking as the gap closes
        <mesh position={[ENG.valveX, ENG.Y, ENG.orificeZ]} renderOrder={10}>
          <ringGeometry args={[orR, orR + 0.05, 40]} />
          <meshBasicMaterial color="#38e1ff" transparent opacity={0.55 + 0.45 * ring} depthTest={false} toneMapped={false} side={2} />
        </mesh>
      )}
      <Label3D at={[ENG.valveX, ENG.Y + 0.5, 0]} offset={[0.9, 1.5, 0.6]} text="CONTROL VALVE" start={valveW + 2} px={56} color={TECH.white} dot={0.06} />
      <Label3D at={[ENG.valveX, ENG.Y, ENG.orificeZ]} offset={[-0.9, 1.0, 0.8]} text="GAP" sub="closing" start={gap + 2} px={56} color={TECH.cyan} dot={0.05} align="right" />
    </EngineRoom>
  );
};
export default Squeeze;
