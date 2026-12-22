// Power: "पर उतरते ही, पायलट इंजन पूरा तेज़ क्यों करता है?"
// Back on deck, the next jet: "उतरते": it touches down; "पायलट": close on the cockpit, the pilot pushing forward;
// "इंजन": the nozzle flares orange; "तेज़": the exhaust roars back across the deck.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ArrestWire } from "../../three/daylight/carrier";
import { Glow } from "../../three/daylight/ejection";
import { Cam, CV, flight, Jet, k01, ride, World } from "./props";

const Power: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const utar = m.at("उतरते", 4);
  const pilot = m.at("पायलट", 30);
  const engine = m.at("इंजन", 50);
  const tez = m.at("तेज़", 70);
  const fl = flight(f, utar, 1);
  const burner = 0.3 + 0.7 * k01(f, engine, 8);
  const pose = ride(f, [
    { at: 0, pos: [-16, 4.5, 14], look: [-2, 1.5, 0], fov: 42 },
    { at: pilot, pos: [6.5, 3.4, 2.8], look: [3.0, 2.1, 0], fov: 34 },
    { at: engine, pos: [-12, 3.2, 9], look: [-6.5, 1.4, 0], fov: 40 },
    { at: tez, pos: [-30, 6, 16], look: [-8, 1.5, 0], fov: 42 },
  ], [fl.x, CV.deck, CV.laneZ], 14);
  return (
    <World f={f + 1020} look={pose.look} eye={pose.pos}>
      <Cam pose={pose} />
      <Punch f={f} hit={utar} at={[fl.x, CV.deck, CV.laneZ]} amt={0.03}>
        <Jet fl={fl} f={f} hook={1} burner={burner} />
      </Punch>
      {CV.wires.map((x, i) => <ArrestWire key={i} x={x} />)}
      {f > tez && Array.from({ length: 7 }, (_, i) => (
        <Glow key={i} at={[fl.x - 8 - i * 2.6, fl.y + 1.4 + i * 0.05, CV.laneZ]} s={1.6 + i * 0.6} color={i < 2 ? "#ffb55a" : "#d9d2c4"} o={0.5 * k01(f, tez, 8) * (1 - i / 8)} />
      ))}
    </World>
  );
};
export default Power;
