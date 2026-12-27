// Open: "and that windpipe sits wide open in front of your food pipe." Same place, closer: the camera rises over the
// windpipe's dark hole as the crumb keeps rolling toward it; WINDPIPE writes on; air streams through; FOOD PIPE behind.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { AIR, Breath, camKeys, CrumbOn, Flash, FOOD, k01, OUT, PIPE_IN, pulse, RiskGlow, T, TA, TealStage, WRONG, Climb } from "./props";

const Open: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const that = m.at("that", 2), wp = m.at("windpipe", 12), open = m.at("open", 35), pipe = m.at("pipe", 70);
  const u = 0.3 + 0.06 * k01(f, that, 60);
  return (
    <TealStage f={f}>
      <Camera3D keys={camKeys(p, TA)} seed="open" drift={0.003} />
      <Focus at={f < pipe ? T.laryngealInlet : T.foodPipeTop} range={1.1} />
      <ThroatCut f={f} hit={[open, pipe]} swallow={0} />
      <CrumbOn path={FOOD} u={u} f={f} />
      <Breath f={f} flow={1} speed={0.014 + 0.012 * pulse(f, open, 24)} />
      <RiskGlow at={T.laryngealInlet} k={0.8 * k01(f, open, 8) * (1 - 0.6 * k01(f, pipe, 10))} r={0.032} />
      <Climb path={[T.foodPipeTop, T.foodPipeBottom]} f={f} k={k01(f, pipe, 12)} n={6} color="#ffe3c4" />
      <Label3D at={T.laryngealInlet} offset={[0.16, 0.06, 0.12]} text="WINDPIPE" start={wp} px={60} color="#ffffff" dot={0.008} />
      <Label3D at={T.foodPipeTop} offset={[-0.18, -0.06, 0.12]} text="FOOD PIPE" start={pipe} px={60} color="#ffe3c4" dot={0.008} align="right" />
    </TealStage>
  );
};
export default Open;
