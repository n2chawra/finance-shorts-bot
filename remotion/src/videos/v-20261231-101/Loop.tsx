// Loop: "Back over the runway, the nose comes up, the jet sinks, his hands find the handle."
// Back at the hook's picture: on "runway" (wide) the runway slides under the low jet; on "nose" (medium) the nose comes
// up; on "sinks" it sinks toward the grass, the shadow growing; on "hands" his gloved hands go to the yellow handle; on
// "handle" (close on the cockpit) they close on it, as at the start.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { F16 } from "../../three/daylight/f16";
import { CutFlash, EJECT_ALT, FieldStage, IllTag, Jet, jetPoint, k01, shot } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nose = m.at("nose", 14);
  const sinks = m.at("sinks", 30);
  const hands = m.at("hands", 44);
  const handle = m.at("handle", 104);
  const alt = EJECT_ALT + 14 - f * 0.05 - 4 * k01(f, sinks, 30);
  // the hook's long-lens wide (the jet just above the airfield); on "nose" in beside it as at the start; on "handle" the
  // same cut close on the cockpit that ends the hook's opening, so the loop lands back on the start
  const keys = [
    shot(0, [0, -alt * 0.3, 0], [0.3, 0.03, 0.95], 190, 22),
    shot(nose, [0, -alt * 0.3, 0], [0.3, 0.03, 0.95], 175, 22),
    shot(nose + 30, [0.3, 1.4, 0], [0.42, 0.12, 0.9], 32, 38),
    shot(handle, jetPoint([F16.cockpit + 0.2, F16.hip + 0.7, 0]), [0.32, 0.5, 0.8], 8.5, 38, { cut: true }),
  ];
  return (
    <FieldStage f={f} alt={alt} slide={-150 + f * 1.1} overlay={<><IllTag /><CutFlash f={f} at={[handle]} /></>} dof={f >= handle ? 0.08 : 0.02}>
      <Camera3D keys={keys} seed="v101-loop" />
      <Focus at={jetPoint([2, 1.6, 0])} range={24} />
      <Jet f={f + 900} hit={[nose, sinks]} nose={0.18 + 0.12 * k01(f, nose, 20)} roll={0.04 * Math.sin(f / 13)} pull={0.5 * k01(f, hands, 14)} />
    </FieldStage>
  );
};
export default Loop;
