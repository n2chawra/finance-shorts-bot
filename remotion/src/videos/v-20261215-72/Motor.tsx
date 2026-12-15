// Motor: "मोटर एक भारी वज़न घुमाती है, और बीम झुकता है।"
// Back on the surface behind the pump: "मोटर": its pulley spins, the belts run; "भारी": closer on a red counterweight
// swinging round on its crank, the whole crank and gearbox in frame (never a red slab filling it); "घुमाती": the cranks turn and the pitman arms pull down; "बीम": the camera pulls back as the beam tips
// and the head rises.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Field, SPEED, camFlow } from "./props";

const Motor: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const motor = m.at("मोटर", 8);
  const heavy = m.at("भारी", 30);
  const beam = m.at("बीम", 86);
  const pose = camFlow(f, [
    { at: 0, pos: [-9.6, 2.7, 8.6], look: [-4.6, 1.5, 0], fov: 44 },
    { at: motor, pos: [-9.4, 4.4, 5.2], look: [-5.2, 1.3, -0.9], fov: 43 },
    { at: heavy, pos: [-5.2, 2.6, 6.4], look: [-3.5, 1.9, 0.4], fov: 42 },
    { at: beam, pos: [-7, 4.4, 19], look: [0.3, 4, 0], fov: 46 },
  ], 32, 0.1);
  return <Field f={f} pose={pose} th={0.3 + SPEED * 1.15 * f} hit={beam} at={[-3, 2, 0]} />;
};
export default Motor;
