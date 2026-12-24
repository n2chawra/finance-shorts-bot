// Brain: "Its signal races up your neck to a control spot at the base of your brain."
// The gold spark streaks up the vagus through the neck past the voice box; "spot" (close): it reaches a small spot in
// the brainstem, which lights gold; "base": rings spread from it; "brain" (medium): the spot glows under the glass brain.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { BODY, BODYA, BlueStage, BodyInside, camKeys, IllTag, k01 } from "./props";

const Brain: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const signal = m.at("signal", 2), neck = m.at("neck", 30), spot = m.at("spot", 50), base = m.at("base", 62), brain = m.at("brain", 80);
  // the spark from the stomach end (u = 1) up to the brainstem (u = 0), arriving on "spot"
  const u = 1 - k01(f, signal, Math.max(8, spot - signal), (x) => x);
  return (
    <BlueStage f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, BODYA, [{ sec: 0, size: "medium", on: "neck" }, { at: "spot", size: "medium", on: "head" }])} seed="brain" drift={0.003} />
      <Focus at={f < spot ? BODY.neck : BODY.brainstem} range={0.25} />
      <BodyInside f={f} hit={spot} s={{ body: 0.6, vagus: 1, vagusLit: 0.9, vagusSpark: f < spot ? u : -1, spot: k01(f, spot, 6), rings: k01(f, base, 8), airwayLit: 0.4 * k01(f, neck - 6, 8) * (1 - k01(f, neck + 14, 8)) }} />
      <Label3D at={BODY.larynx} offset={[-0.08, 0.02, 0.05]} text="VOICE BOX" start={neck} end={spot} px={52} color="#ffe2d6" align="right" />
      <Label3D at={BODY.brainstem} offset={[0.07, -0.04, 0.05]} text="HICCUP CENTRE" sub="in the brainstem" start={spot + 4} px={58} color="#ffd36b" />
    </BlueStage>
  );
};
export default Brain;
