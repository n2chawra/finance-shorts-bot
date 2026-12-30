// Glide: "So it glides down at about {fact1} feet a minute, far too fast to land."
// Chase view alongside: on "glides" it tilts nose down into a steady glide toward a mown field; on "about" the descent
// needle on the panel dial starts to swing; on "feet" it lands on the figure (close on the dial, the figure on its plate);
// on "fast" the field rushes up, the skids still dropping; on "land" the camera is wide on the mown field and farm road.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus } from "../../three/index";
import { A, camKeys, DescentDial, FieldStage, Heli, IllTag, k01, spinAt } from "./props";

type P = { fig?: { rate?: string } };

const Glide: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const glides = m.at("glides", 4);
  const about = m.at("about", 16);
  const feet = m.at("feet", 40);
  const fast = m.at("fast", 56);
  const fig = (p.beat.params as P).fig ?? {};
  return (
    <FieldStage f={f} alt={100 - f * 0.35 - 14 * k01(f, fast, 30)} slide={f * 0.7} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v102-glide" />
      <Focus at={[1, 1.4, 0]} range={20} />
      <Heli f={f + 600} spin={spinAt(f + 600)} blur={0.7} nose={-0.04 - 0.12 * k01(f, glides, 14)} collective={0} pitch={0.1} airUp={0.35} hit={[glides, fast]}>
        <DescentDial k={0.4 * k01(f, about, 14) + 0.6 * k01(f, feet - 6, 12)} />
        <FigLabel3D fig={fig.rate ?? ""} caption="feet a minute, down" at={[2.3, 1.75, 0.5]} start={feet - 8} count={20} px={84} />
      </Heli>
    </FieldStage>
  );
};
export default Glide;
