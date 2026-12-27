// Crack: "So did the tree crack it? The way in was there years before the first root."
// Medium on the pipe: "tree" a dotted line draws from the tree down to the joint; "crack" a jagged red crack sketches
// over the joint and a big ? drops in beside it; "way" cut close on the joint: the ? slides down onto the gap, which
// glows, the roots threaded through it; "years" cut wide on the yard: the tree shrinks to a sapling, its roots pull back;
// "root" the roots in the pipe wither away and only the old gap is left, glowing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, Ring, Stage, View, motion } from "../../flat/kit";
import { FillBar, GY, JX, JY, JointClose, JointRoots, Query, Roots, TX, Yard, cam, closeCut } from "./props";

const Crack: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tree = m.at("tree", 17), crack = m.at("crack", 26), way = m.at("way", 50), years = m.at("years", 75), root = m.at("root", 108);
  const cut = closeCut(f, way, years);
  const c = cam(m, f < years ? [{ f: 0, z: 1.25, cx: 480, cy: JY - 160 }] : [{ f: years, z: 1.0, cx: 560, cy: 900 }], 30);
  const line = m.lerp([tree, tree + 14], [0, 1]);
  const young = m.lerp([years + 4, years + 26], [0, 1]);
  const fade = m.lerp([root, root + 16], [0, 1]);
  const slide = m.lerp([way + 4, way + 16], [0, 1]);
  return (
    <Stage p={p} bg="#a8dcf5">
      {cut.show ? (
        <g>
          <Alive x={540} y={860} hit={way + 8}>
            <JointClose t={f} k={0.85} tip={1} gap={0.6} drip={0.5} damp={0.9} flow={0} glow={m.lerp([way + 8, way + 16], [0, 1])} z={cut.punch} />
          </Alive>
          <Query k={1} t={f} x={800 - 260 * slide} y={360 + 200 * slide} />
        </g>
      ) : (
        <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
          <Yard t={f} waste={0.75} flow={0} damp={0.9 * (1 - young)} tree={1 - 0.72 * young}>
            <Roots k={1 - 0.65 * young} />
          </Yard>
          {f < years ? (
            <g>
              <path d={`M${TX + 30},${GY - 60} Q${JX - 140},${GY + 60} ${JX},${JY - 56}`} pathLength={1} fill="none" stroke="#ffffff" strokeWidth={12} strokeLinecap="round" strokeDasharray={`0.025 0.025`} opacity={line} />
              <path d={`M${JX - 90},${JY - 190} l44,48 l-30,40 l54,44 l-24,48`} pathLength={1} fill="none" stroke="#e23b34" strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${m.lerp([crack, crack + 8], [0, 1])} 1`} />
              <Query k={m.pop(crack + 2)} t={f} x={JX + 150} y={JY - 230} />
            </g>
          ) : null}
          <Alive x={JX} y={JY} hit={root}><JointRoots t={f} k={1 - fade} tip={1 - fade} gap={18} glow={0.6 + 0.4 * fade} /></Alive>
          <Ring x={JX} y={JY} r={80} k={fade} />
          {f < years ? <FillBar k={0.95} /> : null}
        </View>
      )}
      <Flash k={cut.flash} />
    </Stage>
  );
};
export default Crack;
