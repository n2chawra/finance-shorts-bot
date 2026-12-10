// Gantry: "मुंबई-पुणे एक्सप्रेसवे पर, {fact3} ऐसे गेट हैं।"
// "मुंबई-पुणे": the camera rises toward the gantry as cars stream under; "एक्सप्रेसवे": its green sign lights;
// "लोहे": higher, more gantries stand along the ghat; "गेट": the board on the near leg lights with the count and
// the cameras tilt down to the lanes.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Car, EXP } from "../../three/daylight/expressway";
import { Cam, camAt, heroX, k01, Road, Traffic } from "./props";

type Params = { fig?: { gantries?: string } };

const Gantry: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const n = (p.beat.params as Params).fig?.gantries ?? "";
  const city = m.at("मुंबई-पुणे", 4);
  const exp = m.at("एक्सप्रेसवे", 20);
  const iron = exp;
  const such = m.at("ऐसे", 48);
  const gate = m.at("गेट", 62);
  const t = f + 140;
  const pose = camAt(f, [
    { at: 0, pos: [12, 2.4, 16], look: [2, 2.6, 6], fov: 46 },
    { at: city, pos: [16, 5.5, 20], look: [0, 5.2, 4], fov: 44 },
    { at: iron, pos: [30, 14, 26], look: [-60, 4, 0], fov: 44 },
    { at: such, pos: [9, 4.2, 22], look: [0.6, 3.6, 11], fov: 44 },
  ], 22);
  return (
    <Road f={f} look={pose.look} gantry={{ x: 0, tilt: 0.35 + 0.2 * k01(f, gate, 14), sign: 0.4 + 0.6 * k01(f, exp, 10), board: k01(f, such - 4, 12), label: "CAMERA GANTRIES ON THIS EXPRESSWAY", text: n }}>
      <Cam pose={pose} />
      <Traffic t={t} />
      <Punch f={f} hit={gate} at={[0, 0, 13]} amt={0.03}><Car x={heroX(t, -90) - 140} z={EXP.hz} roll={0.8 * t} /></Punch>
    </Road>
  );
};
export default Gantry;
