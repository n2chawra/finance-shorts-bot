// Spent: "But where does that spent gas go?"
// "But": both turbines spinning side by side, close on the oxygen one. "where": a "?" lights where the two ducts end,
// above the dark main chamber. "spent" (pulling back to the whole powerhead): the orange and the pale hot gas leave
// both turbines into the two ducts. "gas": both ducts glow, packed with hot dots. "go": the dots press up against the
// ducts' closed ends.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { raptorPoint } from "../../three/Raptor";
import { A, camKeys, DUCT_U, HotDots, IllTag, k01, RaptorStage, spin, TURB_U, W } from "./props";

const Spent: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const but = m.at("but", 3);
  const where = m.at("where", 7);
  const spent = m.at("spent", 20);
  const gas = m.at("gas", 27);
  const go = m.at("go", 36);
  const s = spin(f + 1010, 0.9);
  const reach = TURB_U + (DUCT_U - TURB_U) * k01(f, spent, 10);
  return (
    <RaptorStage f={f} hit={[but, spent, go]} overlay={<IllTag />}
      engine={{
        cut: 1, fuelFire: 0.6, oxFire: 0.6, fuelSpin: s, oxSpin: -s, mainFire: 0,
        highlight: f >= gas ? ["fuelDuct", "oxDuct"] : undefined, highlightColor: "#9a5416",
        seed: "v2522",
      }}>
      <Camera3D keys={camKeys(p)} seed="v2522-spent" />
      <HotDots side="fuel" f={f} k={1} reach={reach} press={k01(f, go, 10)} n={44} />
      <HotDots side="ox" f={f} k={1} reach={reach} press={k01(f, go, 10)} n={44} />
      <Focus at={f < spent ? A.oxPump!.look : A.powerhead!.look} range={4} />
      <Label3D at={W(raptorPoint("dome"))} offset={[0.02, -0.7, 0.35]} text="?" sub="where does it go" start={spent + 4} px={84} color={TECH.amber} />
    </RaptorStage>
  );
};
export default Spent;
