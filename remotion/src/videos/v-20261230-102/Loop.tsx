// Loop: "Then, high over the fields, the engine coughs, and quits."
// Back beside the R44 high over the farm fields at golden hour: on "high" it cruises level, rotor turning steadily; on
// "engine" a puff of exhaust behind the cabin; on "coughs" the cabin shudders and the puff breaks up; on "quits" the
// exhaust thins away and the camera settles on the hook's own framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { A, camKeys, FieldStage, Heli, IllTag, k01, pulse, spinAt } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const high = m.at("high", 6);
  const engine = m.at("engine", 22);
  const coughs = m.at("coughs", 34);
  const quits = m.at("quits", 48);
  const shake = pulse(f, coughs + 3, 8);
  return (
    <FieldStage f={f} alt={152} slide={f * 0.8} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v102-loop" />
      <Focus at={[0, 1.6, 0]} range={14} />
      <Heli f={f} at={[0, 0.06 * Math.sin(f / 4) * shake * 8, 0]} spin={spinAt(f)} blur={0.6} nose={-0.04} roll={0.04 * shake * Math.sin(f)} pitch={0.9}
        puff={(0.6 + 0.4 * k01(f, engine, 6)) * (f < coughs ? 1 : 0.35 + 0.65 * Math.abs(Math.sin((f - coughs) / 2.5))) * (1 - k01(f, quits, 12))} engineTurn={1 - k01(f, quits, 10)} hit={[engine, coughs]} />
    </FieldStage>
  );
};
export default Loop;
