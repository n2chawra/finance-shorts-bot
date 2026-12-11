// Turn: "नली ज़रा सी चौड़ी हुई, और बहाव कई गुना।"
// "नली": the blue and orange tubes split open lengthwise, saline beads flowing in each; "चौड़ी": a width bar on each
// shows the orange only a little wider; "बहाव": the beads in the orange rush through in a flood while the blue crawl.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { CANNULA, CutTubes } from "../../three/daylight/cannula";
import { Cam, camAt, k01, Section } from "./props";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tube = m.at("नली", 2);
  const wide = m.at("चौड़ी", 24);
  const flow = m.at("बहाव", 44);
  const open = k01(f, tube, 12);
  const rush = k01(f, flow, 10);
  // r^4: the orange (radius 1.6x) carries about 6.5x the blue
  const vb = 0.004;
  const vo = vb * (1 + 5.5 * rush);
  const pose = camAt(f, [
    { at: 0, pos: [0.25, 0.4, 1.15], look: [0, 0, 0], fov: 42 },
    { at: wide, pos: [-0.75, 0.3, 1.0], look: [-0.55, 0, 0], fov: 42 },
    { at: flow, pos: [0.4, 0.5, 1.4], look: [0.1, 0, 0], fov: 44 },
  ], 16);
  return (
    <Section f={f} focus={[0, 0, 0]}>
      <Cam pose={pose} />
      <Punch f={f} hit={flow} at={[0, 0, -0.35]} amt={0.06}>
        <CutTubes at={[0, 0, 0]} t={f} r={[0.1, 0.16]} colors={[CANNULA.blue, CANNULA.orange]} v={[vb, vo * (f > flow ? 1 : 1)]} open={open} bars={k01(f, wide, 12)} n={[18, 18 + Math.round(50 * rush)]} />
      </Punch>
    </Section>
  );
};
export default Turn;
