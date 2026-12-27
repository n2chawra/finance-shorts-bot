// Ram: "Below deck on a Nimitz-class carrier, the cable drags a piston into a tube of fluid,"
// Back in the engine room, the engine's cylinder still in its casing. "deck": the cable coming down through the
// deckhead lights up into the engine, seen straight onto its cut-open cylinder. "Nimitz-class": a NIMITZ-CLASS plate lands on it.
// "cable": the reeving pulls taut round the crosshead's sheaves. "drags": the crosshead slides in, dragging the ram.
// "piston" (medium on the cylinder): the ram slides deeper into the cylinder. "fluid" (close on the ram's end): the
// fluid glows and starts jetting out through the valve (the cylinder is see-through, full of amber fluid, from frame 0).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Dots3D, Focus, Label3D, TECH, type CamAnchor } from "../../three/index";
import { camKeys, Engine, ENG, ENG_A, EngineRoom, engPoint, flowDots, IllTag, k01, SET_MARK, SetDial } from "./props";

export const RAM_A: Record<string, CamAnchor> = {
  ...ENG_A,
  ram: { look: [-0.8, 1.3, 0], dir: [0.3, 0.45, 1], d: 8.5 },
  /** low along the engine from the crosshead end: the see-through cylinder, the ram and the crosshead the cable pulls */
  cut: { look: [0.8, 1.3, 0.2], dir: [0.75, 0.25, 0.65], d: 14 },
};

const Ram: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const deck = m.at("deck", 20);
  const nimitz = m.at("nimitz-class", 36);
  const cable = m.at("cable", 77);
  const drags = m.at("drags", 89);
  const piston = m.at("piston", 102);
  const fluid = m.at("fluid", 135);
  const stroke = 0.22 + 0.08 * k01(f, 0, Math.max(10, drags), (t) => t) + 0.18 * k01(f, drags, 20) + 0.17 * k01(f, piston, 40);
  const lead: [number, number, number][] = [[engPoint("leadOut")[0], 5.6, engPoint("leadOut")[2]], engPoint("fairlead"), engPoint("fixedSheaves")];
  const leadK = k01(f, deck, 10);
  return (
    <EngineRoom f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, RAM_A)} seed="v2721-ram" />
      <Focus at={f < piston ? RAM_A.cut!.look : RAM_A.ram!.look} range={f < piston ? 9 : 4} />
      <Engine f={f} stroke={stroke} casing={undefined} see={1} flow={k01(f, fluid, 12)} cableLit={0.3 + 0.4 * leadK + 0.3 * k01(f, cable, 8)}
        meter={0.3} hit={[nimitz, drags, fluid]} />
      <SetDial needle={SET_MARK} lit={0.15} />
      {leadK > 0.02 && <Dots3D points={flowDots(lead, f, 16, 0.05)} color="#bff3ff" size={0.09} bright={1.5} show={leadK} />}
      <Label3D at={[(ENG.cylX0 + ENG.cylX1) / 2, 2.35, 1.0]} offset={[0.6, 0.7, 0.8]} text="NIMITZ-CLASS" sub="its arresting engine" start={nimitz + 4} end={piston} px={56} color={TECH.white} dot={0.08} />
      <Label3D at={engPoint("ram", stroke)} offset={[0.6, 1.4, 0.8]} text="PISTON" sub="the ram" start={piston + 2} px={56} color={TECH.amber} dot={0.06} />
      <Label3D at={[ENG.cylX0 + 1.5, 1.3, 0.45]} offset={[-0.6, 1.4, 0.8]} text="FLUID" start={fluid + 4} px={56} color={TECH.amber} dot={0.06} align="right" />
    </EngineRoom>
  );
};
export default Ram;
