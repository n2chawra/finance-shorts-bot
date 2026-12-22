// Ship: "पर जेट का असली ब्रेक, इस जहाज़ की सबसे अजीब जगह है।" (the next jet on final over the stern, the dip to the landing area and its "?")
// "पूरा": the camera climbs to see the whole carrier, bow to stern; "जहाज़": the board on the island shows its
// length; "असली": the camera dips to the stern's landing area; "अजीब": a "?" hangs over it, the steel lines on the
// deck catching the light.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ArrestWire } from "../../three/daylight/carrier";
import { QuestionMark } from "../../three/daylight/freight";
import { Cam, camAt, CV, flight, Jet, k01, World } from "./props";


const Ship: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const jet = m.at("जेट", 6);
  const jahaz = m.at("जहाज़", 60);
  const asli = m.at("असली", 70);
  const ajeeb = m.at("अजीब", 95);
  // high off the port bow, the whole ship from bow to stern on the sea; on "जहाज़" a slow push in to the island's
  // board as it lights; on "असली" an easy dip down the deck to the stern's landing area, where the "?" rises
  const pose = camAt(f, [
    { at: 0, pos: [95, CV.deck + 58, 120], look: [-25, CV.deck, -5], fov: 46 },
    { at: jet, pos: [40, CV.deck + 46, 110], look: [-80, CV.deck, 0], fov: 46 },
    { at: asli - 8, pos: [-52, CV.deck + 20, 46], look: [-100, CV.deck + 1, CV.laneZ], fov: 44 },
  ], 34);
  return (
    <World f={f + 300} look={pose.look} eye={pose.pos}>
      <Cam pose={pose} />
      <Punch f={f} hit={ajeeb} at={[-94, CV.deck, CV.laneZ]} amt={0.01}>
        {CV.wires.map((x, i) => <ArrestWire key={i} x={x} lift={1} hot={0.4 * k01(f, ajeeb, 10)} />)}
      </Punch>
      {(() => { const fl = flight(f, jahaz + 30, 1); return <Jet fl={fl} f={f} hook={1} burner={0.6} />; })()}
      <QuestionMark at={[-94, CV.deck + 6, CV.laneZ]} k={k01(f, ajeeb, 8)} s={5} t={f} />
    </World>
  );
};
export default Ship;
