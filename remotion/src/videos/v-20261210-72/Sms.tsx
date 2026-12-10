// Sms: "तब चालान बनता है, और मैसेज मालिक के फ़ोन पर।"
// "चालान": the e-challan slip prints on the control-room screen; "बनता": cut to the owner's home, the phone on the
// table beside the car keys; "मैसेज": the camera pushes in; "फ़ोन": the message drops onto its screen and it buzzes.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { challanTexture, Panel } from "../../three/daylight/expressway";
import { BIG, Cam, camAt, k01, Room } from "./props";
import { Home } from "./props_home";

const Sms: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ch = m.at("चालान", 2);
  const made = m.at("बनता", 18);
  const msg = m.at("मैसेज", 40);
  const phone = m.at("फ़ोन", 62);
  if (f < made) {
    const pose = camAt(f, [{ at: 0, pos: [0.2, 1.7, 2.6], look: [1.0, 1.05, 0.0], fov: 44 }, { at: ch, pos: [-0.9, 2.3, 2.4], look: [-1.3, 2.3, -3.98], fov: 42 }], 10);
    return (
      <Room f={f} look={pose.look}>
        <Cam pose={pose} />
        <Panel at={BIG.at} w={BIG.w} h={BIG.h} tex={challanTexture(k01(f, ch, 14))} />
      </Room>
    );
  }
  const pose = camAt(f, [
    { at: made, pos: [0.6, 1.25, 0.8], look: [-0.05, 0.76, 0.05], fov: 42 },
    { at: msg, pos: [0.15, 1.04, 0.3], look: [-0.05, 0.76, 0.08], fov: 38 },
  ], 18);
  return (
    <Home f={f} msg={k01(f, phone - 4, 12)} buzz={k01(f, phone, 4) * (1 - k01(f, phone + 26, 10))}>
      <Cam pose={pose} />
      <Punch f={f} hit={phone} at={[-0.05, 0.76, 0.08]} amt={0.04}><group /></Punch>
    </Home>
  );
};
export default Sms;
