// Hook: "Food crosses right over your windpipe with every bite," Frame 0 flashes forward to the cough blast (the crumb thrown up out of the voice box), then the hook: a crumb crosses the tongue over the wide open windpipe, air streaming through it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { AIR, Breath, camKeys, CrumbOn, Flash, FOOD, k01, OUT, PIPE_IN, pulse, RiskGlow, T, TA, TealStage, WRONG, shake } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const food = m.at("food", 2), crosses = m.at("crosses", 10), wp = m.at("windpipe", 25), bite = m.at("bite", 45);
  const flash = Math.min(24, Math.max(12, crosses + 6));
  const fwd = f < flash;
  const u = 0.08 + 0.2 * k01(f, food, 30) + 0.08 * k01(f, crosses, 60) + 0.04 * k01(f, bite, 40);
  return (
    <TealStage f={f} overlay={<Flash f={f} at={flash} w={6} o={0.35} />}>
      <Camera3D keys={camKeys(p, TA)} seed="hook" drift={0.003} />
      <Focus at={fwd ? T.laryngealInlet : T.crossing} range={1.2} />
      <ThroatCut f={f} hit={[crosses, bite]} swallow={0} cough={fwd ? 0.6 + 0.4 * f / flash : 0} />
      {fwd ? <><CoughBlast k={0.35 + 0.5 * f / flash} f={f} /><CrumbOn path={OUT} u={0.15 + 0.6 * f / flash} f={f} /></> : <>
        <group position={shake(f, bite, 0.006, 12)}><CrumbOn path={FOOD} u={u} f={f} size={0.05} /></group>
        <RiskGlow at={[T.laryngealInlet[0], T.laryngealInlet[1], 0.03]} k={(0.7 + 0.3 * Math.sin(f * 0.4)) * k01(f, crosses, 12)} r={0.04} />
        <Breath f={f} flow={1} speed={0.014 + 0.01 * pulse(f, bite, 20)} />
      </>}
      <Label3D at={T.laryngealInlet} offset={[0.16, 0.06, 0.12]} text="WINDPIPE" start={wp} px={60} color="#ffffff" dot={0.008} />
    </TealStage>
  );
};
export default Hook;
