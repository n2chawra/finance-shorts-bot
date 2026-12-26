// Push: "and it pushes the floor up like a lake under a boat, as hard as the water it shoves aside weighs."
// Under the full pool, the water table high: "pushes" up-arrows grow under the floor; "floor" the floor's underside
// glows where it is pushed; "lake" a framed window onto a lake swings in over the sky, a rowboat floating on it;
// "boat" an up-arrow of lake water holds its hull; "shoves" the part of the shell under the water table lights up as
// the water pushed aside, and the boat dips; "weighs" the arrows under pool and boat punch together.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { PW, PX, PY, DD, Displaced, LakePanel, UpArrows, Yard, cam } from "./props";

const Push: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hard = m.at("hard", 56), pushes = m.at("pushes", 4), floor = m.at("floor", 16), lake = m.at("lake", 30), boat = m.at("boat", 44), shoves = m.at("shoves", 70), weighs = m.at("weighs", 96);
  const c = cam(m, [{ f: 0, z: 1.2, cx: 620, cy: 1120 }, { f: floor, z: 1.0, cx: 540, cy: 900 }], 30);
  const table = PY + 120;
  return (
    <Stage p={p} bg="#8fb3c9">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Yard t={f} sky="#8fb3c9" table={table} wet={0.7} pool={{ water: 1, glowValve: 0 }}>
          <UpArrows k={m.lerp([pushes, pushes + 12], [0, 1])} big={1 + 0.3 * m.lerp([hard, hard + 10], [0, 1])} hit={weighs} />
          <rect x={PX + PW * 0.45} y={PY + DD - 8} width={PW * 0.55} height={16} fill="#fff6a8" opacity={0.7 * m.lerp([floor, floor + 8], [0, 1])} />
        </Yard>
        <Displaced table={table} k={m.lerp([shoves - 4, shoves + 8], [0, 1])} t={f} />
        <g transform={`translate(0 ${-700 * (1 - m.lerp([lake - 2, lake + 14], [0, 1])) + 14 * m.pulse(lake + 14, 6)}) rotate(${1.6 * Math.sin(f / 14)} 540 370)`}>
        <LakePanel x={170} y={150} w={740} h={440} t={f} k={m.lerp([lake - 2, lake + 4], [0, 1])} dip={14 * m.lerp([shoves, shoves + 12], [0, 1]) - 8 * m.pulse(weighs + 4, 6)} arrow={m.lerp([boat, boat + 10], [0, 1])} hit={weighs} />
        </g>
      </View>
    </Stage>
  );
};
export default Push;
