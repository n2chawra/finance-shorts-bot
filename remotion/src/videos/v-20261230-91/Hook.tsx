// Hook: "This hole in the basement floor is meant to flood"
// Frame 0, close: the round lid in a dark basement floor is already bobbing, water spurting up through its holes and
// welling round its rim into a wet ring on the concrete, rain on the high pane of glass. On "hole" the lid jolts up and a ring of
// water splashes off it; on "basement" the camera eases back to show the whole corner (heater, shelves, the white pipe);
// on "flood" the floor peels back on the pit and the camera sinks into it, water pouring in from the drain tile.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { SumpCorner, SumpLight } from "../../flat/home/sump";
import { cam } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hole = m.at("hole", 6), base = m.at("basement", 30), flood = m.at("flood", 80);
  const peel = m.lerp([flood, flood + 22], [0, 1]);
  const c = cam(m, [{ f: 0, z: 1.46, cx: 540, cy: 1000 }, { f: base, z: 1.1, cx: 540, cy: 880 }, { f: flood, z: 1.24, cx: 540, cy: 1020 }], 26);
  const level = 0.4 + 0.14 * m.lerp([flood, m.end], [0, 1]);
  const surge = m.lerp([hole, hole + 8], [0.75, 1]);
  return (
    <Stage p={p} bg="#141826">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy + 8 * m.pulse(hole + 2, 4)}>
        <SumpCorner t={f + 40} rain={1} hit={hole + 40} lid={4 * surge} spurt={surge} well={0.5 + 0.5 * surge} flood={0}
          peel={peel} pit={{ t: f, level, inflow: m.lerp([flood + 6, flood + 18], [0.3, 1]) }} />
        <SumpLight night={0.8} lamp={1} open={peel} />
      </View>
    </Stage>
  );
};
export default Hook;
