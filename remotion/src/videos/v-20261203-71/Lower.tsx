// Lower: "आगे की मशीन उसे उठाती है, और खंभों पर उतार देती है।"
// Frame 0 (medium): the gantry's two trolleys lock their cables onto the span's ends; "उठाती" (wide): the span lifts
// off the transporter and the trolleys run forward with it over the gap; "खंभों": it hangs between the two piers;
// "उतार" (close): on the far pier top, the span comes down onto its bearings.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DECK, Transporter } from "../../three/daylight/viaduct";
import { Cam, camAt, drift, DROP_PIERS, DROP_TRUCK, GantryWith, k01, Site, STOP } from "./props";

const Lower: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const machine = m.at("मशीन", 6);
  const lifts = m.at("उठाती", 26);
  const piers = m.at("खंभों", 56);
  const down = m.at("उतार", 76);
  const lock = k01(f, machine - 4, 14);
  const hooked = f >= lifts;
  const run = k01(f, lifts + 10, piers - lifts);
  const gc = STOP + 40 * run;
  const drop = !hooked ? DROP_TRUCK - 1.5 + 1.5 * lock
    : DROP_TRUCK - 3 * k01(f, lifts, 12) + (DROP_PIERS - DROP_TRUCK + 3) * k01(f, down - 14, 26);
  const pose = drift(camAt(f, [
    { at: 0, pos: [-40, DECK + 11, 30], look: [-20, DECK + 7, 0], fov: 44 },
    { at: lifts, pos: [-24, DECK + 20, 88], look: [8, DECK + 2, 0], fov: 46 },
    { at: piers, pos: [20, DECK - 4, 70], look: [20, DECK - 2, 0], fov: 46 },
    { at: down, pos: [45.5, 16.2, 10.5], look: [39.6, 14.6, 2.4], fov: 44 },
  ], 18), f, 0.5);
  return (
    <Site f={f}>
      <Cam pose={pose} />
      <Transporter x={STOP} roll={0} load={!hooked} />
      <GantryWith gc={hooked ? gc : STOP} drop={drop} hold={hooked} />
    </Site>
  );
};
export default Lower;
