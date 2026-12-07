// Hook: "बुलेट ट्रेन का पुल, ये चलती मशीन कैसे बनाती है?"
// Frame 0 (medium): low beside the finished deck, the blue transporter rolls toward the camera with a whole grey span;
// "पुल": the camera slides along the span; "चलती": it rises to the yellow gantry, whose trolleys run back to meet the
// load; "मशीन": across to its front leg on the next pier over the empty gap; "बनाती" (wide): the whole machine over the fields.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DECK, Transporter } from "../../three/daylight/viaduct";
import { Cam, camAt, drift, DROP_TRUCK, GantryWith, HOOK0, k01, Site, SPEED, STOP, TX0 } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bridge = m.at("पुल", 20);
  const walks = m.at("चलती", 40);
  const machine = m.at("मशीन", 58);
  const builds = m.at("बनाती", 80);
  const tx = TX0 + f * SPEED;
  const back = k01(f, walks - 6, 36);
  const gc = STOP + 34 * (1 - back);
  const pose = drift(camAt(f, [
    HOOK0,
    { at: bridge, pos: [tx + 30, DECK + 4.5, 16], look: [tx - 6, DECK + 4.5, 0], fov: 44 },
    { at: walks, pos: [-44, DECK + 13, 26], look: [-6, DECK + 13, 0], fov: 46 },
    { at: machine, pos: [16, DECK + 6, 34], look: [40, DECK - 1, 0], fov: 46 },
    { at: builds, pos: [-70, DECK + 34, 110], look: [-4, DECK, 0], fov: 46 },
  ], 18), f);
  return (
    <Site f={f}>
      <Cam pose={pose} />
      <Transporter x={tx} roll={f * SPEED} />
      <GantryWith gc={gc} drop={DROP_TRUCK - 2} hold={false} />
    </Site>
  );
};
export default Hook;
