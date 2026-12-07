// Old: "पहले ऐसे पुल, छोटे टुकड़े एक-एक कर जोड़कर बनते थे।"
// Frame 0 (wide): an older bridge over a busy city road, a few short segments hanging from the blue launching girder;
// "छोटे" (medium): one more segment rises from the road and joins the row; "जोड़कर": more rise, one at a time;
// "बनते" (wide): the row slides together into one span.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { SegmentalSpan } from "../../three/daylight/viaduct";
import { Cam, camAt, City, drift, k01 } from "./props";

const Old: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const small = m.at("छोटे", 24);
  const join = m.at("जोड़कर", 60);
  const made = m.at("बनते", 84);
  const n = 4 + k01(f, small - 4, 18) + 7 * k01(f, join - 6, made - join + 4);
  const joined = k01(f, made, 20);
  const pose = drift(camAt(f, [
    { at: 0, pos: [62, 8, 8], look: [0, 11, 0], fov: 44 },
    { at: small, pos: [27, 8, 11], look: [0, 11, -2], fov: 44 },
    { at: made, pos: [60, 12, 14], look: [0, 12, 0], fov: 44 },
  ], 18), f);
  return (
    <City f={f}>
      <Cam pose={pose} />
      <group rotation-y={Math.PI / 2}>
        <SegmentalSpan n={n} joined={joined} />
      </group>
    </City>
  );
};
export default Old;
