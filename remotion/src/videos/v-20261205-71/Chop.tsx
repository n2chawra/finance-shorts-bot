// Chop: "आगे घूमते चॉपर, उसे छोटे-छोटे टुकड़ों में काट देते हैं।"
// Close inside on the two chopper drums spinning toward each other ("घूमते"); "चॉपर": extreme as their blades meet
// over the stalk; "छोटे-छोटे": it comes out as short pieces; "टुकड़ों": they tumble into the chamber with their
// leaves; "काट": the camera eases back, whole stalk in, pieces out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Harvester, HV, throatY } from "../../three/daylight/harvester";
import { Cam, k01, ride, V, World, X0 } from "./props";

const Chop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const spin = m.at("घूमते", 4);
  const chop = m.at("चॉपर", 22);
  const small = m.at("छोटे-छोटे", 44);
  const bits = m.at("टुकड़ों", 62);
  const cut = m.at("काट", 84);
  const hx = X0 + 32 + V * 0.25 * f;
  const cy = throatY(HV.chopX) + 0.2;
  const pose = ride(f, [
    { at: 0, pos: [1.0, cy + 0.5, 3.6], look: [HV.chopX, cy, 0], fov: 42 },
    { at: spin, pos: [0.9, cy + 0.45, 3.3], look: [HV.chopX, cy, 0], fov: 42 },
    { at: chop, pos: [0.6, cy + 0.3, 2.5], look: [HV.chopX, cy, 0], fov: 40 },
    { at: bits, pos: [-0.3, cy + 0.4, 3.4], look: [-0.6, 1.0, 0], fov: 42 },
    { at: cut, pos: [0.4, 1.7, 5.0], look: [0.0, 1.1, 0], fov: 44 },
  ], hx, 14);
  // the stalk feeds in again and again; pieces come out from the chop on
  const feed = 0.72 + 0.28 * ((Math.max(0, f - spin) * 0.014) % 1);
  return (
    <World f={f} look={pose.look} cutAt={hx + HV.cutX + 0.6}>
      <Cam pose={pose} />
      <Harvester x={hx} run={f * 1.2 + 1100} t={f} hit={chop} see={1} feed={feed} stalkIn mix={k01(f, small, 12)} />
    </World>
  );
};
export default Chop;
