// Ask: "बुलेट ट्रेन का पुल, ऐसे खोखले कुओं पर क्यों खड़ा है?"
// "बुलेट": a pale future bullet train glides over the finished spans; "पुल": the camera flows along the piers to
// the open wells; "खोखले": crane over the hero well's rim, straight down its hollow shaft; "कुओं": lift to the
// line of open wells; "खड़ा": settle wide on a finished pier standing on its capped well.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, HookSet, River } from "./props";

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bullet = m.at("बुलेट", 4);
  const pul = m.at("पुल", 26);
  const khokhle = m.at("खोखले", 48);
  const kuon = m.at("कुओं", 66);
  const khada = m.at("खड़ा", 92);
  const pose = camAt(f, [
    { at: 0, pos: [44, 24, 92], look: [-60, 6, -10], fov: 46 },
    { at: bullet, pos: [-62, 42, 58], look: [-125, 9, 0], fov: 46 },
    { at: pul, pos: [-20, 22, 66], look: [10, 4, 0], fov: 46 },
    { at: khokhle, pos: [1.5, 22, 7], look: [0, -4, 0], fov: 52 },
    { at: kuon, pos: [20, 26, 58], look: [70, 3, 0], fov: 46 },
    { at: khada, pos: [-18, 24, 78], look: [-55, 11, 0], fov: 48 },
  ], 20);
  return (
    <River f={f} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={khokhle} at={[0, 0, 0]} amt={0.035}><HookSet f={f + 400} second={-999} /></Punch>
    </River>
  );
};
export default Ask;
