// Loop: "And there it goes again: over the fields, the nose swings right."
// Back at the hook's picture over the fields: on "fields" (wide) the farm fields slide by far below; on "nose"
// (medium) the nose swings right; on "again" the left wing dips and the jet settles crooked, as at the start.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { A, camKeys, IllTag, Jet, k01, PrairieStage } from "./props";
import { B767 } from "../../three/daylight/b767";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fields = m.at("fields", 20);
  const nose = m.at("nose", 34);
  const again = m.at("again", 10);
  return (
    <PrairieStage f={f} alt={400 - f * 0.6} slide={f * 2} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, { ...A, jet: { look: [0, B767.bodyY - 3, 0], dir: [0.74, 0.3, -0.6], d: 100 } })} seed="v102-loop" />
      <Focus at={[2, 4.7, 0]} range={60} />
      <Jet f={f + 1200} slip={0.3 * k01(f, again, 20) + 0.55 * k01(f, nose, 24)} hit={[again, fields, nose]} />
    </PrairieStage>
  );
};
export default Loop;
