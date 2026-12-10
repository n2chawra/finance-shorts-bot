// Read: "सॉफ़्टवेयर फ़ोटो में नंबर प्लेट ढूँढता है, और अक्षर-अक्षर पढ़ता है।"
// Cut to the control room: "सॉफ़्टवेयर": the car's still lands on the big screen; "प्लेट": a box hunts over it
// and snaps onto the plate; "ढूँढता": the plate lifts out, enlarged; "पढ़ता": a box steps across it character by
// character, each turning green.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { TermPin } from "../../three/daylight/termpin";
import { Panel, stillTexture } from "../../three/daylight/expressway";
import { BIG, Cam, camAt, k01, Room } from "./props";

const Read: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sw = m.at("सॉफ़्टवेयर", 2);
  const plate = m.at("प्लेट", 30);
  const find = m.at("ढूँढता", 48);
  const read = m.at("पढ़ता", 80);
  const pose = camAt(f, [
    { at: 0, pos: [0.4, 2.2, 6.5], look: [-0.6, 1.9, -3.9], fov: 46 },
    { at: plate, pos: [-0.9, 2.35, 1.5], look: [-1.3, 2.3, -3.98], fov: 44 },
    { at: read, pos: [-0.2, 2.6, 0.6], look: [-0.25, 2.95, -3.98], fov: 40 },
  ], 18);
  const tex = stillTexture(k01(f, sw + 6, 30), k01(f, plate, 12), k01(f, find, 14), k01(f, read, 36));
  return (
    <Room f={f} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={plate} at={BIG.at} amt={0.02}>
        <Panel at={BIG.at} w={BIG.w} h={BIG.h} tex={tex} k={k01(f, sw - 2, 8)} />
      </Punch>
      <TermPin at={[BIG.at[0] - 0.5, BIG.at[1] - 0.45, BIG.at[2] + 0.05]} term="ANPR" sub="number plate reading" start={find} f={f} offset={[-1.1, -0.55, 0]} px={54} badge={0.08} />
    </Room>
  );
};
export default Read;
