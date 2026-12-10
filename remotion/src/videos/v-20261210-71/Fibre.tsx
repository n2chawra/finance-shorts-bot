// Fibre: "हर धागा अंदर से खोखला है, और खून इनके अंदर बहता है।"
// Inside the dialyzer, magnified. "हर": the view dives into the bundle, threads big across the frame; "खोखला": the
// nearest thread splits open lengthwise, a hollow tube; "खून": red cells pour into it from the left; "बहता": the
// camera goes close as the cells stream along inside it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Cells, FibreBundle } from "../../three/daylight/dialysis";
import { Cam, camAt, k01, Macro } from "./props";

const Fibre: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const each = m.at("हर", 2);
  const hollow = m.at("खोखला", 24);
  const blood = m.at("खून", 46);
  const flow = m.at("बहता", 72);
  const pose = camAt(f, [
    { at: 0, pos: [-11, 4.5, 10], look: [2, 0, -1], fov: 44 },
    { at: each, pos: [-8, 2.8, 7], look: [2.5, -0.1, -0.6], fov: 44 },
    { at: hollow, pos: [-6, 2.0, 5.0], look: [3, -0.2, -0.4], fov: 44 },
    { at: flow, pos: [-3.5, 1.5, 3.2], look: [4, -0.3, -0.5], fov: 42 },
  ], 20);
  return (
    <Macro f={f}>
      <Cam pose={pose} />
      <Punch f={f} hit={hollow} at={[0, 0, 0]} amt={0.03}>
        <FibreBundle open={k01(f, hollow, 18)} f={f} />
      </Punch>
      <Cells f={f} k={k01(f, blood, 30)} />
    </Macro>
  );
};
export default Fibre;
