// Shield: "यानी ज़ंग ही इसकी ढाल है, पर कितनी मोटी?"
// Back in the rainy courtyard: "यानी": the camera rises along the dark pillar; "ज़ंग": an amber rim of its skin lights
// over its whole length, a shimmer travelling up it; "ढाल": rain bounces off the skin like off a shield; "मोटी": push in
// to the pillar's edge against the sky, where the glowing skin is a thin line on the iron.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { IronPillar, PillarBounce, PillarStream } from "../../three/daylight/pillar";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, k01, Qutub } from "./props";

const Shield: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const yaani = m.at("यानी", 2);
  const zang = m.at("ज़ंग", 20);
  const dhaal = m.at("ढाल", 45);
  const moti = m.at("मोटी", 75);
  const pose = camAt(f, [
    { at: 0, pos: [-2.4, 1.2, 6.6], look: [0, 1.8, 0], fov: 46 },
    { at: yaani, pos: [-2.1, 2.8, 6.4], look: [0, 3.3, 0], fov: 46 },
    { at: dhaal - 2, pos: [-1.1, 2.9, 3.6], look: [0, 3.0, 0], fov: 44 },
    { at: moti - 2, pos: [-1.05, 3.2, 2.3], look: [-0.05, 3.1, 0], fov: 34 },
  ], 20);
  const skin = k01(f, zang, 14);
  return (
    <Qutub ownPillar f={f + 400} look={pose.look} cam={pose.pos} skin={skin}>
      <Cam pose={pose} />
      <Punch f={f} hit={dhaal} at={[0, 2, 0]} amt={0.02}><IronPillar sheen={1} skin={skin} skinPulse={f * 0.35} /></Punch>
      <PillarStream t={f} k={1} />
      <PillarBounce t={f} k={k01(f, dhaal - 3, 8)} y0={1.2} y1={5.2} />
    </Qutub>
  );
};
export default Shield;
