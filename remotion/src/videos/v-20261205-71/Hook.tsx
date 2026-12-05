// Hook: "ये मशीन गन्ना काटती भी है, और पत्ते उड़ाती भी है!"
// Frame 0 (close): the red harvester's front already pushes into the standing cane, stalks tipping in; "गन्ना":
// closer as a stalk falls into the mouth; "काटती": stalks snap off at the ground and slide in; "पत्ते": the camera
// rises to the hood as leaves burst out; "उड़ाती": wide, the leaves drift over the field behind it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CaneStalk, Harvester, HV, TractorTrolley } from "../../three/daylight/harvester";
import { Cam, FIRST, ride, Tipping, tractorX, V, World, X0 } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cane = m.at("गन्ना", 18);
  const cut = m.at("काटती", 36);
  const leaves = m.at("पत्ते", 60);
  const fly = m.at("उड़ाती", 80);
  const hx = X0 + V * f;
  const pose = ride(f, [
    FIRST,
    { at: cane, pos: [6.0, 1.4, 2.4], look: [3.1, 0.9, 0], fov: 42 },
    { at: cut, pos: [5.4, 1.0, 2.2], look: [3.0, 0.4, 0], fov: 42 },
    { at: leaves, pos: [2.4, 5.4, 5.2], look: [-0.9, 3.5, 0], fov: 44 },
    { at: fly, pos: [5, 7.5, 13], look: [-3, 2.6, 0], fov: 44 },
  ], hx, 16);
  return (
    <World f={f} look={pose.look} cutAt={hx + HV.cutX}>
      <Cam pose={pose} />
      <Harvester x={hx} run={f + 120} t={f} hit={cut} blow={1} pour={1} />
      <Tipping hx={hx} f={f} render={(at, tilt, i) => <CaneStalk at={at} tilt={tilt} len={2.9 + i * 0.15} />} />
      <TractorTrolley x={tractorX(hx)} z={HV.trolleyZ} fill={0.45 + f * 0.001} roll={hx} />
    </World>
  );
};
export default Hook;
