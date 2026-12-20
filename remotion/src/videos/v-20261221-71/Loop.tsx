// Loop: "और ऊपर, पूरी हुगली बहती रहती है।"
// "ऊपर": the camera rises from the dry tunnel, a train running, through the clay and the bed; "हुगली": it lands on the
// first frame's view, the ferry crossing whole on the brown water; "बहती": the water streams on over the tunnel while
// the train runs on beneath, both where the hook's first frame has them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { MetroTrain, TunnelHalf } from "../../three/daylight/metro";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, Diorama, FIRST, ferryAt, MT } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const upar = m.at("ऊपर", 16);
  const behti = m.at("बहती", 46);
  const end = m.end;
  const pose = camAt(f, [
    { at: 0, pos: [2, -22.8, 20], look: [1, -24.6, -1], fov: 46 },
    { at: upar, pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov },
  ], Math.max(20, end - upar - 14));
  // the ferry and the train arrive where the hook's frame 0 has them
  const nose = -2 + (f - end) * 0.42;
  return (
    <Diorama f={f + 950} look={pose.look} ferryX={ferryAt(f - end)}>
      <Cam pose={pose} />
      <TunnelHalf />
      <Punch f={f} hit={behti} at={[nose, MT.axis, 0]} amt={0.02}><MetroTrain x={nose} cars={4} people /></Punch>
    </Diorama>
  );
};
export default Loop;
