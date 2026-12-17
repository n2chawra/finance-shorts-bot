// Fat: "काउंटर की मशीन हर डिब्बे की फ़ैट नापती है, जितनी फ़ैट, उतना पैसा।"
// At the society counter, seen from the farmer's side: the buffalo farmer's glass can with its thick cream band, the
// milk-testing machine turned toward him, the cashier's tray and his passbook. "काउंटर": the sample cup slides under the
// nozzle; "मशीन": the nozzle dips and sips the sample up and the screen lights; "फ़ैट": the camera eases in on the screen as
// its reading bar fills and a pin with the word lands on it; "जितनी": the bar climbs on, high and gold, and the passbook
// prints his line; "उतना": back out as the notes slide from the tray into the farmer's reaching hand.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { kick, MilkCan, MilkTester, NoteTray, Passbook, SOC } from "../../three/daylight/dairy";
import { Person } from "../../three/daylight/models";
import { TermPin } from "../../three/daylight/termpin";
import { camAt, k01, SocietyWorld } from "./props";

const YAW = 0.45;

const Fat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const counter = m.at("काउंटर", 9);
  const machine = m.at("मशीन", 25);
  const fat = m.at("फ़ैट", 52);
  const more = m.at("जितनी", 80);
  const money = m.at("उतना", 103);
  const T = SOC.tester;
  const pose = camAt(f, [
    { at: 0, pos: [2.44, 1.9, 4.26], look: [0.9, 1.2, 0.2], fov: 42 },
    { at: fat - 8, pos: [1.6, 1.5, 1.75], look: [0.95, 1.28, -0.05], fov: 38 },
    { at: money - 6, pos: [2.35, 1.92, 4.4], look: [0.75, 1.2, 0.4], fov: 42 },
  ], 36);
  const bar = 0.4 * k01(f, fat, 14) + 0.5 * k01(f, more, 16);
  const hand = k01(f, money, 16);
  return (
    <SocietyWorld f={f} pose={pose} boardText="अमूल" focus={f < fat || f > money ? [1.3, 1.2, 0.3] : [0.95, 1.3, -0.1]}>
      <MilkTester at={T} title="MILK TEST" word="फ़ैट" k={k01(f, machine, 8)} bar={bar} sip={k01(f, counter, 6) * 0.2 + k01(f, machine, 20) * 0.8} hit={kick(f, fat, 14) + kick(f, more, 14)} yaw={YAW} barH={0.05} />
      <MilkCan at={[0.3, 1.05, 0.15]} s={0.75} see={1} cream={0.24} milk={0.7} hit={kick(f, counter, 12)} />
      <Passbook at={[1.5, 1.06, 0.25]} line={k01(f, more, 14)} yaw={-0.3} />
      <NoteTray at={[1.05, 1.08, 0.2]} pay={k01(f, money, 18)} />
      <Person feet={[0.15, 0, 1.05]} yaw={0.95} shirt="#c9563a" lean={0.08 + 0.12 * hand}
        hands={[[0.45 + 0.5 * hand, 1.12, 0.7 - 0.05 * hand], [0.3, 0.95, 1.2]]} />
      <TermPin at={[T[0] + 0.22, T[1] + 0.35, T[2] + 0.2]} term="फ़ैट" sub="FAT" start={fat} offset={[0.2, 0.22, 0]} f={f} />
    </SocietyWorld>
  );
};
export default Fat;
