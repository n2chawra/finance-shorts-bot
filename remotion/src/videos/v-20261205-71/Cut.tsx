// Cut: "नीचे दो गोल ब्लेड, गन्ने को ज़मीन के ठीक ऊपर काट देते हैं।"
// The camera sinks under the front to the soil ("नीचे"); "गोल": the shell turns to glass, two round discs under it;
// "ब्लेड": close as they spin toward each other, blades on their rims; "ज़मीन": extreme at the soil as a stalk meets
// the blades; "काट": it is cut clean just above the soil and tips back into the machine.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CaneStalk, Harvester, HV } from "../../three/daylight/harvester";
import { Cam, k01, ride, V, World, X0 } from "./props";

const Cut: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const under = m.at("नीचे", 4);
  const round = m.at("गोल", 20);
  const blade = m.at("ब्लेड", 36);
  const ground = m.at("ज़मीन", 56);
  const cut = m.at("काट", 84);
  // the machine creeps here so the cut can be seen
  const hx = X0 + 20 + V * 0.25 * f;
  const pose = ride(f, [
    { at: 0, pos: [6.2, 1.2, 3.4], look: [3.0, 0.5, 0], fov: 42 },
    { at: under, pos: [5.4, 0.55, 2.8], look: [3.0, 0.25, 0], fov: 42 },
    { at: blade, pos: [4.0, 0.5, 1.35], look: [HV.cutX, 0.12, HV.cutterZ], fov: 40 },
    { at: ground, pos: [3.45, 0.26, 0.95], look: [HV.cutX + 0.05, 0.14, 0.33], fov: 38 },
    { at: cut, pos: [5.6, 1.1, 3.0], look: [2.6, 0.6, 0], fov: 42 },
  ], hx, 14);
  const see = k01(f, round, 14);
  const fall = k01(f, cut, 16);
  const slide = k01(f, cut + 10, 24);
  return (
    <World f={f} look={pose.look} cutAt={hx + HV.cutX + 0.35}>
      <Cam pose={pose} />
      <Harvester x={hx} run={f * 0.6 + 700} t={f} see={see} />
      <CaneStalk at={[hx + HV.cutX + 0.06 - slide * 1.4, fall * 0.12 + slide * 0.25, 0.3]} tilt={fall * 1.1} len={3.0} t={f} hit={cut} />
      {fall > 0.05 && <CaneStalk at={[hx + HV.cutX + 0.06, 0, 0.3]} len={0.1} bare />}
    </World>
  );
};
export default Cut;
