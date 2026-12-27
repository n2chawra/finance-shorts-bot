// Seal: "For that instant you cannot breathe, and your soft palate seals off your nose," "breathe": the air in the throat stops. "soft": SOFT PALATE writes on. "seals": the palate and uvula press up against the back wall.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { AIR, Breath, camKeys, CrumbOn, Flash, FOOD, k01, OUT, PIPE_IN, pulse, RiskGlow, T, TA, TealStage, WRONG } from "./props";

const Seal: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const br = m.at("breathe", 15), soft = m.at("soft", 45), seals = m.at("seals", 60), nose = m.at("nose", 85);
  return (
    <TealStage f={f}>
      <Camera3D keys={camKeys(p, TA)} seed="seal" drift={0.003} />
      <Focus at={f < seals ? T.crossing : T.nasopharynx} range={1.2} />
      <ThroatCut f={f} hit={[br, seals]} swallow={0.8 + 0.2 * k01(f, seals, 16)} />
      <CrumbOn path={FOOD} u={0.49} f={f} />
      <Breath f={f} flow={0.6 * (1 - k01(f, br, 14))} speed={0.004} />
      <Label3D at={T.nasopharynx} offset={[0.07, -0.07, 0.05]} text="SOFT PALATE" start={soft} px={58} color="#ffffff" dot={0.008} />
      <Label3D at={T.nasal} offset={[0.05, 0.1, 0.1]} text="NOSE" start={nose} px={58} color="#d9fff8" dot={0.008} />
    </TealStage>
  );
};
export default Seal;
