// Ride: "फिर ये गाड़ी, बने हुए पुल पर ही, उसे आगे ढोती है।"
// Frame 0 (close): the transporter's rows of tyres turning on the deck; "बने" (medium): the camera rises above the
// parapet, the deck it drives on is the finished bridge; "पुल": down outside, the piers pass underneath one after
// another; "ढोती" (wide): ahead, the yellow gantry waits at the end of the deck.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DECK, Transporter } from "../../three/daylight/viaduct";
import { Cam, camAt, drift, DROP_TRUCK, GantryWith, Site, SPEED, STOP } from "./props";

const Ride: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const built = m.at("बने", 26);
  const bridge = m.at("पुल", 50);
  const carry = m.at("ढोती", 76);
  const tx = -200 + f * SPEED * 1.4;
  const pose = drift(camAt(f, [
    { at: 0, pos: [tx + 4, DECK + 1.6, 5.2], look: [tx - 3, DECK + 0.7, 2.2], fov: 44 },
    { at: built, pos: [tx - 6, DECK + 9, 19], look: [tx + 2, DECK + 2, 0], fov: 46 },
    { at: bridge, pos: [tx + 14, DECK - 5, 44], look: [tx - 6, DECK - 3, 0], fov: 46 },
    { at: carry, pos: [tx - 26, DECK + 14, 24], look: [tx + 70, DECK + 6, 0], fov: 46 },
  ], 18), f, 0.3);
  return (
    <Site f={f}>
      <Cam pose={pose} />
      <Transporter x={tx} roll={tx} />
      <GantryWith gc={STOP} drop={DROP_TRUCK - 2} hold={false} />
    </Site>
  );
};
export default Ride;
