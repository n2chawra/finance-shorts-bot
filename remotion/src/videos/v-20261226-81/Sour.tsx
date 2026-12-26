// Sour: "so sour it sits between pH {fact1} and {fact2}, with an enzyme that cuts up protein."
// Above the lining, in the acid: a glass pH gauge stands in falling drops. "between": its marker slides to the red end,
// the figures on it. "enzyme": a teal enzyme rides a protein chain. "protein": the chain snaps into three pieces.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, Label3D, PhStrip, ProteinChain, StomachWall } from "../../three/index";

import { BlueStage, camKeys, IllTag, k01, WA } from "./props";

type Params = { fig?: { low?: string; high?: string } };
type V = [number, number, number];
/** the gauge standing in the acid, the protein chain to its right (upright, so it is big and whole in a tall frame) */
const GAUGE: V = [0, 0.8, 0.3], CHAIN: V = [1.15, 0.92, 0.25];
const SA = {
  ...WA,
  gauge: { look: [0, 0.92, 0.3] as V, dir: [0.12, 0.1, 1] as V, d: 2.0 },
  chain: { look: [CHAIN[0], CHAIN[1], CHAIN[2]] as V, dir: [0.1, 0.08, 1] as V, d: 1.9 },
};

const Sour: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const sour = m.at("sour", 0), sits = m.at("sits", 12), between = m.at("between", 20), withW = m.at("with", 60), andW = m.at("and", 45), enzyme = m.at("enzyme", 90), cuts = m.at("cuts", 105), protein = m.at("protein", 120);
  const flashK = Math.max(0, 1 - Math.abs(f - withW - 4) / 8);
  return (
    <BlueStage f={f} dof={0.12} overlay={<><IllTag /><SourceLine p={p} y={1290} /></>}>
      <Camera3D keys={camKeys(p, SA, [{ sec: 0, size: "medium", on: "gauge" }, { at: "enzyme", size: "medium", on: "chain" }])} seed="sour" drift={0.003} />
      <Focus at={f < enzyme ? GAUGE : CHAIN} range={1.5} />
      <StomachWall f={f} hit={[sour, between, andW, withW]} mucus={0.2} rain={0.5 + 0.5 * k01(f, sour, 10)} pour={0.4} layers={0} />
      {/* the gauge rises out of the acid on "sour", its marker sinks to the red end on "between" and settles on "and" */}
      <group position={[GAUGE[0], GAUGE[1] - 0.25 * (1 - k01(f, sour - 4, 16, undefined)), GAUGE[2]]} rotation-z={0.04 * Math.sin(f * 0.07)}>
        <PhStrip scale={0.8 * (1 + 0.06 * flashK)} k={k01(f, sour - 4, 14)} mark={0.85 - 0.72 * k01(f, between, 22) + 0.04 * Math.sin(Math.PI * k01(f, andW - 6, 14))} f={f + 3 * k01(f, sits, 6)} />
      </group>
      <FigLabel3D fig={`pH ${fig.low ?? ""}–${fig.high ?? ""}`} at={[GAUGE[0], GAUGE[1] + 0.58, GAUGE[2]]} start={between + 6} count={0} px={96} color="#e9ff7a" />
      <Label3D at={[GAUGE[0] + 0.07, GAUGE[1] - 0.3, GAUGE[2]]} offset={[0.18, -0.05, 0.1]} text="MOST ACIDIC" start={andW} end={enzyme + 10} px={54} color="#ff8a7a" dot={0.015} />
      {/* the protein upright: the enzyme rides down it on "enzyme", closes on "cuts", the chain snaps on "protein" */}
      <ProteinChain position={CHAIN} rotation-z={1.35} scale={0.6} f={f} ride={k01(f, enzyme - 10, Math.max(12, cuts - enzyme + 6))} cut={k01(f, protein, 16)} />
      <Label3D at={[CHAIN[0] - 0.1, CHAIN[1] + 0.25, CHAIN[2]]} offset={[-0.15, 0.12, 0.1]} text="ENZYME" start={enzyme + 4} px={56} color="#7fe8dc" dot={0.015} align="right" />
    </BlueStage>
  );
};
export default Sour;
