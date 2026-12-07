// Trolley: "और बगल की ट्रॉली में, साफ़ कटे टुकड़े गिरते हैं। कैसे?"
// The camera swings off the hood along the raised elevator ("बगल"); "ट्रॉली": wide, the tractor and trolley roll
// beside the harvester; "साफ़": the pieces pour off the elevator's top; "टुकड़े": close as they land and pile in the
// trolley; "कैसे": up and back over both machines going down the field.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CaneStalk, Harvester, HV, TractorTrolley } from "../../three/daylight/harvester";
import { Cam, k01, ride, Tipping, tractorX, V, World, X0 } from "./props";

const Trolley: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const side = m.at("बगल", 6);
  const trolley = m.at("ट्रॉली", 24);
  const clean = m.at("साफ़", 46);
  const pieces = m.at("टुकड़े", 64);
  const how = m.at("कैसे", 100);
  const hx = X0 + 6 + V * f;
  const pose = ride(f, [
    { at: 0, pos: [0.6, 7.2, 8.5], look: [-2.4, 3.4, 1.6], fov: 44 },
    { at: side, pos: [-1.0, 7.0, 9.5], look: [-4.0, 3.2, 2.6], fov: 44 },
    { at: trolley, pos: [0.5, 4.2, 12.5], look: [-4.0, 1.8, 3.4], fov: 44 },
    { at: clean, pos: [-3.0, 6.2, 9.5], look: [-5.2, 3.4, 3.3], fov: 42 },
    { at: pieces, pos: [-4.4, 5.4, 8.0], look: [-5.6, 2.2, 3.5], fov: 42 },
    { at: how, pos: [9, 15, 22], look: [-2, 1, 1.5], fov: 44 },
  ], hx, 16);
  const fill = 0.45 + 0.3 * k01(f, clean, 70);
  return (
    <World f={f} look={pose.look} cutAt={hx + HV.cutX}>
      <Cam pose={pose} />
      <Harvester x={hx} run={f + 300} t={f + 40} blow={1} pour={0.4 + 0.6 * k01(f, clean - 6, 10)} />
      <Tipping hx={hx} f={f} render={(at, tilt, i) => <CaneStalk at={at} tilt={tilt} len={2.9 + i * 0.15} />} />
      <TractorTrolley x={tractorX(hx)} z={HV.trolleyZ} fill={fill} roll={hx} t={f} hit={pieces} />
    </World>
  );
};
export default Trolley;
