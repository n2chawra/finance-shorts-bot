// Dive: "Your diaphragm, the dome of muscle under your lungs, is kicking on its own."
// Outside the whole glass figure on deep blue; "diaphragm": the camera dives through the chest's glass skin, a badge
// says CHEST. "dome": the dome lights warm red. "muscle": its fibres brighten. "lungs": the lungs swell with a breath.
// "kicking" (close): the dome jerks down on its own and the lungs jolt.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { BODY, BODYA, BlueStage, BodyInside, camKeys, IllTag, k01, kickAt, pulse, WhereBadge } from "./props";

const Dive: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dia = m.at("diaphragm", 4), dome = m.at("dome", 22), muscle = m.at("muscle", 34), lungs = m.at("lungs", 52), kicking = m.at("kicking", 70);
  const kick = Math.max(kickAt(f, kicking), 0.7 * kickAt(f, kicking + 30));
  return (
    <BlueStage f={f} overlay={<><IllTag /><WhereBadge text="CHEST" o={k01(f, dia + 8, 10)} /></>}>
      <Camera3D keys={camKeys(p, BODYA)} seed="dive" drift={0.003} />
      <Focus at={f < dia + 20 ? BODY.torso : BODY.diaphragm} range={0.35} />
      <BodyInside f={f} hit={kicking} s={{ body: 1 - 0.55 * k01(f, dia, 20), kick, jolt: kick, diaLit: 0.0, lungFill: 0.5 * k01(f, lungs, 20) * (1 - k01(f, kicking, 8)) + 0.4 * kick, lungLit: 0.3 * pulse(f, lungs + 8, 14), diaHit: dome, breath: 0.4 * k01(f, lungs, 20), brain: false }} />
      <Label3D at={[0.06, BODY.diaphragm[1] + 0.05, 0.05]} offset={[0.06, -0.08, 0.05]} text="DIAPHRAGM" sub="a dome of muscle" start={dome} end={kicking + 40} px={62} color="#ff8a7a" />
      {f >= muscle && f < muscle + 24 && <Label3D at={[-0.07, BODY.diaphragm[1] + 0.04, 0.06]} offset={[-0.1, 0.06, 0.05]} text="MUSCLE" start={muscle} end={muscle + 24} px={52} color="#ffd0c4" align="right" />}
    </BlueStage>
  );
};
export default Dive;
