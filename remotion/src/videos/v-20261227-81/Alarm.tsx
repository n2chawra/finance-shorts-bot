// Alarm: "So how does your body get it back out? It makes you cough." The crumb sits stuck on the cords, which twitch shut
// against it again and again (a reflex); on "back" the camera pulls out to the whole windpipe; on "cough" the throat jolts,
// air rushes in down the windpipe and COUGH lands.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { V3 } from "../../three/index";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { addV, Breath, camKeys, Climb, CrumbOn, Flash, FOOD, k01, OUT, PipeSwell, pulse, RiskGlow, shake, T, TA, TealStage, WRONG } from "./props";

const Alarm: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const body = m.at("body", 8), back = m.at("back", 35), cough = m.at("cough", 60);
  const twitch = f < body ? 0 : 0.22 * Math.max(0, Math.sin((f - body) * 0.45));   // the cords clench at the crumb
  const jig: V3 = [0.002 * Math.sin(f * 1.3), 0.003 * Math.max(0, Math.sin((f - body) * 0.45)), 0];
  return (
    <TealStage f={f} overlay={<Flash f={f} at={cough} w={5} o={0.25} />}>
      <Camera3D keys={camKeys(p, TA)} seed="alarm" drift={0.003} />
      <Focus at={T.vocalFolds} range={1.0} />
      <group position={addV(shake(f, cough, 0.009, 18), shake(f, cough + 14, 0.006, 14))}>
        <ThroatCut f={f} hit={[body, cough]} swallow={0.3} cough={f < cough ? twitch : 0.28 * k01(f, cough, 12)} />
        <group position={jig}><CrumbOn path={WRONG} u={1} f={f} seed={2} /></group>
        <RiskGlow at={T.vocalFolds} k={0.5 + 0.4 * Math.max(0, Math.sin((f - body) * 0.45))} r={0.04} />
        {[body, back].map((a, i) => <SoundRings key={i} at={[T.vocalFolds[0], T.vocalFolds[1], 0.02]} start={a} f={f} size={0.06} color="#ffc24a" />)}
        <Breath f={f} flow={k01(f, cough, 10)} speed={0.03} />
      </group>
      <Label3D at={T.tracheaTop} offset={[0.1, -0.04, 0.05]} text="COUGH" start={cough} px={80} color="#ffffff" dot={0.008} />
    </TealStage>
  );
};
export default Alarm;
