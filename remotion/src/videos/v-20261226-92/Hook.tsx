// Hook: "Empty swimming pools can float."
// Frame 0: the drained concrete shell already lifting out of the torn lawn, clods of wet dirt dropping off its underside,
// groundwater arrows pushing under its floor. "pools" the shell rocks; "empty" an EMPTY sign drops onto the coping;
// "float" the up-arrows punch and the shell heaves higher, lawn chunks flipping off its edges.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { Crumbs, EmptyFloor, SwimRing, PW, PX, PY, TornLawn, UpArrows, Query, Yard, cam } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const empty = m.at("empty", 1), pools = m.at("pools", 10), float = m.at("float", 30);
  const c = cam(m, [{ f: 0, z: 1.3, cx: 600, cy: 980 }, { f: float, z: 1.12, cx: 560, cy: 900 }], 22);
  // already rising at frame 0, then a heave on "float" (anticipation dip, overshoot, settle)
  const heave = m.lerp([float - 4, float], [0, -1]) * 10 + 110 * m.lerp([float, float + 18], [0, 1]) - 12 * m.pulse(float + 18, 10);
  const lift = 165 + 0.75 * f + heave + 4 * Math.sin(f / 8);
  const tilt = (1.2 + 2.2 * m.lerp([pools, pools + 6], [0, 1])) * Math.sin((f + 6) / 9);
  return (
    <Stage p={p} bg="#a8dcf5">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Yard t={f} table={PY + 140} wet={0.7} pool={{ water: 0, lift, tilt, plaster: "#d3ecf5", children: <g><EmptyFloor t={f} /><SwimRing t={f} tilt={tilt} /></g> }}>
          <UpArrows k={m.lerp([0, float + 8], [0.6, 1])} big={1 + 0.35 * m.lerp([float, float + 12], [0, 1])} lift={lift} hit={float} />
          <Crumbs t={f} k={0.5 + 0.5 * m.lerp([float, float + 10], [0, 1])} lift={lift} />
        </Yard>
        <TornLawn k={0.3 + 0.7 * m.lerp([float, float + 16], [0, 1])} />
        <Sign x={PX + PW - 230} y={PY - 30 - lift} text="EMPTY" w={260} h={104} pole={120} k={m.pop(empty)} hit={float} />
        <Query k={1} t={f} lift={lift} />
      </View>
    </Stage>
  );
};
export default Hook;
