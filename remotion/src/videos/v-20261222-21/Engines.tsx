// Engines: "Instead, both engines, {fact2} horsepower each, feed one combining gearbox at the back."
// The tail end in x-ray. "Instead": the skin turns see-through; "engines": both pods glow amber; "horsepower": the power
// lands by them; "feed": their shafts light; "gearbox" (close): the combining gearbox lights; "back": the rear shaft lights.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CHK, FigLabel3D, Focus, Label3D, TECH } from "../../three/index";
import { A, at, glideKeys, IllTag, k01, Valley3D } from "./props";

type Params = { fig?: { hp?: string } };

const Engines: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const computer = m.at("instead", 4);
  const hp = m.at("horsepower", 40);
  const engines = m.at("engines", 22);
  const drive = m.at("feed", 60);
  const gearbox = m.at("gearbox", 72);
  const back = m.at("back", 84);
  const e0 = at(CHK.engines[0]!);
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />}
        heli={{ psi: f * 0.1, blur: 0.4, see: k01(f, computer, 12), engLit: k01(f, engines, 8), combLit: k01(f, gearbox, 8), rearLit: 0.6 * k01(f, back, 8) }} hit={[engines, gearbox]}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 40)} seed="v2221-engines" />
        <Focus at={at(CHK.comb)} range={6} />
        {fig.hp && <FigLabel3D fig={fig.hp} caption="horsepower each" at={[e0[0] + 0.4, e0[1] - 0.1, e0[2] + 1.1]} start={m.at("power", hp - 20)} count={16} end={gearbox} px={96} color={TECH.amber} />}
        <Label3D at={at(CHK.comb)} offset={[0.4, 0.9, 1.2]} text="ONE GEARBOX" start={gearbox} px={54} color={TECH.amber} />
      </Valley3D>
    </Freeze>
  );
};
export default Engines;
