// Payoff: "इसलिए पुल, छोटे टुकड़ों के मुक़ाबले {fact5} गुना तक तेज़ बनता है।"
// Frame 0 (wide): high above, the long viaduct runs across the fields with the gantry at its end; "छोटे" (medium): the
// camera sinks toward the gantry as the next span comes down; "गुना": the sign on the gantry lights its figure;
// "बनता" (wide): the camera glides along the viaduct as the span settles.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DECK, SiteBoard } from "../../three/daylight/viaduct";
import { Cam, camAt, drift, DROP_PIERS, GantryWith, k01, Site } from "./props";

type Params = { fig?: { faster?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const faster = (p.beat.params as Params).fig?.faster ?? "";
  const small = m.at("छोटे", 24);
  const times = m.at("गुना", 56);
  const built = m.at("बनता", 84);
  const drop = DROP_PIERS - 4 + 4 * k01(f, small - 10, built - small + 14);
  const pose = drift(camAt(f, [
    { at: 0, pos: [-220, 150, 230], look: [10, 0, 0], fov: 46 },
    { at: small, pos: [34, DECK + 16, 50], look: [60, DECK + 9, 6], fov: 46 },
    { at: built, pos: [-40, DECK + 46, 140], look: [50, DECK, 0], fov: 46 },
  ], 22), f);
  return (
    <Site f={f} builtTo={40}>
      <Cam pose={pose} />
      <GantryWith x={40} gc={60} drop={drop} />
      <SiteBoard at={[60, DECK + 10.8, 9.4]} label="UP TO" text={`${faster}x faster`} k={k01(f, times - 6, 14)} posts={false} w={10} />
    </Site>
  );
};
export default Payoff;
