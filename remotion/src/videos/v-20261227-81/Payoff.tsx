// Payoff: "You hardly ever need that cough, because the lid lands on time, and you stop breathing {fact1} to {fact2} times a day." Swallow after swallow, the flap folds on time, crumbs ride over it, and a counter on the throat wall rolls from the low to the high figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { CoughBlast, ThroatCut } from "../../three/Throat";
import { AIR, Breath, camKeys, CrumbOn, Flash, FOOD, k01, OUT, PIPE_IN, pulse, RiskGlow, T, TA, TealStage, WRONG } from "./props";

type Params = { fig?: { low?: string; high?: string } };
const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const hardly = m.at("hardly", 5), lid = m.at("lid", 50), br = m.at("breathing", 80), to = m.at("to", 105), day = m.at("day", 130);
  const period = 36;
  const onTime = Math.round(3.6 * 30);   // "on time" (moment at 3.6 s): the flap lands, a crumb rides over it
  const ride = k01(f, onTime, 30);
  const ph = ((f - hardly) % period + period) % period;
  const s = f < hardly ? 0 : Math.min(1, Math.sin((ph / period) * Math.PI) * 1.6);
  return (
    <TealStage f={f} overlay={<SourceLine p={p} y={1290} />}>
      <Camera3D keys={camKeys(p, TA)} seed="payoff" drift={0.003} />
      <Focus at={f < day ? T.epiglottisTip : T.crossing} range={1.2} />
      <ThroatCut f={f} hit={[lid, onTime, br, day]} swallow={s} lit={0.4 * pulse(f, lid, 12)} />
      {f >= hardly && <CrumbOn path={FOOD} u={0.3 + 0.6 * (ph / period)} f={f} seed={3 + Math.floor((f - hardly) / period)} />}
      {ride > 0 && ride < 1 && <CrumbOn path={FOOD} u={0.35 + 0.6 * ride} f={f} seed={7} />}
      <Breath f={f} flow={1 - s} />
      <Label3D at={[0.08, 0.13, 0.0]} offset={[-0.05, 0.035, 0.02]} text={fig.low ?? ""} sub="SWALLOWS A DAY" start={br} end={to} px={96} color="#ffffff" dot={0.008} />
      <Label3D at={[0.08, 0.13, 0.0]} offset={[-0.05, 0.035, 0.02]} text={`${fig.low ?? ""} - ${fig.high ?? ""}`} sub="SWALLOWS A DAY" start={to} px={96} color="#fff04d" dot={0.008} />
    </TealStage>
  );
};
export default Payoff;
