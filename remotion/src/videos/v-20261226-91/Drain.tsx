// Drain: "So where does it go? Downhill, under your floor,"
// Close on the upstairs bathroom of a two-story house cut open: "where" the water leaves the small toilet's outlet;
// "floor" the camera pulls back to the whole house, the floor joists opening under the bathroom; "downhill" the drain
// pipe fills along its slope to the stack, a SLOPES DOWN tag tipping onto it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Tag, View, motion } from "../../flat/kit";
import { Chevrons, DRAIN, HouseScene, STACK, smallT, cam } from "./props";

const Drain: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const where = m.at("where", 4), floor = m.at("floor", 46), downhill = m.at("downhill", 30);
  const c = cam(m, [{ f: 0, z: 1.3, cx: 320, cy: 860 }, { f: downhill - 14, z: 1.0, cx: 540, cy: 880 }], 44);
  const drain = 0.1 + 0.9 * m.lerp([where, downhill + 20], [0, 1]);
  return (
    <Stage p={p} bg="#9fd3f0">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <HouseScene t={f} drain={drain} stack={0.45 * m.lerp([downhill + 6, m.end], [0, 1])} flow={2} drainGlow={m.lerp([downhill, downhill + 8], [0, 1])}
          floorOpen={m.lerp([floor - 6, floor + 6], [0.3, 1])} person={{ x: 300, walk: m.lerp([where + 6, m.end], [0, 1], (x) => x) }} />
        <Chevrons pts={DRAIN} k={drain} t={f} speed={0.9} n={3} size={30} />
        <Chevrons pts={STACK} k={0.45 * m.lerp([downhill + 6, m.end], [0, 1])} t={f} speed={0.5} n={4} size={34} />
        <Tag x={(DRAIN[1]![0] + DRAIN[2]![0]) / 2 + 20} y={DRAIN[2]![1] + 90} w={330} h={88} text="SLOPES DOWN" rot={4} k={m.pop(downhill)} hit={floor} bg="#ffd84a" />
        <Tag x={smallT.outlet[0] - 30} y={smallT.P(0, 3.2)[1] - 70} w={220} h={84} text="FLUSH" k={m.pop(where)} out={floor} bg="#ffffff" />
      </View>
    </Stage>
  );
};
export default Drain;
