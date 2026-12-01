// Roll: "काग़ज़ पर गेंद घूमती है: ऊपर स्याही लेती, नीचे छोड़ती।"
// Frame 0 (close): the cut-open tip on a sheet of paper; "काग़ज़": the paper starts moving under it; "घूमती": the ball
// turns in its socket; "ऊपर": its top side is coated blue from the tube; "नीचे" (extreme): the blue side rolls down
// onto the paper and leaves a line.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt } from "../../three/daylight/rack";
import { TS, TipStudio, k01, drift } from "./props";

const Roll: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const kagaz = m.at("काग़ज़", 2);
  const ghoomti = m.at("घूमती", 20);
  const upar = m.at("ऊपर", 40);
  const neeche = m.at("नीचे", 60);
  const travel = Math.max(0, f - kagaz) * 0.35 * (0.4 + 0.6 * k01(f, ghoomti, 10));
  const film = 0.35 + 0.65 * k01(f, upar, 12);
  const pose = drift(camAt(f, [
    { at: 0, pos: [5, 11, 36], look: [0, 8, 0], fov: 36 },
    { at: ghoomti, pos: [4, 6, 22], look: [0, TS, 0], fov: 34 },
    { at: upar, pos: [3, 10, 22], look: [0, TS + 3, 0], fov: 34 },
    { at: neeche, pos: [-11, 3.4, 19], look: [-4, 0.8, 0], fov: 34 },
  ], 16), f);
  return (
    <Freeze frame={f}>
      <TipStudio pose={pose} paper={1} travel={travel} spin={travel / TS} film={film} />
    </Freeze>
  );
};
export default Roll;
