// Hook: "मेट्रो की एस्केलेटर में, फ़र्श से सीढ़ियाँ निकल आती हैं।"
// Frame 0: low at the foot of the running metro escalator, flat plates sliding out from under the yellow comb, a
// commuter stepping on; "फ़र्श": close on the comb as a plate comes out of the floor; "सीढ़ियाँ": the plates rise
// into steps; "निकल": the camera lifts to the whole staircase climbing to the platform with riders on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Cam, camAt, FIRST, Station } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const g = p.beat.from + f;
  const esc = m.at("एस्केलेटर", 18);
  const farsh = m.at("फ़र्श", 34);
  const seedh = m.at("सीढ़ियाँ", 48);
  const nikal = m.at("निकल", 66);
  const pose = camAt(f, [
    FIRST,
    { at: esc, pos: [-4.6, 1.7, 0.9], look: [-1.2, 0.8, 0], fov: 44 },
    { at: farsh, pos: [-3.4, 1.15, 0.45], look: [-2.0, 0.42, 0], fov: 42 },
    { at: seedh, pos: [-4.2, 1.8, 0.6], look: [0.2, 1.3, 0], fov: 44 },
    { at: nikal, pos: [-5.5, 3.6, 8.5], look: [2.6, 2.4, 0], fov: 46 },
  ], 16);
  return (
    <Station g={g} look={pose.look} f={f} hit={m.at("फ़र्श", 34)}>
      <Cam pose={pose} />
    </Station>
  );
};
export default Hook;
