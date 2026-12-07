// Hand: "हाथ से मज़दूर हर गन्ना काटते, पत्ते छीलते, फिर गट्ठर बाँधते हैं।"
// Cut to the next field cut by hand: a row of cutters bent over the standing cane ("हाथ"); "मज़दूर": the camera
// glides to one; "काटते": his machete swings and a stalk drops; "छीलते": close as another strips a stalk's leaves;
// "गट्ठर": a third lays a tied bundle on the pile.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bundle, CaneFarm, CaneStalk, Cutter } from "../../three/daylight/harvester";
import { DayStage } from "../../three/daylight/stage";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "./props";

const SUN: [number, number, number] = [-16, 12, 20];

const Hand: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hand = m.at("हाथ", 4);
  const man = m.at("मज़दूर", 20);
  const cut = m.at("काटते", 38);
  const strip = m.at("छीलते", 60);
  const tie = m.at("गट्ठर", 90);
  const pose = camAt(f, [
    { at: 0, pos: [9, 3.4, 10], look: [0, 1.2, -1], fov: 44 },
    { at: hand, pos: [8, 3.0, 9], look: [0, 1.1, -1], fov: 44 },
    { at: man, pos: [2.6, 1.9, 4.2], look: [0, 1.1, -0.6], fov: 42 },
    { at: cut, pos: [2.0, 1.4, 3.2], look: [0.1, 0.7, -0.8], fov: 42 },
    { at: strip, pos: [-2.0, 1.7, 2.4], look: [-3.4, 1.2, 0.2], fov: 42 },
    { at: tie, pos: [-5.2, 2.6, 5.6], look: [-6.6, 0.6, 1.6], fov: 44 },
  ], 16);
  // the first cutter chops in a rhythm; the big stroke lands on "काटते"
  const chop = f < cut ? 0.35 + 0.3 * Math.sin(f * 0.18) : Math.max(0, 1 - Math.abs(f - cut - 6) / 6);
  const down = k01(f, cut + 4, 12);
  const stripped = f > strip + 10;
  const pull = k01(f, strip, 14);
  const lay = k01(f, tie, 18);
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN} fog={{ near: 60, far: 300 }} fogColor="#e2e6e2" shadowBox={12} shadowAt={[pose.look[0], 0, 0]}>
        <Cam pose={pose} />
        <CaneFarm cutAt={1000} t={f} edge={-0.8} />
        <Cutter feet={[0, 0, -0.1]} yaw={Math.PI / 2} swing={chop} t={f} hit={cut} />
        <CaneStalk at={[0.05, 0, -1.25]} tilt={down * 1.35} len={3.0} roll={0.1} />
        <Cutter feet={[-3.4, 0, 0.3]} yaw={Math.PI / 2 - 0.4} swing={0.2 + 0.15 * Math.sin(f * 0.2)} shirt="#5d7fa3" head="#e0b23a" />
        <CaneStalk at={[-3.1 - pull * 0.3, 0.9, 0.0]} tilt={1.45} len={2.6} bare={stripped} yaw={0.4} />
        <Cutter feet={[-6.0, 0, 0.6]} yaw={Math.PI / 2 + 0.2} swing={0.3} shirt="#b06a3c" head="#3a7a52" />
        <Bundle at={[-6.6, 0, 1.6]} yaw={0.2} />
        <Bundle at={[-6.4, 0.24, 1.7]} yaw={0.05} />
        <Bundle at={[-6.5, 0.48 + (1 - lay) * 0.9, 1.65 + (1 - lay) * 0.4]} yaw={0.12} t={f} hit={tie + 18} />
        <Bundle at={[-8.2, 0, 2.2]} yaw={-0.3} />
      </DayStage>
    </Freeze>
  );
};
export default Hand;
