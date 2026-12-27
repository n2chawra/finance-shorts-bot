// Late: "Laughing needs your airway open, so the lid is still up when you swallow," "airway": air keeps pouring through. "lid": the flap still stands up, glowing. "swallow": the crumb is pushed back while the flap only starts to tip.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { AIR, Breath, camKeys, CrumbOn, Flash, FOOD, k01, OUT, PIPE_IN, pulse, RiskGlow, T, TA, TealStage, WRONG } from "./props";

const Late: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const airway = m.at("airway", 15), open = m.at("open", 25), up = m.at("up", 70), lid = m.at("lid", 40), still = m.at("still", 55), sw = m.at("swallow", 85);
  return (
    <TealStage f={f}>
      <Camera3D keys={camKeys(p, TA)} seed="late" drift={0.003} />
      <Focus at={T.epiglottisTip} range={1.0} />
      <ThroatCut f={f} hit={[lid, up, sw]} swallow={0.6 * k01(f, sw, 20)} late={1} lit={0.5 * k01(f, lid, 10) + 0.4 * k01(f, up, 10)} />
      <Breath f={f} flow={1} speed={0.02 * (1 + pulse(f, airway, 20) + pulse(f, open, 16))} />
      <CrumbOn path={WRONG} u={0.3 + 0.08 * k01(f, still, 30) + 0.14 * k01(f, sw, 24)} f={f} seed={2} />
      <Label3D at={T.epiglottisTip} offset={[0.09, 0.02, 0.04]} text="STILL UP" start={still} px={58} color="#fff04d" dot={0.008} />
    </TealStage>
  );
};
export default Late;
