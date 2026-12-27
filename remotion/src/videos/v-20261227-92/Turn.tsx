// Turn: "But roots can't crack a pipe."
// "roots" the tree is ringed and its roots light up under the lawn, the red sketched crack still over the joint;
// "crack" cut close on the joint: the red crack drawn over it, a big X slams onto it and the crack wipes away;
// "pipe" pull back a little: the joint's old gap glows and drips, the root threaded through it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, Ring, Stage, Stamp, View, motion } from "../../flat/kit";
import { GY, JX, JY, JointClose, JointRoots, Roots, TX, Yard, cam, closeCut } from "./props";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const roots = m.at("roots", 8), crack = m.at("crack", 23), pipe = m.at("pipe", 32);
  const cut = closeCut(f, crack);
  const c = cam(m, [{ f: 0, z: 1.15, cx: 420, cy: 900 }], 20);
  const wipe = m.lerp([crack + 8, crack + 16], [0, 1]);
  return (
    <Stage p={p} bg="#a8dcf5">
      {cut.show ? (
        <g>
          <Alive x={540} y={860} hit={pipe}><JointClose t={f} k={0.3} tip={1} gap={0.6} drip={m.lerp([pipe, pipe + 6], [0.3, 1])} damp={0.9} flow={0.5}
            crack={1 - wipe} glow={m.lerp([pipe, pipe + 6], [0, 1])} z={cut.punch * (1 - 0.1 * m.lerp([pipe, pipe + 12], [0, 1]))} /></Alive>
          <Stamp x={560} y={640} text="X" size={140} k={m.pop(crack + 2)} hit={crack + 8} out={pipe + 4} />
        </g>
      ) : (
        <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
          <Yard t={f} waste={0.6} flow={0.2} damp={0.9}>
            <Roots glow={m.lerp([roots, roots + 6], [0, 1])} />
          </Yard>
          <Ring x={TX} y={GY - 420} r={260} ry={300} k={m.lerp([roots, roots + 10], [0, 1])} hit={roots + 4} />
          <path d={`M${JX - 60},${JY - 90} l24,26 l-16,22 l30,24 l-12,26`} fill="none" stroke="#e23b34" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
          <JointRoots t={f} k={0.4} gap={22} drip={0.4} />
        </View>
      )}
      <Flash k={cut.flash} />
    </Stage>
  );
};
export default Turn;
