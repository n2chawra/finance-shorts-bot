// Loop: "And if it sticks shut, the empty pool can float right out of the ground."
// The drained shell: "sticks" the valve's flap is jammed with grit and an X stamps over it; "empty" the last water drains;
// "float" the up-arrows grow and the shell starts to rock and lift, dirt dropping off it; "ground" the lawn tears and
// the camera lands on the hook's frame 0.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, Stage, Stamp, View, motion } from "../../flat/kit";
import { Crumbs, PY, TornLawn, UpArrows, Yard, cam, pg } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const shut = m.at("shut", 12), sticks = m.at("sticks", 4), empty = m.at("empty", 20), float = m.at("float", 34), ground = m.at("ground", 54);
  const c = cam(m, [{ f: 0, z: 1.25, cx: 800, cy: 1080 }, { f: empty, z: 1.1, cx: 620, cy: 1000 }, { f: ground, z: 1.3, cx: 600, cy: 980 }], 22);
  const lift = 40 * m.lerp([float, ground + 10], [0, 1]);
  const [vx, vy] = pg.valve;
  return (
    <Stage p={p} bg="#a8dcf5">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Yard t={f} table={PY + 140} wet={0.6} pool={{ water: 0.12 * (1 - m.lerp([empty, empty + 14], [0, 1])), lift, tilt: 2.5 * Math.sin(f / 9) * m.lerp([float, float + 10], [0, 1]), stuck: true }}>
          <UpArrows k={0.6 + 0.4 * m.lerp([float, float + 8], [0, 1])} lift={lift} hit={float} />
          <Crumbs t={f} k={0.5 * m.lerp([float, float + 10], [0, 1])} lift={lift} />
          {/* groundwater knocking at the jammed flap and getting nowhere */}
          <FlowArrow from={[vx, vy + 190 - lift]} to={[vx, vy + 50 - lift - 14 * Math.abs(Math.sin((f - sticks) / 4))]} k={m.lerp([sticks, sticks + 8], [0, 1]) * (1 - m.lerp([float, float + 8], [0, 1]))} width={34} color="#7fd0ff" hit={shut} />
        </Yard>
        <Stamp x={vx} y={vy - 60 - lift} text="X" k={m.pop(shut)} rot={8} size={80} out={ground} />
        <TornLawn k={0.3 * m.lerp([float, ground + 8], [0, 1])} />
      </View>
    </Stage>
  );
};
export default Loop;
