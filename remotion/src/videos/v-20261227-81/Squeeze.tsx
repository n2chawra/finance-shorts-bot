// Squeeze: "You suck in air, your vocal cords clamp shut, and pressure builds under them," "suck": air streams down the windpipe. "clamp": the folds swing shut. "builds": the air packs tight under them, a PRESSURE label rising.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { AIR, Breath, camKeys, CrumbOn, Flash, FOOD, k01, OUT, PIPE_IN, pulse, RiskGlow, T, TA, TealStage, WRONG, PipeSwell } from "./props";

import { BodyAir } from "../../three/index";
const Squeeze: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const suck = m.at("suck", 8), clamp = m.at("clamp", 35), pressure = m.at("pressure", 60), builds = m.at("builds", 75);
  const pile = 0.85 * k01(f, clamp, 20);
  return (
    <TealStage f={f}>
      <Camera3D keys={camKeys(p, TA)} seed="squeeze" drift={0.003} />
      <Focus at={f < clamp ? T.tracheaTop : T.vocalFolds} range={1.0} />
      <group position={[0.0015 * k01(f, builds, 20) * Math.sin(f * 1.1), 0, 0]}>
      <ThroatCut f={f} hit={[clamp, builds]} swallow={0.2} cough={0.08 + 0.2 * k01(f, clamp, 14)} />
      <CrumbOn path={WRONG} u={1} f={f} seed={2} />
      <BodyAir path={[...PIPE_IN].reverse()} flow={k01(f, suck, 16)} f={f} n={70} pile={pile} r={0.005 + 0.002 * k01(f, builds, 30)} spread={0.03} seed="sq" speed={0.02} />
      <PipeSwell k={0.35 * k01(f, clamp, 16) + 0.65 * k01(f, pressure, Math.max(16, builds - pressure + 20))} f={f} />
      </group>
      <Label3D at={T.tracheaTop} offset={[0.15, -0.08, 0.1]} text="PRESSURE" start={pressure} px={62} color="#ffffff" dot={0.008} />
    </TealStage>
  );
};
export default Squeeze;
