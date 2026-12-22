// Ask: "असली ब्रेक कौन, काँटा या तेल? अगला जेट आया।" ("?" on "ब्रेक", the cable springs back on "काँटा", the next jet on "अगला", beside its wheels on "जेट")
// "अगला": the cable springs back across the deck; "जेट": the camera turns to the next jet coming in fast over the
// stern; "ब्रेक": close behind it, hook down, deck rushing up (the flash's view); "उतार": a "?" over the deck's end.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ArrestWire } from "../../three/daylight/carrier";
import { QuestionMark } from "../../three/daylight/freight";
import { Cam, camAt, CV, flight, Jet, k01, ride, World } from "./props";

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const utar = m.at("ब्रेक", 4);
  const agla = m.at("काँटा", 30);
  const jet = m.at("अगला", 60);
  const brake = m.at("जेट", 72) + 4;
  const end = m.end;
  const fl = flight(f, end + 6, 1);
  // the caught cable springs back across the deck, then on "जेट" the camera on the stern's edge turns to the next
  // jet coming straight at it; on "ब्रेक" a cut to beside its wheels, the hook's first frame, as it touches down
  const wide = camAt(f, [
    { at: 0, pos: [-84, CV.deck + 4.5, CV.laneZ + 13], look: [-96, CV.deck + 0.4, CV.laneZ - 2], fov: 42 },
    { at: jet - 4, pos: [-120, CV.deck + 3.5, CV.laneZ + 10], look: [fl.x, fl.y - 1, CV.laneZ], fov: 40 },
  ], 16);
  const near = ride(f, [{ at: brake, pos: [-16, 3.2, 9], look: [-4, 1.0, 0], fov: 40 }], [fl.x, fl.y, CV.laneZ], 14);
  const pose = f < brake ? wide : near;
  return (
    <World f={f + 1380} look={pose.look} eye={pose.pos}>
      <Cam pose={pose} />
      <Punch f={f} hit={agla} at={[CV.wires[1]!, CV.deck, CV.laneZ]} amt={0.02}>
        {CV.wires.map((x, i) => <ArrestWire key={i} x={x} lift={i === 1 ? k01(f, agla, 10) : 1} />)}
      </Punch>
      <Jet fl={fl} f={f} hook={1} burner={1} />
      <QuestionMark at={[fl.x + 10, fl.y + 5.5, CV.laneZ - 4]} k={k01(f, utar, 10)} s={4} t={f} />
    </World>
  );
};
export default Ask;
