// Down: "That spot answers at once, down another nerve, the phrenic,"
// Close on the lit brainstem spot; "answers": it flashes and sends a new spark; "once": the spark drops into a second
// nerve; "down" (medium on the neck): it races down; "another": the second nerve lights to the chest; "phrenic": its name.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, nervePoint, PHRENIC_L } from "../../three/index";
import { BODY, BODYA, BlueStage, BodyInside, camKeys, IllTag, k01, pulse } from "./props";

const Down: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const answers = m.at("answers", 8), once = m.at("once", 22), down = m.at("down", 34), another = m.at("another", 44), phrenic = m.at("phrenic", 62);
  const spark = f < once ? -1 : 0.9 * k01(f, once, Math.max(10, phrenic + 10 - once), (x) => x);
  return (
    <BlueStage f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, BODYA, [{ sec: 0, size: "medium", on: "head" }, { at: "down", size: "medium", on: "phrenic" }])} seed="down" drift={0.003} />
      <Focus at={f < down ? BODY.brainstem : BODY.neck} range={0.3} />
      <BodyInside f={f} hit={answers} s={{ body: 0.6, vagus: 1, vagusLit: 0.25, spot: 0.7 + 0.3 * pulse(f, answers + 3, 10), rings: 0.5 * (1 - k01(f, down, 10)),
        phrenic: 0.15 + 0.85 * k01(f, once, Math.max(10, another + 12 - once), (x) => x), phrenicLit: 0.3 + 0.7 * k01(f, another, 10), phrenicSpark: spark }} />
      <Label3D at={nervePoint(PHRENIC_L, 0.55)} offset={[0.08, 0.02, 0.05]} text="PHRENIC NERVE" start={phrenic} px={58} color="#ffd36b" />
    </BlueStage>
  );
};
export default Down;
