// Loop: "Empty, in soaked ground, the tank starts climbing again."
// The back yard, calm again, wide: "Empty" the lid lies level in the wet lawn, rain easing; "ground" water wells up round
// its rim; "climbing" the camera comes in on it and the lid tips up as the box under it starts to rise: the hook's shot.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { FloorWater } from "../../flat/home/effects";
import { Gush } from "../../flat/home/septic";
import { SoakedYard, TANK, cam } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const em = m.at("empty", 11), gr = m.at("ground", 34), cl = m.at("climbing", 66);
  const well = m.lerp([gr - 2, gr + 14], [0, 1]);
  const lid = m.lerp([cl, cl + 10], [0, 1]) * (0.75 + 0.25 * Math.sin(f / 3));
  const lift = m.lerp([cl + 2, m.end], [0, 34], (x) => x * x) + 2 * Math.sin(f / 4) * m.lerp([cl, cl + 6], [0, 1]);
  const sod = m.lerp([cl + 14, m.end], [1, 0.55]);
  const jet = m.lerp([gr, gr + 10], [0, 0.35]) + m.lerp([cl - 2, cl + 8], [0, 0.5]);
  const lidX = TANK.x - TANK.w * 0.26, lidY = TANK.y - 22;
  const c = cam(m, [{ f: 0, z: 1.0, cx: 540, cy: 1040 }, { f: em, z: 1.02, cx: 480, cy: 1080 }, { f: cl, z: 1.18, cx: 300, cy: 1180 }], 24);
  return (
    <Stage p={p} bg="#8e9aab">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <SoakedYard t={f} rain={m.lerp([0, em + 20], [0.45, 0.25])} tank={{ lift, sod, lid, well, open: 0 }}
          over={<Gush x={lidX} y={lidY - 6 - lift} k={jet} t={f} spread={90} drop={30} up={70} color="#8fa7a8" />}
          under={<Alive x={TANK.x - TANK.w * 0.26} y={TANK.y} hit={gr}><FloorWater x={TANK.x - TANK.w * 0.26} y={TANK.y - 14} rx={140} ry={40} k={well} t={f} seed="l-well" color="#6f8fa0" /></Alive>} />
      </View>
    </Stage>
  );
};
export default Loop;
