// Slide: "so the crumb slides over the shut lid and into the food pipe behind it." The crumb rides over the folded flap and drops into the opened food pipe, which squeezes it down.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { AIR, Breath, camKeys, CrumbOn, Flash, FOOD, k01, OUT, PIPE_IN, pulse, RiskGlow, T, TA, TealStage, WRONG } from "./props";

const Slide: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const slides = m.at("slides", 10), lid = m.at("lid", 35), food = m.at("food", 55), behind = m.at("behind", 80);
  const u = 0.49 + 0.13 * k01(f, slides, 30) + 0.12 * k01(f, lid, 20) + 0.22 * k01(f, food, 40);
  return (
    <TealStage f={f}>
      <Camera3D keys={camKeys(p, TA)} seed="slide" drift={0.003} />
      <Focus at={f < food ? T.epiglottisTip : T.foodPipeTop} range={1.2} />
      <ThroatCut f={f} hit={[lid, food]} swallow={1 - 0.15 * k01(f, behind, 30)} />
      <CrumbOn path={FOOD} u={u} f={f} />
      <Label3D at={T.foodPipeTop} offset={[-0.16, -0.08, 0.12]} text="FOOD PIPE" start={food} px={58} color="#ffe3c4" dot={0.008} align="right" />
    </TealStage>
  );
};
export default Slide;
