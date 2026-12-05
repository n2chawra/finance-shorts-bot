// Throw: "भारी टुकड़े नीचे गिरते हैं, और कन्वेयर उन्हें ट्रॉली में फेंकता है।"
// Close at the bottom of the chamber as the heavy pieces land ("भारी") and drop between the slats ("गिरते");
// "कन्वेयर": the slatted elevator carries them up its arm; "ट्रॉली": wide, up to the trolley alongside; "फेंकता":
// close as they spill off the top into it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Harvester, HV, TractorTrolley } from "../../three/daylight/harvester";
import { Cam, k01, ride, tractorX, V, World, X0 } from "./props";

const Throw: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const heavy = m.at("भारी", 4);
  const fall = m.at("गिरते", 22);
  const conv = m.at("कन्वेयर", 44);
  const trolley = m.at("ट्रॉली", 66);
  const toss = m.at("फेंकता", 86);
  const hx = X0 + 46 + V * f;
  const pose = ride(f, [
    { at: 0, pos: [-1.0, 2.7, 2.0], look: [-1.4, 0.7, 0.1], fov: 46 },
    { at: heavy, pos: [-1.1, 2.6, 1.9], look: [-1.5, 0.7, 0.1], fov: 46 },
    { at: fall, pos: [-1.9, 2.8, 1.9], look: [-2.1, 0.9, 0.4], fov: 44 },
    { at: conv, pos: [-1.8, 3.6, 6.8], look: [-3.4, 2.4, 1.6], fov: 44 },
    { at: trolley, pos: [1.5, 6.5, 15], look: [-4, 2, 3], fov: 44 },
    { at: toss, pos: [-3.2, 5.4, 7.2], look: [-5.6, 3.2, 3.4], fov: 42 },
  ], hx, 16);
  const shell = 1 - 0.7 * k01(f, trolley, 14);
  return (
    <World f={f} look={pose.look} cutAt={hx + HV.cutX}>
      <Cam pose={pose} />
      <Harvester x={hx} run={f + 1900} t={f + 20} see={shell} mix={1} lift={1} blow={1} pour={1} elevSee={0.6 * shell} />
      <TractorTrolley x={tractorX(hx)} z={HV.trolleyZ} fill={0.7 + 0.15 * k01(f, toss, 30)} roll={hx} t={f} hit={toss} />
    </World>
  );
};
export default Throw;
