// Payoff: "It's guarding a rubbery bridge, begun within about {fact3} hours of the snap," Inside the see-through cast the bluish bridge buds out of both ends, wobbles and meets across the clot; a clock tag shows the hours.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AT, B, BA, Bone, camKeys, Cast, Flash, k01, lerp, pulse, shake, SkyStage, Weight, Bridge } from "./props";
type Params = { fig?: { hours?: string } };
const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const g = m.at("guarding", 2), rub = m.at("rubbery", 20), br = m.at("bridge", 40), hrs = m.at("hours", 70), bg = m.at("begun", 55), wi = m.at("within", 62);
  return (
    <SkyStage f={f}>
      <Camera3D keys={camKeys(p, undefined, [{ sec: 0, size: "medium", on: "break" }, { at: "rubbery", size: "close", on: "break" }])} seed="payoff" drift={0.003} />
      <Focus at={B.break} range={1.2} />
      <Bone f={f * 3} hit={[rub, br, bg, wi]} gap={0.5} bleed={0.5} clot={0.5 - 0.3 * k01(f, br, 30)} callus={0.15 + 0.25 * k01(f, rub, 30) + 0.3 * k01(f, br, 30)} wob={0.8} lit={0.3 * k01(f, rub, 20)} />
      <Bridge k={0.3 + 0.3 * k01(f, rub, 30) + 0.35 * k01(f, br, 30)} f={f} wob={0.8} />
      <Label3D at={[0.02, 0.0, 0.05]} offset={[0.02, -0.02, 0.1]} text={fig.hours ?? ""} sub="HOURS" start={hrs} px={110} color="#fff04d" dot={0.006} />
    </SkyStage>
  );
};
export default Payoff;
