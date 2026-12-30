// Pinwheel: "Because it's falling, air rushes up through the blades, not down, turning them like a pinwheel."
// Close beside the rotor disc in the evening air: on "falling" the ground streaks up below; on "air" pale streaks of air
// rise toward the rotor; on "up" they pour up through the disc (close on a blade); on "blades" they pass between the
// blades and push on them; on "turning" the blades speed back up; on "pinwheel" the rotor spins full over the cabin.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { A, camKeys, FieldStage, Heli, IllTag, k01, spinAt } from "./props";

const Pinwheel: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const falling = m.at("falling", 8);
  const air = m.at("air", 16);
  const up = m.at("up", 28);
  const blades = m.at("blades", 38);
  const turning = m.at("turning", 54);
  const pinwheel = m.at("pinwheel", 76);
  const faster = 0.3 * k01(f, turning, 20);
  return (
    <FieldStage f={f} alt={115 - f * 0.15 - 4 * k01(f, falling, 20)} slide={f * 0.5} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v102-pinwheel" />
      <Focus at={[2.2, 2.9, 1]} range={8} />
      <Heli f={f + 340} spin={spinAt(f + 340) + faster * (f - turning) * (f > turning ? 1 : 0)} blur={0.45 + 0.25 * k01(f, pinwheel, 10)} nose={-0.1} collective={0} pitch={0}
        airUp={0.4 * k01(f, air, 12) + 0.6 * k01(f, up, 10)} swirl={0.3 + 0.7 * k01(f, turning, 16)} hit={[blades, turning, pinwheel]} />
    </FieldStage>
  );
};
export default Pinwheel;
