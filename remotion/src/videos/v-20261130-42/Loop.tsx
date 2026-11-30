// Loop: "Because from the road,"
// The bridge whole again in the rain, the flood under it ("Because"); cars with their headlights cross it and the camera
// settles on the hook's first framing ("road"), so the replay begins on the same picture.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { direct } from "../../three/index";
import { ROAD_DIR, ROAD_LOOK, RoadView } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const keys = direct({}, [
    { at: 0, move: "push", look: ROAD_LOOK, dir: ROAD_DIR, from: 15, to: 13, dur: Math.max(10, m.end), fov: 42 },
  ]);
  // the cars arrive where the hook's first frame has them
  return <RoadView f={f} carX={-7 - (m.end - f) * 0.04} keys={keys} />;
};
export default Loop;
