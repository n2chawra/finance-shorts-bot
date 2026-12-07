// Hook: "नर्मदा में डूबता ये खंभा, कोई गलती नहीं है।"
// Frame 0: beside the hero well in the brown Narmada, the ring already lurching down with a burst of muddy water,
// two workers on its rim; "डूबता": a second jolt and gush, close; "गलती": pull back to the row of finished piers.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, FIRST, HookSet, River } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dub = m.at("डूबता", 24);
  const galti = m.at("गलती", 62);
  const pose = camAt(f, [
    FIRST,
    { at: dub, pos: [8, 4.2, 12], look: [0, 2.2, 0], fov: 40 },
    { at: galti, pos: [44, 24, 92], look: [-60, 6, -10], fov: 46 },
  ], 18);
  return (
    <River f={f} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={dub} at={[0, 0, 0]} amt={0.035}><HookSet f={f} second={dub} /></Punch>
    </River>
  );
};
export default Hook;
