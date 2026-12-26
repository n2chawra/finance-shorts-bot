// Payoff: "But most days it holds, because the surface of your stomach lining is brand new every {fact3} to {fact4} days."
// Close on the lining; "holds": the camera pulls back out to the whole cut-open stomach. "whole": a glowing wave of new
// lining sweeps from the top to the exit. "new": the wall shines fresh, the camera orbits. "days": the counter beside it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, GlassStomach } from "../../three/index";
import { BlueStage, camKeys, Flash, IllTag, k01, pulse, STA } from "./props";

type Params = { fig?: { lo?: string; hi?: string } };
const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const brand = m.at("brand", 70), most = m.at("most", 0), lining = m.at("lining", 60), every = m.at("every", 100), whole = m.at("surface", 40), nw = m.at("new", 80), days = m.at("days", 120);
  return (
    <BlueStage f={f} overlay={<><IllTag /><Flash f={f} at={nw} w={8} color="#ffd6e0" o={0.25} /></>}>
      <Camera3D keys={camKeys(p, STA)} seed="payoff" drift={0.004} />
      <Focus at={[0.1, 0, 0]} range={2.5} />
      <GlassStomach f={f} hit={[most, whole, lining, every, days]} open={1} churn={0.7} acid={0.2} renew={k01(f, whole, Math.max(20, days - whole))} lit={0.2 + 0.5 * k01(f, nw, 14) + 0.3 * pulse(f, days + 4, 12)} />
      <FigLabel3D fig={`${fig.lo ?? ""}–${fig.hi ?? ""}`} caption="DAYS" at={[0.55, 0.55, 0.1]} start={brand} count={0} px={130} color="#ffb4c2" />
    </BlueStage>
  );
};
export default Payoff;
