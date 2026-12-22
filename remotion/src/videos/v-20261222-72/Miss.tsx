// Miss: "ताकि काँटा चूके, तो जेट फिर से उड़ जाए।"
// From the deck edge: "काँटा": the hook bounces on the deck; "चूके": it skips over the last cable with sparks;
// "फिर": the jet runs on at full power toward the bow; "उड़": it rotates and lifts off the deck, climbing away to try again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ArrestWire } from "../../three/daylight/carrier";
import { ArcSparks } from "../../three/daylight/freight";
import { Cam, CV, flight, Jet, k01, ride, TOUCH_X, World } from "./props";

const Miss: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const kanta = m.at("काँटा", 4);
  const chuke = m.at("चूके", 24);
  const phir = m.at("फिर", 60);
  const ud = m.at("उड़", 90);
  // touch so the hook passes the last cable on "चूके"; from then the jet is a bolter: full power, speeding up down
  // the deck, rotating on "उड़" and climbing away
  const touch = chuke - (CV.wires[2]! + 7.95 + 116) / 1.3;
  const base = flight(Math.min(f, chuke), touch, null);
  const tb = Math.max(0, f - chuke);
  const x = base.x + 1.3 * tb + 0.011 * tb * tb;
  const tu = Math.max(0, f - ud);
  const y = CV.deck + 0.015 * tu * tu + 0.05 * tu;
  const pitch = 0.03 + 0.17 * k01(f, ud - 4, 14);
  const flx = { ...base, x, y, pitch, rot: (x - TOUCH_X) / 0.36 };
  const bounce = Math.abs(Math.sin(f * 0.5)) * 0.6 * (1 - k01(f, phir, 10));
  // low on the starboard side by the hook as it skips; on "फिर" round behind and to port as it runs on; on "उड़"
  // back and up to see it lift off the deck
  const pose = ride(f, [
    { at: 0, pos: [-14, 3.2, -12], look: [-6, 0.4, 0], fov: 42 },
    { at: chuke, pos: [-15, 2.6, -10], look: [-8, 0.2, 0], fov: 42 },
    { at: phir, pos: [-26, 6.5, 18], look: [6, 1.5, 0], fov: 44 },
    { at: ud, pos: [-36, 8, 26], look: [12, 4, 0], fov: 46 },
  ], [flx.x, CV.deck, CV.laneZ], 18);
  return (
    <World f={f + 1140} look={pose.look} eye={pose.pos}>
      <Cam pose={pose} />
      {CV.wires.map((wx, i) => <ArrestWire key={i} x={wx} />)}
      <Punch f={f} hit={kanta} at={[flx.x, CV.deck, CV.laneZ]} amt={0.02}>
        <Jet fl={flx} f={f} hook={1 - 0.7 * k01(f, ud, 16)} bounce={bounce} burner={1} />
      </Punch>
      <ArcSparks at={[CV.wires[2]!, CV.deck + 0.2, CV.laneZ]} age={f - chuke} k={1} n={18} />
    </World>
  );
};
export default Miss;
