// Dry: "जहाँ बर्फ़ पहुँच ही नहीं सकती।" (the answer)
// "बर्फ़" the camera cranes wide: above, a new avalanche runs down the slope over the mountain and buries the pass road;
// "पहुँच" close inside the tube: a truck drives on the dry, lit road, untouched, the snow stopped in the rock far above.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Truck, PAINTS, ZJ } from "../../three/daylight/zojila";
import { A, Mountain, World, glide, k01, view } from "./world";

const Dry: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const barf = m.at("बर्फ़", 13);
  const pahunch = m.at("पहुँच", 18);
  const inside = f >= pahunch;
  // on the pass a new avalanche pours onto the road ('बर्फ़'); cut on 'पहुँच' to deep inside the rock, where a truck runs on
  // the dry, lit road, nothing falling on it
  const pose = inside
    ? glide(f, [{ f: pahunch, pose: view(A.dryIn!, 1.08) }, { f: pahunch, pose: view(A.dryIn!, 0.95), len: 30 }], 0)
    : glide(f, [{ f: 0, pose: view(A.dryPass!, 1) }], 0.03);
  return (
    <World f={f} pose={pose} hit={barf + 4}>
      <Mountain t={14 + f / 30} cut={1} slide={inside ? 0.9 : 0.2 + 0.6 * k01(f, 0, pahunch + 4)} trucks={6 + f / 30} cutter={!inside} traffic={!inside}>
        {inside && <group scale={ZJ.K}><Truck at={[60 / ZJ.K - 6 + (f - pahunch) * 0.16, 0, ZJ.AX / ZJ.K + 1.2]} yaw={0} paint={PAINTS[3 % PAINTS.length]!} lights={0.7} /></group>}
      </Mountain>
    </World>
  );
};
export default Dry;
