// Hook: "पुलिसवाला नहीं रोकता, फिर भी चालान कैसे आता है?"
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
  const stop = m.at("रोकता", 30);
  const car = stop;
  const challan = m.at("चालान", 62);
  const phone = challan;
  const how = m.at("कैसे", 80);
  const x = heroX(f, HOOK_X0);
  if (f < phone) {
    const pose = camAt(f, [
      FIRST,
      { at: car, pos: [12, 2.0, 16], look: [-2, 2.3, 7], fov: 46 },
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
    { at: phone, pos: [0.22, 1.05, 0.34], look: [-0.04, 0.76, 0.08], fov: 40 },
    { at: how, pos: [0.1, 0.98, 0.24], look: [-0.05, 0.76, 0.08], fov: 38 },
  ], 16);
  return (
    <Home f={f} msg={k01(f, challan, 12)} buzz={k01(f, how, 4) * (1 - k01(f, challan + 26, 10))}>
      <Cam pose={pose} />
    </Home>
  );
};
export default Hook;
