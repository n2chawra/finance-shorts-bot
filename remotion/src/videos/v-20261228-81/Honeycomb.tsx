// Honeycomb: "while builder cells, osteoblasts, multiply and turn the cartilage into spongy bone, a honeycomb." Golden cells line up and multiply on the cartilage, which turns into an ivory lattice from the edges in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AT, B, BA, Bone, camKeys, Cast, Flash, k01, lerp, pulse, shake, SkyStage, Weight, Bridge } from "./props";
const Honeycomb: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const w_turn = m.at("turn", 20);
  const bu = m.at("builder", 2), ob = m.at("osteoblasts", 25), mul = m.at("multiply", 50), sp = m.at("spongy", 90), hc = m.at("honeycomb", 110);
  return (
    <SkyStage f={f} dof={0.12}>
      <Camera3D keys={camKeys(p, undefined, [{ sec: 0, size: "medium", on: "callus" }, { at: "spongy", size: "medium", on: "break" }])} seed="honey" drift={0.002} />
      <Focus at={AT.blast} range={0.6} />
      <Bone f={f * 3} hit={[bu, mul, sp, hc, w_turn]} gap={0.46} clot={0.05} callus={0.77} spongy={0.1 + 0.1 * k01(f, w_turn, 15) + 0.3 * k01(f, sp, 30) + 0.35 * k01(f, hc, 30)} muscle={false}
        cells={{ eat: 0.8, build: 0.15 + 0.35 * k01(f, bu, 20) + 0.5 * k01(f, mul, 30), n: 1 }} />
      <Bridge k={1} f={f} bone={0.1 * k01(f, w_turn, 15) + 0.4 * k01(f, sp, 30) + 0.4 * k01(f, hc, 30)} />
      <Label3D at={AT.blast} offset={[0.1, -0.08, 0.05]} text="OSTEOBLAST" start={ob} px={52} color="#ffffff" dot={0.003} />
    </SkyStage>
  );
};
export default Honeycomb;
