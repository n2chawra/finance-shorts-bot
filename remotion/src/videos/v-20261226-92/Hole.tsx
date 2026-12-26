// Hole: "So why the hole?"
// The shell back in place, empty: "why" the camera pushes onto the deep-end floor and the ? hops; "hole" a ring is drawn
// round the small valve and its flap rattles.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, View, motion } from "../../flat/kit";
import { EmptyFloor, PY, Query, Yard, cam, pg } from "./props";

const Hole: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const why = m.at("why", 4), hole = m.at("hole", 14);
  const c = cam(m, [{ f: 0, z: 1.1, cx: 660, cy: 1000 }, { f: why, z: 1.3, cx: 820, cy: 1110 }]);
  const [vx, vy] = pg.valve;
  return (
    <Stage p={p} bg="#a8dcf5">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Yard t={f} table={PY + 120} wet={0.6} pool={{ water: 0.05, valve: 0.06 * Math.max(0, Math.sin((f - hole) / 2)) * m.lerp([hole, hole + 4], [0, 1]), glowValve: m.lerp([hole, hole + 6], [0, 1]), plaster: "#d3ecf5", children: <EmptyFloor t={f} /> }} />
        {/* a dashed pointer from the ? down to the hole */}
        <path d={`M${vx - 40},${vy - 120} Q${vx - 10},${vy - 70} ${vx},${vy - 40}`} pathLength={1} fill="none" stroke="#ffd84a" strokeWidth={10} strokeLinecap="round" strokeDasharray={`${m.lerp([why, hole + 2], [0, 1])} 2`} />
        <Ring x={vx} y={vy - 4} r={100} ry={60} k={m.lerp([hole, hole + 10], [0, 1])} color="#ffd84a" hit={hole + 12} />
        <Query k={1 + 0.2 * m.pulse(why + 4, 6)} t={f} />
      </View>
    </Stage>
  );
};
export default Hole;
