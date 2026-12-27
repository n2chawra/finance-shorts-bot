// Lid: "and a small flap, the epiglottis, folds down over the hole like a lid." "flap": it lights gold under a dashed outline. "folds": it swings down over the windpipe. "lid": the hole is sealed, the air stops at it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { AIR, Breath, camKeys, CrumbOn, Flash, FOOD, k01, OUT, PIPE_IN, pulse, RiskGlow, T, TA, TealStage, WRONG } from "./props";

import { DashedOutline } from "../../three/Studied7";
const Lid: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const flap = m.at("flap", 6), epi = m.at("epiglottis", 20), folds = m.at("folds", 45), lid = m.at("lid", 80);
  return (
    <TealStage f={f}>
      <Camera3D keys={camKeys(p, TA)} seed="lid" drift={0.003} />
      <Focus at={T.epiglottisTip} range={0.9} />
      <ThroatCut f={f} hit={[folds, lid]} swallow={0.7 + 0.3 * k01(f, folds, 18)} lit={0.6 * k01(f, flap, 10) * (1 - 0.6 * k01(f, lid, 20))} />
      <CrumbOn path={FOOD} u={0.46 + 0.03 * k01(f, lid, 30)} f={f} />
      <Breath f={f} flow={0.3 * (1 - k01(f, folds, 20))} />
      <DashedOutline center={[T.epiglottisTip[0], T.epiglottisTip[1] - 0.03, 0.02]} rx={0.05} ry={0.08} at={epi} end={lid} label="EPIGLOTTIS" labelOffset={[0.12, 0.08, 0]} color="#fff04d" px={56} f={f} />
    </TealStage>
  );
};
export default Lid;
