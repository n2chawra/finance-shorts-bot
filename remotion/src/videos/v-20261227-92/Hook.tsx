// Hook: "Tree roots are growing inside this house's toilet pipe."
// Frame 0: close on the clay sewer joint cut open, hairy roots already pouring in through the gap and spreading, the
// waste running past them. "Tree" a light runs down the feeder root from the tree into the gap; "roots" more strands
// push in; "growing" the bundle thickens toward edge to edge, slowly pushing in; "toilet" cut (flash) to the house:
// the toilet ringed and a light runs from it down the drain line and along the sewer to the joint; "pipe" the waste in
// the pipe slows against the roots.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, Ring, Stage, Tag, View, motion } from "../../flat/kit";
import { GY, JX, JY, JointClose, JointRoots, Roots, S0, Yard, cam, closeCut, sewerY } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tree = m.at("tree", 12), roots = m.at("roots", 28), growing = m.at("growing", 38), toilet = m.at("toilet", 88), pipe = m.at("pipe", 96);
  const cut = closeCut(f, 0, toilet, false);
  const k = 0.32 + 0.2 * m.lerp([0, roots + 6], [0, 1]) + 0.3 * m.lerp([growing, toilet], [0, 1]);
  const c = cam(m, [{ f: toilet, z: 1.18, cx: 700, cy: 1010 }, { f: pipe, z: 1.22, cx: 660, cy: 1060 }], 30);
  const run = `M860,${GY + 30} L860,${S0 - 40} L610,${sewerY(610)} L${JX},${JY}`;
  const light = m.lerp([toilet + 2, pipe + 14], [0, 1]);
  return (
    <Stage p={p} bg="#8a6040">
      {cut.show ? (
        <JointClose t={f} k={k} tip={1} gap={0.55} drip={0.7} damp={0.85} flow={0.8} lit={m.lerp([tree, tree + 22], [0, 1])}
          glow={m.pulse(roots + 4, 10) + 0.5 * m.pulse(tree + 22, 8)} z={cut.punch * (1 + 0.05 * m.lerp([0, toilet], [0, 1]))} back={0.4 * m.lerp([growing, toilet], [0, 1])} />
      ) : null}
      {cut.show ? <Tag x={40} y={540} w={250} h={90} text="ROOTS" k={m.pop(roots)} hit={growing} out={toilet} bg="#ffd84a" /> : null}
      {cut.show ? <Tag x={690} y={530} w={340} h={90} text="TOILET PIPE" k={m.pop(m.at("house's", 69))} out={toilet} bg="#e0a070" /> : null}
      {cut.show ? null : (
        <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
          <Yard t={f} waste={0.7} flow={0.5 * (1 - m.lerp([pipe, pipe + 12], [0, 1]))} damp={0.8}>
            <Roots />
          </Yard>
          <Alive x={JX} y={JY} hit={pipe}><JointRoots t={f} k={0.95} gap={18} drip={0.6} glow={light > 0.9 ? 1 : 0} /></Alive>
          <path d={run} pathLength={1} fill="none" stroke="#ffe27a" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${light} 1`} opacity={0.9} />
          <Ring x={860} y={GY - 110} r={120} k={m.lerp([toilet, toilet + 10], [0, 1])} />
        </View>
      )}
      <Flash k={cut.flash} />
    </Stage>
  );
};
export default Hook;
