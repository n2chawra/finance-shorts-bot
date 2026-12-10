// Hook: "कोई पुलिसवाला गाड़ी नहीं रोकता, फिर भी फ़ोन पर चालान कैसे आता है?"
// Frame 0 (wide): the white car races down the ghat toward the camera and the gantry; "गाड़ी": the camera drops
// beside the road, the roadside under the gantry empty; "रोकता": the car speeds on, nobody stops it; "फ़ोन": cut to
// the owner's home later, the phone on the table beside the car keys lights; "चालान": the e-challan message slides
// onto it and it buzzes; "कैसे": the camera eases back over the table.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Car, EXP } from "../../three/daylight/expressway";
import { Cam, camAt, FIRST, heroX, HOOK_X0, k01, Road, Traffic } from "./props";
import { Home } from "./props_home";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const car = m.at("गाड़ी", 20);
  const stop = m.at("रोकता", 36);
  const phone = m.at("फ़ोन", 56);
  const challan = m.at("चालान", 70);
  const how = m.at("कैसे", 92);
  const x = heroX(f, HOOK_X0);
  if (f < phone) {
    const pose = camAt(f, [
      FIRST,
      { at: car, pos: [14, 1.6, 15.5], look: [-6, 2.0, 9], fov: 46 },
      { at: stop, pos: [12, 2.4, 16], look: [2, 2.6, 6], fov: 46 },
    ], 20);
    return (
      <Road f={f} look={pose.look}>
        <Cam pose={pose} />
        <Traffic t={f} />
        <Punch f={f} hit={stop} at={[x, 0, EXP.hz]} amt={0.03}><Car x={x} z={EXP.hz} roll={0.8 * f} /></Punch>
      </Road>
    );
  }
  const pose = camAt(f, [
    { at: phone, pos: [0.35, 1.15, 0.45], look: [-0.04, 0.76, 0.08], fov: 40 },
    { at: challan, pos: [0.12, 1.02, 0.26], look: [-0.05, 0.76, 0.08], fov: 38 },
    { at: how, pos: [0.4, 1.2, 0.6], look: [-0.02, 0.77, 0.05], fov: 42 },
  ], 16);
  return (
    <Home f={f} msg={k01(f, challan - 4, 12)} buzz={k01(f, challan, 4) * (1 - k01(f, challan + 26, 10))}>
      <Cam pose={pose} />
    </Home>
  );
};
export default Hook;
