// Promise: "That crumb is heading for the hole, and the save is already rising up your neck." The crumb rolls, tumbling,
// over the tongue base toward the open hole and teeters on its edge under a "?"; on "save" and "rising" the voice box
// visibly climbs, gold dots running up the neck with it, and the flap starts to tip.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { addV, Breath, camKeys, Climb, CrumbOn, Flash, FOOD, k01, OUT, PipeSwell, pulse, RiskGlow, shake, T, TA, TealStage, WRONG } from "./props";

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const crumb = m.at("crumb", 4), hole = m.at("hole", 30), save = m.at("save", 50), rising = m.at("rising", 60), neck = m.at("neck", 90);
  const u = 0.33 + 0.09 * k01(f, crumb, Math.max(10, hole - crumb)) + 0.015 * Math.sin(Math.max(0, f - hole) * 0.35) * k01(f, hole, 8);
  const lift = 0.42 * k01(f, rising, Math.max(12, neck - rising + 10));
  return (
    <TealStage f={f}>
      <Camera3D keys={camKeys(p, TA)} seed="promise" drift={0.003} />
      <Focus at={T.laryngealInlet} range={1.0} />
      <ThroatCut f={f} hit={[hole, save, rising]} swallow={lift} />
      <CrumbOn path={FOOD} u={u} f={f} />
      <Breath f={f} flow={1 - 0.5 * k01(f, neck, 20)} />
      <Climb path={[T.vocalFolds, T.laryngealInlet, T.hyoid]} f={f} k={k01(f, save, 20)} n={6} />
      <RiskGlow at={T.laryngealInlet} k={0.7 * k01(f, hole, 10) * (1 - k01(f, neck, 20))} r={0.03} />
      <Label3D at={T.laryngealInlet} offset={[0.08, 0.1, 0.05]} text="?" start={hole} px={110} color="#ffffff" dot={0.006} />
      <Label3D at={T.hyoid} offset={[0.1, -0.08, 0.05]} text="VOICE BOX" start={rising} px={58} color="#ffffff" dot={0.008} />
    </TealStage>
  );
};
export default Promise;
