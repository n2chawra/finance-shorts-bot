// Payoff: "इसलिए हफ़्ते में {fact2} बार, {fact1} घंटे तक, बार-बार"
// The ward wall behind the chair. "इसलिए": the camera turns to the wall; "हफ़्ते": the week's calendar, three days
// tick green; "बार": the board under it lights with the visits a week; "घंटे": the clock's hands sweep round and the
// session board lights with the hours; "बार-बार": the camera pulls back to the first view, blood out and back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, FIRST, k01, Station, WallSet, World } from "./props";

type Params = { fig?: { times?: string; hours?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const so = m.at("इसलिए", 2);
  const week = m.at("हफ़्ते", 16);
  const times = m.at("बार", 34);
  const hours = m.at("घंटे", 56);
  const again = m.at("बार-बार", 80);
  const pose = camAt(f, [
    { at: 0, pos: [0.6, 1.5, 2.2], look: [-0.1, 1.2, -0.5], fov: 44 },
    { at: so, pos: [0.15, 2.0, 1.4], look: [0.05, 2.05, -1.84], fov: 44 },
    { ...FIRST, at: again },
  ], 20);
  const sweep = 4 * k01(f, hours - 4, 40);
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <Station f={f + 120} gauge={0.3} />
      {f < again + 8 && <Punch f={f} hit={times} at={[-0.35, 1.8, -1.84]} amt={0.06}>
        <Punch f={f} hit={hours} at={[0.45, 1.8, -1.84]} amt={0.06}>
          <WallSet ticks={3 * k01(f, week, 26)} hours={sweep} times={fig.times ?? ""} hrs={fig.hours ?? ""} kTimes={k01(f, times - 4, 12)} kHours={k01(f, hours - 2, 12)} clockGlow={k01(f, hours, 20)} />
        </Punch>
      </Punch>}
    </World>
  );
};
export default Payoff;
