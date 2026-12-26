// Ulcer: "When that shield fails, usually from a germ or certain painkillers, acid eats a sore into the wall: an ulcer."
// Back inside the cut-open stomach, near its exit. "shield": the spot of wall near the exit dims, its sheen gone.
// "germ": a small spiral germ wriggles onto it. "painkillers": a plain capsule drifts down beside it. "sore": acid washes
// over and a raw red crater sinks into the wall. "ulcer": ULCER writes on. No gore: a clean illustration.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Germ, GlassStomach, Label3D, Pill, STOMACH } from "../../three/index";
import { BlueStage, camKeys, IllTag, k01, STA } from "./props";

const U = STOMACH.ulcer;
const Ulcer: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const shield = m.at("shield", 10), germ = m.at("germ", 40), pills = m.at("painkillers", 70), sore = m.at("sore", 110), ulcer = m.at("ulcer", 140);
  const anchors = { ...STA, ulcer: { look: U, dir: [0.25, 0.2, 1] as [number, number, number], d: 1.5 } };
  return (
    <BlueStage f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, anchors)} seed="ulcer" drift={0.003} />
      <Focus at={U} range={1.0} />
      <GlassStomach f={f} hit={[shield, sore, ulcer]} open={1} churn={0.5} acid={0} splash={sore - 6} ulcer={k01(f, sore, 30)} lit={0.15} />
      <Germ position={[U[0] - 0.17, U[1] + 0.1, U[2] + 0.03]} scale={0.3} k={k01(f, germ, 10)} f={f} />
      <Pill position={[U[0] + 0.18, U[1] + 0.14 - 0.04 * k01(f, pills, 14), U[2] + 0.03]} rotation={[0.3, 0.2, 1.2]} scale={0.28} k={k01(f, pills, 8)} />
      <Label3D at={U} offset={[-0.05, -0.2, 0.12]} text="ULCER" start={ulcer} px={64} color="#ff9a7a" dot={0.012} />
    </BlueStage>
  );
};
export default Ulcer;
