// Night: "तो बिना रंग, बिना गंध की गैस का, पता कैसे चले?"
// "रंग": the red tint drains away and the blue layer on the floor vanishes from sight; "गंध": the tube light clicks
// off, the kitchen goes dark; "पता": the camera drops to the floor at the doorway, a brief x-ray flicker shows the
// gas edge creeping over the threshold; "कैसे": the flicker ends, the doorway looks empty while the gas creeps on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { GasPool, K, Leak } from "../../three/daylight/lpg";
import { Cam, camAt, k01, Room } from "./props";

const Night: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const colour = m.at("रंग", 4);
  const smell = m.at("गंध", 24);
  const know = m.at("पता", 46);
  const how = m.at("कैसे", 62);
  const lamp = 1 - k01(f, smell, 4);
  const flick = k01(f, know, 6) * (1 - k01(f, how, 8));
  const tint = 1 - k01(f, colour, 12);
  const pose = camAt(f, [
    { at: 0, pos: [1.6, 1.3, 1.6], look: [-0.3, 0.5, -0.8], fov: 46 },
    { at: smell, pos: [1.9, 1.1, 1.3], look: [-0.2, 0.45, -0.7], fov: 48 },
    { at: know, pos: [2.2, 0.35, 1.1], look: [-0.3, 0.2, -0.6], fov: 50 },
    { at: how, pos: [2.1, 0.3, 0.8], look: [-0.4, 0.2, -0.7], fov: 46 },
  ], 16);
  return (
    <Room f={f} look={pose.look} lamp={lamp} exposure={1.25 - 0.45 * k01(f, smell, 6)} tint={Math.max(tint, flick)} tintColor={tint > flick ? "190,40,30" : "40,90,190"}>
      <Cam pose={pose} />
      <Punch f={f} hit={know} at={[1.3, 0, 0.3]} amt={0.08}>
        <GasPool at={[0.2, 0, -0.3]} r={0.9 + 0.004 * f} h={0.18} t={f} k={Math.max(tint, flick)} stretch={1.7} />
      </Punch>
      <Leak from={[K.cyl[0] + 0.07, 0.665, K.cyl[2] + 0.02]} t={f + 500} dir={[1, 0, 0.7]} fall={1} xray={Math.max(tint, flick)} rate={1.2} />
    </Room>
  );
};
export default Night;
