// Feed: "पर लंबा गन्ना अटकेगा, इसलिए रोलर उसे लिटाकर अंदर खींचते हैं।"
// Side-on through the glass body: a whole tall stalk standing in the mouth ("लंबा"); "अटकेगा": it jams against
// the top of the mouth and bends; "रोलर": close as the ribbed roller pairs turn; "लिटाकर": the stalk is laid flat
// between them; "खींचते": they pass it back along the throat, butt first.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CaneStalk, Harvester, HV } from "../../three/daylight/harvester";
import { Cam, k01, ride, V, World, X0 } from "./props";

const Feed: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tall = m.at("लंबा", 4);
  const jam = m.at("अटकेगा", 22);
  const roll = m.at("रोलर", 44);
  const flat = m.at("लिटाकर", 62);
  const pull = m.at("खींचते", 84);
  const hx = X0 + 26 + V * 0.25 * f;
  const pose = ride(f, [
    { at: 0, pos: [2.6, 1.8, 6.2], look: [2.2, 1.1, 0], fov: 44 },
    { at: tall, pos: [2.8, 1.9, 6.0], look: [2.6, 1.4, 0], fov: 44 },
    { at: jam, pos: [3.4, 1.6, 3.6], look: [2.9, 1.3, 0], fov: 42 },
    { at: roll, pos: [1.9, 1.2, 2.6], look: [1.8, 0.95, 0], fov: 42 },
    { at: pull, pos: [0.9, 2.0, 6.6], look: [0.9, 1.1, 0], fov: 44 },
  ], hx, 14);
  const bend = k01(f, jam, 12);
  const laid = f >= flat;
  const run = f < roll ? 0 : (f - roll) * 0.8;
  const feed = 0.55 * k01(f, flat, 16) + 0.25 * k01(f, pull, 40);
  return (
    <World f={f} look={pose.look} cutAt={hx + HV.cutX + 0.6}>
      <Cam pose={pose} />
      <Harvester x={hx} run={run + 900} t={f} hit={roll} see={1} feed={feed} stalkIn={laid} />
      {!laid && <CaneStalk at={[hx + HV.cutX - 0.1, 0.2, 0.05]} tilt={0.25 + bend * 0.5} len={3.1} roll={bend * 0.15} t={f} hit={jam} />}
    </World>
  );
};
export default Feed;
