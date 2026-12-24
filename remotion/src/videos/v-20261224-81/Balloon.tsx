// Balloon: "Yet a lab can switch it on: one study blew up a tiny balloon at the top of the food pipe,"
// The neck side on, the loop dimmed; "lab": a LAB STUDY tag writes on; "switch": the vagus flickers; "study": the top of
// the food pipe opens in a cut-away; "blew"/"tiny": a tiny balloon slides down into it; "balloon" (close): it swells;
// "top" (medium): it stretches the pipe and the nerve beside it sparks gold.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { BODY, BODYA, BlueStage, BodyInside, camKeys, IllTag, k01, pulse, WhereBadge } from "./props";

const Balloon: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const lab = m.at("lab", 8), sw = m.at("switch", 20), study = m.at("study", 40), blew = m.at("blew", 50), tiny = m.at("tiny", 62);
  const balloon = m.at("balloon", 70), top = m.at("top", 86);
  const inflate = 0.25 * k01(f, tiny, 10) + 0.75 * k01(f, balloon, Math.max(8, top - balloon + 8));
  return (
    <BlueStage f={f} overlay={<><IllTag /><WhereBadge text="LAB STUDY" o={k01(f, lab, 8) * (1 - k01(f, balloon, 8))} /></>}>
      <Camera3D keys={camKeys(p, { ...BODYA, balloonA: { look: [0, 1.44, 0], dir: [0.8, 0.1, 1], d: 0.34 } }, [{ sec: 0, size: "medium", on: "neck" }, { at: "balloon", size: "medium", on: "balloonA" }])} seed="balloon" drift={0.003} />
      <Focus at={BODY.esoTop} range={0.25} />
      <BodyInside f={f} hit={top} s={{ body: 0.55, cut: k01(f, study, 12), balloon: f >= blew ? Math.max(0.02, inflate) : 0, vagus: 1, vagusLit: 0.2 + 0.4 * pulse(f, sw + 3, 10) + 0.45 * k01(f, top + 6, 8),
        vagusSpark: f > top + 6 ? Math.max(0, 0.04 - (f - top - 6) * 0.004) : -1, spot: 0.2, brain: true }} />
      <Label3D at={[0, BODY.esoTop[1] - 0.012, 0.0]} offset={[0.07, -0.05, 0.05]} text="TINY BALLOON" sub="top of the food pipe" start={balloon} px={56} color="#ffe08a" />
    </BlueStage>
  );
};
export default Balloon;
