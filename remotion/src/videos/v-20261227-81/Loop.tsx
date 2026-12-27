// Loop: "Every swallow happens behind the bump in your neck, where" The flap lifts and air flows again; "bump": VOICE BOX on the thyroid bump; "where": the camera settles on the crossing as a crumb lands on the tongue, as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { AIR, Breath, camKeys, CrumbOn, Flash, FOOD, k01, OUT, PIPE_IN, pulse, RiskGlow, T, TA, TealStage, WRONG } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const happens = m.at("happens", 10), bump = m.at("bump", 35), where = m.at("where", 60);
  return (
    <TealStage f={f}>
      <Camera3D keys={camKeys(p, TA)} seed="loop" drift={0.003} />
      <Focus at={f < where ? T.hyoid : T.crossing} range={1.2} />
      <ThroatCut f={f} hit={[happens, bump]} swallow={0.8 * (1 - k01(f, happens, 24))} />
      <Breath f={f} flow={k01(f, happens, 20)} />
      <Label3D at={T.hyoid} offset={[0.14, -0.12, 0.1]} text="VOICE BOX" start={bump} end={where + 10} px={58} color="#ffffff" dot={0.008} />
      {f >= where - 8 && <CrumbOn path={FOOD} u={0.02 + 0.06 * k01(f, where - 8, 20)} f={f} />}
    </TealStage>
  );
};
export default Loop;
