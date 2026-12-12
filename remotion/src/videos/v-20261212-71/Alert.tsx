// Alert: "उसी पल थाने और मालिक, दोनों के फ़ोन पर अलर्ट आता है।"
// The police desk again: "पल": a red streak flies in to the computer; "थाने": an alert card with a map pin slides up on
// its screen and it glows red; cut on "मालिक," to the owner's table where a phone buzzes by the tea; "अलर्ट": the alert
// slides onto the owner's phone.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bead, DESK } from "../../three/daylight/imei";
import type { V3 } from "../../three/daylight/stage";
import { camAt, Desk, Home, k01, lerp3 } from "./props";

const Alert: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const moment = m.at("पल", 4);
  const station = m.at("थाने", 16);
  const owner = m.at("मालिक,", 34);
  const alert = m.at("अलर्ट", 56);
  if (f < owner) {
    const streak = k01(f, moment, 12);
    const scr: V3 = [DESK.screen[0], DESK.screen[1], DESK.screen[2] + 0.05];
    const pose = camAt(f, [
      { at: 0, pos: [-0.5, 1.4, 1.2], look: [0.05, 1.0, -0.2], fov: 40 },
      { at: station, pos: [0.1, 1.15, 0.45], look: [DESK.screen[0], DESK.screen[1], DESK.screen[2]], fov: 38 },
    ], 12);
    return (
      <Desk f={f} pose={pose} stamped={1} typed={1} alert={k01(f, station, 12)} focus={DESK.screen}>
        <Punch f={f} hit={station} at={scr} amt={0.1}>{streak > 0 && streak < 1 && <Bead at={lerp3([-1.6, 1.75, -0.9], scr, streak)} r={0.12} color="#ff4040" />}</Punch>
      </Desk>
    );
  }
  const phone: V3 = [-0.05, 0.756, 0.08];
  const pose = camAt(f, [
    { at: owner, pos: [0.4, 1.25, 0.65], look: [-0.05, 0.78, 0.05], fov: 38 },
    { at: alert, pos: [0.05, 1.05, 0.3], look: phone, fov: 32 },
  ], 12);
  return <Home f={f} pose={pose} msg={k01(f, alert, 12)} buzz={f >= owner + 2 ? 1 - k01(f, alert + 20, 10) : 0} focus={phone} />;
};
export default Alert;
