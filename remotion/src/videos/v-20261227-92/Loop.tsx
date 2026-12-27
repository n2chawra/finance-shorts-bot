// Loop: "How close is the biggest tree to your house?"
// The yard wide: "close" a yellow tape line stretches from the house to the tree; "biggest" the tree grows taller;
// "tree" its roots light up under the lawn, reaching for the sewer; "house" cut close on the joint as the video opens:
// the roots pouring in through the gap, settling into the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, FlowArrow, Stage, View, motion } from "../../flat/kit";
import { GY, JX, JY, JointClose, JointRoots, Roots, TX, Yard, cam, closeCut } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const close = m.at("close", 16), biggest = m.at("biggest", 35), tree = m.at("tree", 44), house = m.at("house", 57);
  const cut = closeCut(f, house);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 560, cy: 820 }, { f: tree - 4, z: 1.12, cx: 420, cy: 860 }], 30);
  return (
    <Stage p={p} bg="#a8dcf5">
      {cut.show ? (
        <JointClose t={f} k={0.22 + 0.1 * m.lerp([house, m.end], [0, 1])} tip={1} gap={0.55} drip={0.7} damp={0.85} flow={0.8} z={1.08 * cut.punch / 1.0} />
      ) : (
        <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
          <Yard t={f} waste={0.7} flow={0.4} damp={0.8} tree={1 + 0.15 * m.lerp([biggest, biggest + 12], [0, 1])}>
            <Roots glow={m.lerp([tree, tree + 6], [0, 1])} reach={520 + 120 * m.lerp([tree, tree + 12], [0, 1])} />
          </Yard>
          <FlowArrow from={[630, GY - 60]} to={[TX + 70, GY - 60]} k={m.lerp([close, close + 12], [0, 1])} width={30} color="#ffd84a" hit={biggest} />
          <JointRoots t={f} k={0.5} gap={14} drip={0.5} glow={m.lerp([tree, tree + 8], [0, 1])} />
        </View>
      )}
      <Flash k={cut.flash} />
    </Stage>
  );
};
export default Loop;
