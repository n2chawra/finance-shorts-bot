// Load: "इसकी पीठ पर पुल का पूरा टुकड़ा है, {fact2} टन का।"
// Frame 0 (wide): the transporter rolls in under the gantry and stops, a worker in an orange vest waving it in;
// "पूरा" (medium): the camera runs along the whole span; "टुकड़ा" (close): the weight stencil paints on its side;
// "टन": the gantry's cables come down onto the span's lugs.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DECK, Transporter, Worker } from "../../three/daylight/viaduct";
import { Cam, camAt, drift, DROP_TRUCK, GantryWith, k01, ON_TRUCK, Site, STOP } from "./props";

type Params = { fig?: { weight?: string } };

const Load: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const weight = (p.beat.params as Params).fig?.weight ?? "";
  const back = m.at("पीठ", 10);
  const whole = m.at("पूरा", 34);
  const piece = m.at("टुकड़ा", 52);
  const ton = m.at("टन", 80);
  const roll = k01(f, 0, back + 24);
  const tx = -64 + (STOP + 64) * roll;
  const drop = DROP_TRUCK - 2 + 2 * k01(f, ton - 6, 22);
  const sy = ON_TRUCK + 1.45;
  const pose = drift(camAt(f, [
    { at: 0, pos: [-70, DECK + 16, 48], look: [-34, DECK + 3, 0], fov: 44 },
    { at: whole, pos: [-46, DECK + 4.5, 17], look: [-30, DECK + 4, 0], fov: 44 },
    { at: piece, pos: [-20, DECK + 2.2, 23], look: [-20, sy, 2.8], fov: 44 },
    { at: ton, pos: [-28, DECK + 5, 19], look: [-20, DECK + 8.5, 0], fov: 46 },
  ], 16), f, 0.2);
  return (
    <Site f={f}>
      <Cam pose={pose} />
      <Transporter x={tx} roll={tx} stencil={{ label: "ONE PIECE · WEIGHT", text: `${weight} t`, k: k01(f, piece - 4, 16) }} />
      <GantryWith gc={STOP} drop={drop} hold={false} />
      <Worker feet={[-1, DECK, 4.4]} yaw={Math.PI} wave={0.5 + 0.5 * Math.sin(f * 0.25)} />
    </Site>
  );
};
export default Load;
