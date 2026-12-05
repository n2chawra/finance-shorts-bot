// Divide: "मशीन में सबसे आगे, दो घूमते डिवाइडर गन्ने की लाइन अलग करते हैं।"
// Cut back to the harvester rolling toward the camera ("सबसे"); "आगे": the camera drops low to its nose; "घूमते":
// the two spiral dividers spin; "डिवाइडर": close as the spirals lift leaning stalks upright; "अलग": the row is parted
// from its neighbours and gathered between them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CaneStalk, Harvester, HV, TractorTrolley } from "../../three/daylight/harvester";
import { Cam, k01, ride, Tipping, tractorX, V, World, X0 } from "./props";

const Divide: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const most = m.at("सबसे", 4);
  const front = m.at("आगे", 18);
  const spin = m.at("घूमते", 36);
  const div = m.at("डिवाइडर", 54);
  const part = m.at("अलग", 84);
  const hx = X0 + 14 + V * f;
  const pose = ride(f, [
    { at: 0, pos: [17, 3.4, 7.5], look: [2, 1.4, 0], fov: 44 },
    { at: most, pos: [15, 3.0, 6.8], look: [2, 1.2, 0], fov: 44 },
    { at: front, pos: [7.8, 1.0, 2.9], look: [4.0, 0.6, 0], fov: 42 },
    { at: div, pos: [5.6, 0.95, 1.9], look: [4.0, 0.5, HV.dividerZ], fov: 40 },
    { at: part, pos: [6.6, 1.9, -0.6], look: [4.2, 0.8, 0], fov: 42 },
  ], hx, 16);
  // spinning starts slow and picks up on its word; the leaning stalks ahead of the tips stand up as they pass
  const run = f < spin ? f * 0.3 : spin * 0.3 + (f - spin);
  const lift = k01(f, div, 20);
  const gather = k01(f, part, 18);
  return (
    <World f={f} look={pose.look} cutAt={hx + HV.cutX}>
      <Cam pose={pose} />
      <Harvester x={hx} run={run + 500} t={f + 90} hit={spin + 90} blow={0.5} pour={0.6} />
      {[-1, 1].map((s) => (
        <CaneStalk key={s} at={[hx + 4.6 - lift * 0.8, 0, s * (0.95 - gather * 0.55)]} tilt={0} roll={s * (0.55 - lift * 0.5)} len={3} />
      ))}
      {[-1, 1].map((s) => (
        <CaneStalk key={`n${s}`} at={[hx + 4.7, 0, s * 1.3]} roll={s * (0.5 - lift * 0.45)} len={2.8} />
      ))}
      <Tipping hx={hx} f={f} render={(at, tilt, i) => <CaneStalk at={at} tilt={tilt} len={2.9 + i * 0.15} />} />
      <TractorTrolley x={tractorX(hx)} z={HV.trolleyZ} fill={0.6} roll={hx} />
    </World>
  );
};
export default Divide;
