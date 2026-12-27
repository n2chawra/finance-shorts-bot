// Share: "That one person at every family dinner who laughs mid-bite and starts coughing? Their lid came down late."
// All inside the throat (no figure): "person": a bite of crumb lands on the tongue; "dinner": closer on the crossing as it
// rolls back; "laughs": the throat jolts with laugh puffs, air bursting through the open windpipe, sound rings out of the
// voice box; "coughing": a cough blast streaks up the windpipe; "lid": the flap lights; "came": it starts to tip; "late":
// close on it folding down after the blast has passed.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { addV, Breath, camKeys, CrumbOn, FOOD, k01, pulse, shake, T, TA, TealStage } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const person = m.at("person", 6), dinner = m.at("dinner", 20), laughs = m.at("laughs", 35), coughing = m.at("coughing", 60), lid = m.at("lid", 90), came = m.at("came", 98), late = m.at("late", 108);
  const puffs = [laughs, laughs + 8, laughs + 16];
  const jolt = addV(...puffs.map((a) => shake(f, a, 0.006, 10)), shake(f, coughing, 0.012, 16));
  const fold = 0.35 * k01(f, came, 12) + 0.65 * k01(f, late, 12);
  return (
    <TealStage f={f}>
      <Camera3D keys={camKeys(p, TA)} seed="share" drift={0.003} />
      <Focus at={f < lid ? T.crossing : T.epiglottisTip} range={1.1} />
      <group position={jolt}>
        <ThroatCut f={f} hit={[...puffs, coughing, late]} swallow={fold} late={1 - fold} lit={0.6 * k01(f, lid, 10) * (1 - 0.5 * pulse(f, late + 20, 30))} cough={f < coughing ? 0 : 0.4 + 0.6 * k01(f, coughing, 26)} />
        {f >= person - 4 && f < coughing + 10 && <CrumbOn path={FOOD} u={0.08 + 0.2 * k01(f, person, 20) + 0.1 * k01(f, dinner, 30)} f={f} seed={5} />}
        {f >= coughing && <CoughBlast k={k01(f, coughing, 34)} f={f} />}
        <Breath f={f} flow={1} speed={0.012 + 0.03 * Math.max(...puffs.map((a) => pulse(f, a + 3, 6)))} />
        {puffs.map((a, i) => <SoundRings key={i} at={[T.vocalFolds[0] + 0.03, T.vocalFolds[1] + 0.05, 0.02]} start={a} f={f} size={0.07} />)}
      </group>
    </TealStage>
  );
};
export default Share;
