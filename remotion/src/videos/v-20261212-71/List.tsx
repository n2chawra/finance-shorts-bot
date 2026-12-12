// List: "शिकायत होते ही, ये IMEI एक ब्लॉक लिस्ट में चढ़ जाता है।"
// The police station desk: "शिकायत": the stamp slams on the complaint form; "IMEI": the digit line flies off the form
// into the computer and types in; cut on "ब्लॉक" to the server room, the list scrolling on the big screen; "लिस्ट":
// the rows slow; "चढ़": the phone's row lands red with a lock.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DESK, DigitLine, SERVER } from "../../three/daylight/imei";
import type { V3 } from "../../three/daylight/stage";
import { camAt, Desk, k01, lerp3, Servers } from "./props";

const List: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const complaint = m.at("शिकायत", 2);
  const imei = m.at("IMEI", 22);
  const block = m.at("ब्लॉक", 40);
  const list = m.at("लिस्ट", 52);
  const up = m.at("चढ़", 64);
  if (f < block) {
    const down = f < complaint ? 0 : f < complaint + 5 ? k01(f, complaint, 5) : 1 - k01(f, complaint + 9, 8);
    const fly = k01(f, imei, 12);
    const from: V3 = [DESK.form[0], DESK.form[1] + 0.03, DESK.form[2]];
    const to: V3 = [DESK.screen[0], DESK.screen[1], DESK.screen[2] + 0.05];
    const pose = camAt(f, [
      { at: 0, pos: [0.45, 1.35, 0.95], look: [0.12, 0.8, 0.05], fov: 38 },
      { at: imei, pos: [0.35, 1.25, 0.85], look: [0.08, 0.95, -0.15], fov: 38 },
    ], 14);
    return (
      <Desk f={f} pose={pose} stamp={down} stamped={k01(f, complaint + 3, 4)} typed={k01(f, imei + 12, 14)} focus={f < imei ? DESK.form : DESK.screen}>
        <Punch f={f} hit={imei} at={to} amt={0.1}>{fly > 0 && fly < 1 && <DigitLine at={lerp3(from, to, fly)} w={0.32 - 0.1 * fly} />}</Punch>
      </Desk>
    );
  }
  const scroll = (f - block) / 30 * (1 - 0.8 * k01(f, list, 12));
  const pose = camAt(f, [
    { at: block, pos: [0.9, 1.5, 2.4], look: [-0.3, 1.2, -1.8], fov: 52 },
    { at: up, pos: [1.0, 1.4, 1.2], look: [SERVER.screen[0] - 0.2, SERVER.screen[1] - 0.2, SERVER.screen[2]], fov: 50 },
  ], 14);
  const land = k01(f, up - 8, 10);
  return (
    <Servers f={f} pose={pose} scroll={scroll} lock={k01(f, up, 8)}>
      {land > 0 && land < 1 && <DigitLine at={lerp3([0.4, 1.3, 0.8], [SERVER.screen[0], SERVER.screen[1] - 0.1, SERVER.screen[2] + 0.1], land)} w={1.2} color="#ff6b6b" />}
    </Servers>
  );
};
export default List;
