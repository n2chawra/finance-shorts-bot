// Lift: "Because the instant you swallow, your voice box jumps up toward your tongue," "swallow": the tongue presses back. "jumps": the voice box and hyoid slide up and forward. "tongue": close on the flap tipping against it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { AIR, Breath, camKeys, CrumbOn, Flash, FOOD, k01, OUT, PIPE_IN, pulse, RiskGlow, T, TA, TealStage, WRONG } from "./props";

const Lift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sw = m.at("swallow", 10), jumps = m.at("jumps", 40), tongue = m.at("tongue", 70);
  const s = 0.28 + 0.12 * k01(f, sw, 20) + 0.25 * k01(f, jumps, 24) + 0.05 * k01(f, tongue, 20);
  return (
    <TealStage f={f}>
      <Camera3D keys={camKeys(p, TA)} seed="lift" drift={0.003} />
      <Focus at={f < tongue ? T.hyoid : T.epiglottisTip} range={1.1} />
      <ThroatCut f={f} hit={[sw, jumps]} swallow={s} />
      <CrumbOn path={FOOD} u={0.42 + 0.04 * k01(f, sw, 40)} f={f} />
      <Breath f={f} flow={1 - k01(f, jumps, 30)} />
      <Label3D at={T.hyoid} offset={[0.14, -0.12, 0.1]} text="VOICE BOX" start={jumps} px={58} color="#ffffff" dot={0.008} />
    </TealStage>
  );
};
export default Lift;
