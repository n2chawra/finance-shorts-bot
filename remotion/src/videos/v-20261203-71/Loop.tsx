// Loop: "और अगला टुकड़ा, फिर उसी पुल पर चल पड़ा…"
// Frame 0 (wide): down on the deck, the transporter rolls in again with the next span; "टुकड़ा": the camera drops low
// beside its wheels; "उसी" (medium): the span passes along the deck it will extend; "चल": it settles on the hook's
// first view, the gantry ahead.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DECK, Transporter } from "../../three/daylight/viaduct";
import { Cam, camAt, drift, DROP_TRUCK, GantryWith, HOOK0, Site, SPEED, STOP, TX0 } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const piece = m.at("टुकड़ा", 20);
  const same = m.at("उसी", 44);
  const go = m.at("चल", 62);
  const tx = TX0 - (m.end - f) * SPEED;
  const pose = drift(camAt(f, [
    { at: 0, pos: [-150, DECK + 26, 70], look: [-120, DECK, 0], fov: 46 },
    { at: piece, pos: [tx + 14, DECK + 2.5, 14], look: [tx, DECK + 2, 0], fov: 44 },
    { at: same, pos: [-60, DECK + 6, 18], look: [tx, DECK + 4, 0], fov: 44 },
    { ...HOOK0, at: go },
  ], 20), f, 0);
  return (
    <Site f={f}>
      <Cam pose={pose} />
      <Transporter x={tx} roll={tx} />
      <GantryWith gc={STOP + 34} drop={DROP_TRUCK - 2} hold={false} />
    </Site>
  );
};
export default Loop;
