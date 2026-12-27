// Laugh: "But what if you laugh with your mouth full? The timing breaks." "laugh": air bursts in and out of the open windpipe, sound rings out of the voice box. "mouth": a new crumb lands on the tongue. "breaks": the flap shakes upright.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { V3 } from "../../three/index";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { AIR, Breath, camKeys, CrumbOn, Flash, FOOD, k01, OUT, PIPE_IN, pulse, RiskGlow, T, TA, TealStage, WRONG, shake } from "./props";

const Laugh: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const laugh = m.at("laugh", 10), mouth = m.at("mouth", 30), breaks = m.at("breaks", 60);
  const puffs = [laugh, laugh + 9, laugh + 18, breaks, breaks + 9];
  return (
    <TealStage f={f}>
      <Camera3D keys={camKeys(p, TA)} seed="laugh" drift={0.003} />
      <Focus at={T.crossing} range={1.2} />
      <group position={puffs.reduce<V3>((a, t) => { const d = shake(f, t, 0.006, 9); return [a[0] + d[0], a[1] + d[1], 0]; }, [0, 0, 0])}>
      <ThroatCut f={f} hit={puffs} swallow={0.05 * Math.max(0, Math.sin(f * 0.6)) * k01(f, laugh, 6)} />
      <Breath f={f} flow={1} speed={0.03 * k01(f, laugh, 8) + 0.012} />
      {puffs.map((a, i) => <SoundRings key={i} at={[T.vocalFolds[0] + 0.03, T.vocalFolds[1] + 0.05, 0.02]} start={a} f={f} size={0.07} />)}
      {f >= mouth - 4 && <CrumbOn path={FOOD} u={0.12 + 0.18 * k01(f, mouth, 30)} f={f} seed={2} />}
      <RiskGlow at={T.laryngealInlet} k={0.8 * k01(f, breaks, 8)} r={0.03} />
      </group>
    </TealStage>
  );
};
export default Laugh;
