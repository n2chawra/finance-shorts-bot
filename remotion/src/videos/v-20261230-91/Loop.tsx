// Loop: "And the lid starts lifting again."
// Back in the dark basement, the floor closed again, rain on the window; on "lid" the camera comes down to the lid; on
// "lifting" it starts to rise on a dome of water, spurting through its holes and welling round its rim, the framing and
// the motion landing on the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { SumpCorner, SumpLight } from "../../flat/home/sump";
import { cam } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const lid = m.at("lid", 6), lift = m.at("lifting", 26);
  const c = cam(m, [{ f: 0, z: 1.08, cx: 540, cy: 880 }, { f: lid, z: 1.46, cx: 540, cy: 1000 }], Math.max(18, m.end - lid - 2));
  const rise = m.lerp([lift, m.end], [0, 1]);
  return (
    <Stage p={p} bg="#141826">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <SumpCorner t={f + 40 - m.end} hit={lift + 40 - m.end} rain={1} lid={0.3 + 2.7 * rise} spurt={0.75 * rise} well={0.15 + 0.725 * rise} flood={0} />
        <SumpLight night={0.8} lamp={1} />
      </View>
    </Stage>
  );
};
export default Loop;
