// Hold: "पर हर धमाके के बाद छत ढीली है, तो वो मशीन पर गिरे क्यों नहीं?" (the second problem)
// "धमाके" the dust settles round the rig under the fresh bare roof; "ढीली" close up on the raw roof, loose blocks in it;
// "गिरे" what-if: a slab of the roof lets go and drops (turn, harm); "मशीन" wide: it lands on the rig; in the last half
// second the what-if runs back and the roof is whole again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Debris } from "../../three/daylight/nature";
import { A, Face, World, glide, k01, view } from "./world";

const Hold: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dhamake = m.at("धमाके", 13);
  const dheeli = m.at("ढीली", 45);
  const mashin = m.at("मशीन", 63);
  const gire = m.at("गिरे", 77);
  const back = k01(f, m.end - 10, 8);
  // after the blast the dust settles round the rig; on 'ढीली' close up on the bare roof by the face, grit trickling from
  // its cracks; on 'मशीन' back to the rig under it; on 'गिरे' (what-if) a slab lets go onto the booms, and in the last
  // frames it is gone again
  const pose = glide(f, [
    { f: 0, pose: view(A.rear34!, 1) },
    { f: Math.max(4, dheeli - 12), pose: view(A.roofC!, 1), len: 24 },
    { f: mashin - 4, pose: view(A.rear34!, 0.85), len: 22 },
  ], 0.02);
  return (
    <World f={f} pose={pose} under hit={gire + 10}>
      <Face t={4 + f / 30} drill={1} spray={0.25} blast={2.4 + Math.max(0, f - dhamake) / 30}>
        {f >= dheeli - 4 && back < 0.5 && <Debris kind="rock" tint="#7d746a" at={[-1.9, 8.1, -2.1]} t={(f - dheeli + 4) / 30} area={[1.6, 0.2, 1.4]} size={0.07} count={22} spread={0.3} floorY={0} stagger={0.4} dust={0.5} seed={23} />}
        {f >= gire && back < 0.5 && <Debris kind="rock" tint="#857b70" at={[-3.1, 7.9, -2.0]} t={(f - gire) / 30} area={[2.6, 0.7, 2.2]} size={0.95} count={7} spread={0.4} floorY={0} stagger={0.03} dust={1.1} seed={17} />}
      </Face>
    </World>
  );
};
export default Hold;
