// Pack: "Roots keep pushing in through one joint, until the pipe is packed solid."
// Same lawn, medium: "roots" three more root tips grow down through the soil to the one joint; "pushing" the mass inside
// spreads both ways along the pipe, the fill gauge on the pipe climbing; "joint" cut close on the joint: the strands
// pour in, the gap strains wider and seeps; "packed" the mass fills the pipe edge to edge, the waste piling up behind
// it; "solid" cut back to the pipe, the gauge slams to red and the flow in the pipe stops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, INK, Stage, View, motion } from "../../flat/kit";
import { FillBar, GY, JX, JY, JointClose, JointRoots, Roots, TX, Yard, cam, closeCut } from "./props";

const Pack: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const roots = m.at("roots", 10), pushing = m.at("pushing", 28), joint = m.at("joint", 59), packed = m.at("packed", 98), solid = m.at("solid", 108);
  const cut = closeCut(f, joint, solid);
  const c = cam(m, [{ f: 0, z: 1.22, cx: 660, cy: 1060 }, { f: roots, z: 1.3, cx: JX + 50, cy: JY - 190 }], 44);
  const kWide = 0.6 + 0.45 * m.lerp([pushing, joint], [0, 1]) + 0.2 * m.lerp([solid, solid + 8], [0, 1]);
  const kClose = 0.55 + 0.45 * m.lerp([joint, packed + 6], [0, 1]);
  const feeders = [
    { d: `M${TX + 60},${GY + 30} Q${JX - 180},${GY + 200} ${JX - 6},${JY - 50}`, at: roots },
    { d: `M${TX + 140},${GY + 60} Q${JX - 40},${GY + 120} ${JX + 4},${JY - 50}`, at: roots + 6 },
    { d: `M${TX - 20},${GY + 90} Q${JX - 260},${JY - 40} ${JX - 10},${JY - 46}`, at: roots + 12 },
  ];
  return (
    <Stage p={p} bg="#a8dcf5">
      {cut.show ? (
        <JointClose t={f} k={kClose} tip={1} gap={0.55 + 0.35 * m.lerp([joint + 10, packed], [0, 1])} drip={0.6 + 0.4 * m.lerp([joint, joint + 10], [0, 1])} damp={0.9}
          flow={0.8 * (1 - m.lerp([packed, packed + 10], [0, 1]))} back={m.lerp([joint + 10, packed + 8], [0, 1])} glow={m.pulse(joint + 4, 8)} z={cut.punch} />
      ) : (
        <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
          <Yard t={f} waste={0.75} flow={0.4 * (1 - m.lerp([solid, solid + 6], [0, 1]))} damp={0.9}>
            <Roots />
            {feeders.map((r, i) => {
              const g = m.lerp([r.at, r.at + 20], [0, 1]);
              return (
                <g key={i}>
                  <path d={r.d} pathLength={1} fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" strokeDasharray={`${g} 1`} />
                  <path d={r.d} pathLength={1} fill="none" stroke="#c99a6a" strokeWidth={10} strokeLinecap="round" strokeDasharray={`${g} 1`} />
                </g>
              );
            })}
          </Yard>
          <Alive x={JX} y={JY} hit={solid}><JointRoots t={f} k={kWide} gap={18 + 6 * m.lerp([pushing, joint], [0, 1])} drip={0.6} glow={m.pulse(roots + 18, 10)} /></Alive>
          <FillBar x={520} k={0.35 + 0.35 * m.lerp([pushing, joint], [0, 1]) + 0.3 * m.lerp([solid, solid + 6], [0, 1])} />
        </View>
      )}
      <Flash k={cut.flash} />
    </Stage>
  );
};
export default Pack;
