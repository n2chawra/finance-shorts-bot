// Refinery: "इसलिए रिफ़ाइनरी में ही, इसमें एक बदबूदार केमिकल मिलाया जाता है।"
// "रिफ़ाइनरी": cut to the refinery's LPG yard at noon, the camera sweeping past the white spheres to the main pipe;
// "बदबूदार": the yellow dosing tank lights and its pump starts turning; "केमिकल": the main pipe turns see-through,
// the liquid gas flowing inside; "मिलाया": yellow drops are pushed down the dosing line into the pipe and swirl
// along with the liquid.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { Refinery as Plant, REF } from "../../three/daylight/lpg";
import { Cam, camAt, k01, Yard } from "./props";

const Refinery: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ref = m.at("रिफ़ाइनरी", 6);
  const smelly = m.at("बदबूदार", 34);
  const chem = m.at("केमिकल", 52);
  const mix = m.at("मिलाया", 72);
  const pumpOn = k01(f, smelly, 8);
  const pose = camAt(f, [
    { at: 0, pos: [-16, 9, 22], look: [2, 5, -8], fov: 48 },
    { at: ref, pos: [-6, 4.5, 12], look: [0, 1.6, 1.5], fov: 46 },
    { at: smelly, pos: [3.2, 2.6, 7.5], look: [0.2, 1.1, 3.2], fov: 44 },
    { at: chem, pos: [2.4, 2.0, 5.6], look: [0.4, REF.pipeY, REF.z + 0.6], fov: 42 },
    { at: mix, pos: [2.2, 1.6, 3.9], look: [0.8, REF.pipeY, REF.z + 0.3], fov: 40 },
  ], 22);
  return (
    <Yard f={f} look={pose.look} focus={f > chem ? [0.6, REF.pipeY, REF.z] : null}>
      <Cam pose={pose} />
      <Punch f={f} hit={smelly} at={[0, 1, REF.z + 2.2]} amt={0.03}><Plant t={f} see={k01(f, chem, 12)} pump={f * 0.25 * pumpOn} dose={k01(f, mix, 6)} mixK={k01(f, mix + 10, 30)} tankLit={pumpOn} /></Punch>
    </Yard>
  );
};
export default Refinery;
