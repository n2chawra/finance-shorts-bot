// Puddle: "एक कंचा पानी से निकला, और सूखी ज़मीन पर लकीर छोड़ गया।"
// Frame 0 (close): one marble rolls into the puddle; "पानी": it rolls out of the water, wet and shining; "सूखी": on
// over the dry stones; "लकीर" (extreme): a dark wet line trails behind it as it rolls.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt } from "../../three/daylight/rack";
import { Marble, Puddle as Water, WetTrail } from "../../three/daylight/pen";
import { Street, drift } from "./props";

const MR = 2.5;
const EDGE = 40;
const Puddle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pani = m.at("पानी", 30);
  const sukhi = m.at("सूखी", 55);
  const lakir = m.at("लकीर", 75);
  // the marble's x: across the water to its far edge by "पानी", then on over the dry stones
  const x = f < pani ? -10 + (EDGE + 10) * (f / Math.max(1, pani)) : EDGE + 0.9 * (f - pani);
  const out = Math.max(0, x - EDGE);
  const z = 10;
  const pose = drift(camAt(f, [
    { at: 0, pos: [x - 3, 18, z + 40], look: [x - 3, 1, z], fov: 38 },
    { at: pani, pos: [x - 3, 16, z + 38], look: [x - 3, 1, z], fov: 38 },
    { at: sukhi, pos: [x - 3, 15, z + 36], look: [x - 3.5, 1, z], fov: 38 },
    { at: lakir, pos: [x - 4, 14, z + 34], look: [x - 4, 1, z], fov: 38 },
  ], 2), f);
  return (
    <Freeze frame={f}>
      <Street pose={pose}>
        <Water at={[0, 0, 0]} />
        <WetTrail from={[EDGE, 0, z]} len={out} w={3.6} />
        <Marble i={0} r={MR} at={[x, 0, z]} roll={(x + 10) / MR} wet={x > EDGE ? Math.max(0, 1 - out / 60) : 1} />
      </Street>
    </Freeze>
  );
};
export default Puddle;
