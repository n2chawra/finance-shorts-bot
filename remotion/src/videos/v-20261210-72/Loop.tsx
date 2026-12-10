// Loop: "सड़क पर ये सब, बस कैमरे देखते हैं। इसलिए"
// Back on the expressway: "सड़क": the gantry over the lanes, the roadside empty; "सब": cars stream under it;
// "कैमरे": its cameras tilt to follow the lanes; "इसलिए": the camera settles on the first view, the white car racing
// toward the gantry.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Car, EXP } from "../../three/daylight/expressway";
import { Cam, camAt, FIRST, heroX, HOOK_X0, k01, Road, Traffic } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const road = m.at("सड़क", 2);
  const all = m.at("सब", 14);
  const cams = m.at("कैमरे", 30);
  const so = m.at("इसलिए", 56);
  // the hero car reaches the hook's start on "इसलिए", so the last frame is the first
  const x = heroX(f - so, HOOK_X0);
  const pose = camAt(f, [
    { at: 0, pos: [6, 9, 22], look: [0, 5, 4], fov: 46 },
    { at: road, pos: [8, 8, 24], look: [-2, 4.5, 4], fov: 46 },
    { at: cams, pos: [-4, 7.8, 13], look: [-0.3, 5.6, 6], fov: 44 },
    { ...FIRST, at: so },
  ], 20);
  return (
    <Road f={f} look={pose.look} gantry={{ x: 0, tilt: 0.35 + 0.15 * Math.sin(k01(f, cams, 20) * Math.PI) }}>
      <Cam pose={pose} />
      <Traffic t={f + 300} />
      <Punch f={f} hit={all} at={[0, 0, 6]} amt={0.02}><Car x={x} z={EXP.hz} roll={0.8 * f} /></Punch>
    </Road>
  );
};
export default Loop;
