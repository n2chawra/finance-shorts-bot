// Slip: "and the crumb drops past it, into your voice box." The flap is still up; the crumb tips off the tongue base, falls
// past the flap's edge on "drops", and lands on the vocal cords on "voice", bouncing twice; the cords flinch and glow, the throat jolts.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { WordCam } from "../../three/index";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { addV, Breath, camKeys, Climb, CrumbOn, Flash, FOOD, k01, OUT, PipeSwell, pulse, RiskGlow, shake, T, TA, TealStage, WRONG } from "./props";

const Slip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const drops = m.at("drops", 10), past = m.at("past", 25), voice = m.at("voice", 45);
  const fall = k01(f, drops, Math.max(8, voice - drops), (x) => x * x);           // falls faster and faster
  const g = Math.max(0, f - voice);
  const bounce = f < voice ? 0 : 0.03 * Math.abs(Math.sin(g * 0.32)) * Math.exp(-g * 0.09);
  const land = k01(f, voice, 6);
  return (
    <TealStage f={f} overlay={<Flash f={f} at={voice} w={6} o={0.25} color="#fff6b0" />}>
      <Camera3D keys={camKeys(p, TA, ((p.beat.params as { camera?: WordCam[] }).camera ?? []).map((c) => (c.size === "extreme" ? { ...c, size: "close" as const } : c)))} seed="slip" drift={0.003} />
      <Focus at={f < past ? T.laryngealInlet : T.vocalFolds} range={0.8} />
      <group position={shake(f, voice, 0.007)}>
        <ThroatCut f={f} hit={[past, voice]} swallow={0.6} late={1} cough={0.25 * pulse(f, voice + 3, 8)} lit={0.3 * k01(f, drops, 10) * (1 - land)} />
        <group position={[0, bounce, 0]}>
          <CrumbOn path={WRONG} u={0.5 + 0.5 * fall} f={f} seed={2} />
        </group>
        <RiskGlow at={T.vocalFolds} k={land * (0.75 + 0.25 * Math.sin(f * 0.5))} r={0.035} />
        <SoundRings at={[T.vocalFolds[0], T.vocalFolds[1], 0.02]} start={voice} f={f} size={0.06} color="#fff04d" />
      </group>
    </TealStage>
  );
};
export default Slip;
