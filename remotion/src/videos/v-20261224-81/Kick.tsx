// Kick: "and your diaphragm jerks down, hard."  (frame 0 of the hook flashes forward to this)
// The chest from the side, the phrenic nerves lit; "diaphragm": the spark reaches the dome, which flashes gold; "jerks"
// (close): it snaps down flat and the lungs above it are pulled open; "hard" (medium): a shake runs through the chest.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { BODY, BODYA, BlueStage, BodyInside, camKeys, IllTag, k01, kickAt, pulse } from "./props";

const Kick: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dia = m.at("diaphragm", 6), jerks = m.at("jerks", 20), hard = m.at("hard", 34);
  const kick = f < jerks ? 0 : Math.max(0.75, kickAt(f, jerks));
  const shake = pulse(f, hard + 2, 8);
  return (
    <BlueStage f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, BODYA)} seed="kick" drift={0.003 + 0.01 * shake} />
      <Focus at={BODY.diaphragm} range={0.25} />
      <BodyInside f={f} hit={jerks} s={{ body: 0.6, phrenic: 1, phrenicLit: 0.9, phrenicSpark: f < dia + 6 ? 0.9 + 0.1 * k01(f, 0, dia + 6) : -1, diaLit: Math.max(pulse(f, dia + 4, 12), 0.8 * kickAt(f, jerks)),
        kick, jolt: kick + shake, lungFill: kick, lungLit: 0.3 * k01(f, jerks, 8), diaHit: jerks, brain: false }} />
    </BlueStage>
  );
};
export default Kick;
