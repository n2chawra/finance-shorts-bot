// Blast: "until they burst open and a blast of air throws the crumb back up." "burst": the cords snap apart and the
// throat jolts; "blast": two waves of air streaks tear up the windpipe; "throws": the crumb is flung on an arc up past the
// flap into the mouth; "up": calm breath returns.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { V3 } from "../../three/index";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { addV, Breath, camKeys, Climb, CrumbOn, Flash, FOOD, k01, OUT, PipeSwell, pulse, RiskGlow, shake, T, TA, TealStage, WRONG } from "./props";

const Blast: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const burst = m.at("burst", 8), blast = m.at("blast", 25), throws = m.at("throws", 45), up = m.at("up", 70);
  const k = k01(f, burst, Math.max(14, blast - burst + 12), (x) => 1 - (1 - x) * (1 - x));
  const k2 = k01(f, blast - 2, 34, (x) => 1 - (1 - x) * (1 - x));
  const fly = k01(f, throws - 10, 24, (x) => 1 - Math.pow(1 - x, 3));
  const arc: V3 = [0, 0.03 * Math.sin(Math.PI * fly), 0.02 * Math.sin(Math.PI * fly)];
  const grow = 1 + 0.35 * Math.sin(Math.PI * fly);
  return (
    <TealStage f={f} overlay={<><Flash f={f} at={burst} w={6} o={0.35} /><Flash f={f} at={blast} w={6} o={0.3} /></>}>
      <Camera3D keys={camKeys(p, TA)} seed="blast" drift={0.003} />
      <Focus at={f < throws ? T.vocalFolds : T.crossing} range={1.2} />
      <group position={addV(shake(f, burst, 0.01, 14), shake(f, blast, 0.012, 18))}>
        <ThroatCut f={f} hit={[burst, blast, throws]} swallow={0.1} cough={0.3 + 0.7 * k01(f, burst, 6)} />
        <CoughBlast k={k} f={f} n={80} />
        <CoughBlast k={k2} f={f} n={140} />
        <CoughBlast k={k01(f, blast + 4, 34)} f={f} n={90} color="#ffffff" />
        <RiskGlow at={T.vocalFolds} k={0.9 * pulse(f, burst + 2, 10)} r={0.045} />
        <group position={arc}><CrumbOn path={OUT} u={fly * 0.95} f={f} seed={2} size={0.042 * grow} /></group>
        <Breath f={f} flow={k01(f, up, 20)} />
      </group>
    </TealStage>
  );
};
export default Blast;
