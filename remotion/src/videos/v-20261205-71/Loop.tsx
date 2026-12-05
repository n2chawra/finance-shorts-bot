// Loop: "और यूपी के खेतों में, अब"
// Wide over the cane fields, the harvester working in the distance ("यूपी"); "खेतों": the camera glides down toward
// it; "अब": close on its front pushing into the cane, the first frame's view.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CaneStalk, Harvester, HV, TractorTrolley } from "../../three/daylight/harvester";
import { Cam, FIRST, ride, Tipping, tractorX, V, World, X0 } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const up = m.at("यूपी", 4);
  const fields = m.at("खेतों", 24);
  const now = m.at("अब", 44);
  // the harvester arrives at the hook's spot as the beat ends
  const hx = X0 - V * Math.max(0, m.end - f);
  const pose = ride(f, [
    { at: 0, pos: [24, 20, 42], look: [0, 1, 0], fov: 44 },
    { at: up, pos: [22, 18, 38], look: [0, 1, 0], fov: 44 },
    { at: fields, pos: [12, 5, 14], look: [2, 1.2, 0], fov: 44 },
    { ...FIRST, at: now },
  ], hx, 18);
  return (
    <World f={f} look={pose.look} cutAt={hx + HV.cutX}>
      <Cam pose={pose} />
      <Harvester x={hx} run={f + 120 - m.end} t={f - m.end} hit={now - m.end} blow={1} pour={1} />
      <Tipping hx={hx} f={f - m.end} render={(at, tilt, i) => <CaneStalk at={at} tilt={tilt} len={2.9 + i * 0.15} />} />
      <TractorTrolley x={tractorX(hx)} z={HV.trolleyZ} fill={0.45} roll={hx} />
    </World>
  );
};
export default Loop;
