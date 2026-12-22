// Hook: "INS विक्रांत पर जेट ब्रेक से नहीं रुकता, तो रोकता कौन?"
// Frame 0 (flash-forward from the power beat): close on the jet slamming onto the deck, its exhaust at full power,
// the hook dragging toward a taut cable. On "विक्रांत": wide, the carrier's short deck on the sea with the jet on
// final; "जेट": it slams down, tyres puffing; "ब्रेक": close on the wheels spinning free, no brake smoke;
// "रोकता": it surges on toward the bow, still fast, a "?" over the deck's end.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ArrestWire } from "../../three/daylight/carrier";
import { QuestionMark } from "../../three/daylight/freight";
import { Cam, camAt, CV, flight, Jet, k01, ride, World } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const vik = m.at("विक्रांत", 18);
  const jet = m.at("जेट", 40);
  const brake = m.at("ब्रेक", 62);
  const kaun = m.at("रोकता", 88);
  if (f < vik) {
    const fl = flight(f + 40, 40, 1);
    const pose = ride(f, [{ at: 0, pos: [-16, 3.2, 9], look: [-4, 1.0, 0], fov: 40 }], [fl.x, CV.deck, CV.laneZ], 10);
    return (
      <World f={f + 700} look={pose.look} eye={pose.pos}>
        <Cam pose={pose} />
        <Jet fl={fl} f={f} burner={1} bounce={0.3 * Math.max(0, Math.sin(f * 0.9))} />
        {CV.wires.map((x, i) => <ArrestWire key={i} x={x} />)}
      </World>
    );
  }
  const fl = flight(f, jet, null);
  // wide on the carrier's short deck with the jet on final, then the jet flashes past a camera off the port quarter
  // and slams down ahead of it
  const wide = camAt(f, [
    { at: vik, pos: [-238, 46, 96], look: [-118, CV.deck + 2, 4], fov: 44 },
    { at: vik + 22, pos: [-180, 38, 30], look: [-100, CV.deck, CV.laneZ], fov: 42 },
  ], 20);
  const near = ride(f, [
    { at: brake, pos: [-2, 1.4, 9], look: [-1.5, 0.5, 0], fov: 40 },
    { at: kaun, pos: [-30, 9, 12], look: [40, 0, 0], fov: 42 },
  ], [fl.x, CV.deck, CV.laneZ], 14);
  const pose = f < brake ? wide : near;
  const puff = k01(f, jet, 4) * (1 - k01(f, jet + 10, 16));
  return (
    <World f={f} look={pose.look} eye={pose.pos}>
      <Cam pose={pose} />
      <Punch f={f} hit={jet} at={[fl.x, CV.deck, CV.laneZ]} amt={0.03}>
        <Jet fl={fl} f={f} hook={0} smoke={puff * 0.6} />
      </Punch>
      {CV.wires.map((x, i) => <ArrestWire key={i} x={x} lift={0} />)}
      <QuestionMark at={[fl.x + 24, CV.deck + 6, CV.laneZ - 1]} k={k01(f, kaun + 4, 10)} s={10} t={f} />
    </World>
  );
};
export default Hook;
