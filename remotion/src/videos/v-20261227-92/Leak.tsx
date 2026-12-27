// Leak: "Back then, one joint of this old clay line loosens and leaks into the soil."
// The same lawn years earlier, wide: the tree a sapling, the pipe clean, waste running freely: "back" the scene warms
// as it rewinds; "joint" ease in to the joint, a ring lights it; "clay" a CLAY tag pins on the pipe; "loosens" the joint
// slips apart; "leaks" cut close: the gap opens a finger's width and waste seeps out of it; "soil" the dark wet patch
// spreads round the joint.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, Ring, Stage, Tag, View, motion } from "../../flat/kit";
import { JX, JY, JointClose, JointRoots, Roots, Yard, cam, closeCut, sewerY } from "./props";

const Leak: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const back = m.at("back", 9), joint = m.at("joint", 36), clay = m.at("clay", 63), loosens = m.at("loosens", 83), leaks = m.at("leaks", 102), soil = m.at("soil", 120);
  const cut = closeCut(f, leaks);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 560, cy: 900 }, { f: joint, z: 1.28, cx: JX + 60, cy: JY - 120 }], 34);
  const warm = m.pulse(back + 4, 14);
  return (
    <Stage p={p} bg="#b9e4f7">
      {cut.show ? (
        <g>
          <Alive x={540} y={860} hit={soil}>
            <JointClose t={f} k={0} tip={0} gap={0.45 + 0.3 * m.lerp([leaks, leaks + 10], [0, 1])} drip={m.lerp([leaks, leaks + 6], [0.4, 1])} damp={0.2 + 0.8 * m.lerp([leaks + 4, soil + 10], [0, 1])} flow={0.8} glow={m.pulse(leaks + 4, 8)} z={cut.punch} />
          </Alive>
          <Tag x={700} y={520} w={220} h={90} text="CLAY" k={1} bg="#e0a070" />
        </g>
      ) : (
        <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
          <Yard t={f} waste={0.5} flow={0.7} damp={0} tree={0.28 + 0.04 * m.lerp([back, back + 10], [0, 1])}>
            <Roots k={0.3} />
          </Yard>
          <Alive x={JX} y={JY} hit={loosens}><JointRoots t={f} k={0} tip={0} gap={3 + 24 * m.lerp([loosens, loosens + 10], [0, 1])} drip={m.lerp([loosens + 8, loosens + 14], [0, 0.6])} /></Alive>
          <Ring x={JX} y={JY} r={95} k={m.lerp([joint, joint + 12], [0, 1])} hit={loosens} />
          <Tag x={JX + 110} y={sewerY(JX + 160) - 170} w={220} h={90} text="CLAY" k={m.pop(clay)} hit={loosens} bg="#e0a070" />
          <rect x={-700} y={-600} width={2600} height={3000} fill="#ffd27a" opacity={0.25 * warm} />
        </View>
      )}
      <Flash k={cut.flash} />
    </Stage>
  );
};
export default Leak;
