// Hook: "चोर ने SIM नाली में फेंकी, फिर भी फ़ोन कैसे पकड़ा गया?"
// The wet night lane: on "चोर" the thief pops the stolen phone's SIM tray; "SIM": the SIM lifts out of the tray;
// "फेंकी,": it flies in an arc into the drain and splashes; "फ़ोन": the camera pulls back to the phone in his hands;
// "कैसे?": push in on the phone as its screen flickers.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { LANE, Phone, SimCard } from "../../three/daylight/imei";
import type { V3 } from "../../three/daylight/stage";
import { arc, camAt, FIRST, k01, Lane, PHONE_AT, Thief } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const thief = m.at("चोर", 4);
  const sim = m.at("SIM", 16);
  const thrown = m.at("फेंकी,", 34);
  const phone = m.at("फ़ोन", 50);
  const how = m.at("पकड़ा", 70);
  const tray = k01(f, thief, 10);
  const lift = k01(f, sim, 10);
  const fly = k01(f, thrown, 14);
  const trayTip: V3 = [PHONE_AT[0] + 0.09, PHONE_AT[1] + 0.063, PHONE_AT[2] + 0.003];
  const held: V3 = [trayTip[0] + 0.02, trayTip[1] + 0.03, trayTip[2] + 0.02];
  const simAt: V3 = f < thrown ? [trayTip[0] + (held[0] - trayTip[0]) * lift, trayTip[1] + (held[1] - trayTip[1]) * lift, trayTip[2] + (held[2] - trayTip[2]) * lift] : arc(held, LANE.splash, fly, 0.35);
  const flicker = f > how ? 0.75 + 0.25 * Math.sin((f - how) * 1.3) : 1;
  const pose = camAt(f, [
    FIRST,
    { at: sim, pos: [0.32, 1.22, 0.72], look: [0.1, 1.13, 0.25], fov: 34 },
    { at: thrown + 4, pos: [0.75, 1.25, 1.75], look: [0.35, 0.55, 0.5], fov: 40 },
    { at: phone, pos: [0.45, 1.3, 1.3], look: [0.1, 0.95, 0.3], fov: 38 },
    { at: how, pos: [0.16, 1.2, 0.75], look: [0.06, 1.1, 0.25], fov: 34 },
  ], 14);
  return (
    <Lane f={f} pose={pose} ripple={f >= thrown + 14 ? f - thrown - 14 : -1} focus={f > how ? PHONE_AT : null}>
      <Thief hold={PHONE_AT} />
      <Punch f={f} hit={how} at={PHONE_AT} amt={0.08}><Phone at={PHONE_AT} s={1.4} rot={[0, -0.15, 0]} tray={f < thrown + 30 ? tray : Math.max(0, 1 - k01(f, thrown + 30, 10))} sim={f < sim ? "#e8e4dc" : null} screen={flicker} /></Punch>
      {f >= sim && fly < 1 && <SimCard at={simAt} rot={[fly * 9, fly * 6, 0.3]} s={2.2} />}
      {fly >= 1 && <SimCard at={[LANE.splash[0], LANE.splash[1] + 0.006, LANE.splash[2]]} rot={[-Math.PI / 2, 0, 0.6]} s={2.2} />}
    </Lane>
  );
};
export default Hook;
