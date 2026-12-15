// Still: "पर अंदर का तेल, अपने-आप ऊपर नहीं आता। तो उसे खींचे कौन?"
// The earth cut open down the well, the pump parked: "अंदर": the camera drops down the tubing past the rock layers;
// "तेल": oil seeps out of the sandstone into the well; "अपने-आप": it creeps a little way up the tubing and stops;
// "ऊपर": it sinks back, far from the top; "खींचे": the camera rises up the empty tubing to the parked pump standing
// over the well, the answer to "who pulls it?".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Field, WELL, camFlow, k01 } from "./props";

const Still: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const inside = m.at("अंदर", 6);
  const oilW = m.at("तेल", 26);
  const self = m.at("अपने-आप", 44);
  const up = m.at("ऊपर", 70);
  const pull = m.at("खींचे", 110);
  const level = WELL.barrelTop - 0.6 + 1.4 * k01(f, self, 22) - 1.7 * k01(f, up, 26);
  const pose = camFlow(f, [
    { at: 0, pos: [4.2, -4, 20], look: [4.2, -6, 0], fov: 50 },
    { at: inside, pos: [4.2, -8.5, 22], look: [4.2, -9, 0], fov: 50 },
    { at: oilW, pos: [4.2, -11.8, 10], look: [4.2, -12, 0], fov: 46 },
    { at: pull, pos: [5.6, -2.6, 16.5], look: [3.0, 2.4, 0], fov: 48 },
  ], 26, 0.1);
  return <Field f={f} pose={pose} th={-Math.PI / 2} plungerY={WELL.barrelBot + 0.3} seep={k01(f, oilW, 10)} level={level} hit={self} at={[4.2, -10, 0]} />;
};
export default Still;
