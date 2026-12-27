// Backup: "More follow, until a flush has nowhere to go and comes back up the drain."
// Medium on the root-filled joint: "more" three more roots grow down into it and the mass inside swells; "follow" it
// fills the pipe, the gauge red; "flush" ease up to the cut-open bathroom: the toilet flushes, a swirl in the bowl, the
// green-brown water running down the drain line; "nowhere" it reaches the sewer, hits the root mass and stops, the line
// filling back up; "back" ease in on the basement floor drain: dirty water spurts up out of its grate with bubbles;
// "drain" it spreads across the basement floor.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, FlowArrow, INK, ImpactRing, Stage, View, motion } from "../../flat/kit";
import { Bubbles } from "../../flat/house";
import { FillBar, GY, JX, JY, JointRoots, Roots, TX, WASTE, Yard, cam } from "./props";

const Backup: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const more = m.at("more", 10), follow = m.at("follow", 18), flush = m.at("flush", 45), nowhere = m.at("nowhere", 61), back = m.at("back", 100), drain = m.at("drain", 114);
  const c = cam(m, [{ f: 0, z: 1.28, cx: JX + 40, cy: JY - 120 }, { f: flush - 12, z: 1.2, cx: 840, cy: GY + 60 }, { f: back - 10, z: 1.3, cx: 1000, cy: GY + 250 }], 48);
  const bsY = GY + 340;
  const spurt = m.lerp([back, back + 6], [0, 1]);
  const swirl = m.lerp([flush, flush + 10], [0, 1]) * (1 - m.lerp([nowhere + 10, nowhere + 20], [0, 1]));
  const feeders = [`M${TX + 60},${GY + 30} Q${JX - 180},${GY + 200} ${JX - 6},${JY - 50}`, `M${TX + 150},${GY + 50} Q${JX - 30},${GY + 130} ${JX + 6},${JY - 50}`];
  return (
    <Stage p={p} bg="#a8dcf5">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Yard t={f} waste={0.75 + 0.25 * m.lerp([flush, nowhere], [0, 1])} flow={0.8 * m.lerp([flush, flush + 6], [0, 1]) * (1 - m.lerp([nowhere, nowhere + 6], [0, 1]))} damp={0.9}
          flush={m.lerp([flush + 4, nowhere], [0, 1])} flood={1.6 * m.lerp([back + 6, drain + 14], [0, 1])}>
          <Roots />
          {feeders.map((d, i) => {
            const g = m.lerp([more + i * 5, more + i * 5 + 16], [0, 1]);
            return <g key={i}><path d={d} pathLength={1} fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" strokeDasharray={`${g} 1`} /><path d={d} pathLength={1} fill="none" stroke="#c99a6a" strokeWidth={10} strokeLinecap="round" strokeDasharray={`${g} 1`} /></g>;
          })}
        </Yard>
        <Alive x={JX} y={JY} hit={nowhere}><JointRoots t={f} k={0.95 + 0.3 * m.lerp([more, follow + 10], [0, 1])} gap={26} drip={0.6} glow={m.pulse(nowhere + 4, 10)} /></Alive>
        <FillBar k={0.8 + 0.2 * m.lerp([follow, follow + 8], [0, 1])} />
        {/* the flush hits the root mass and stops: a splash at the joint, then the water turns back up the drain line */}
        {f >= nowhere ? <ImpactRing x={JX + 60} y={JY - 6} r={120} p={m.lerp([nowhere, nowhere + 14], [0, 1])} color="#b8c46a" width={10} /> : null}
        <FlowArrow from={[1055, GY + 330]} to={[1055, GY + 130]} k={m.lerp([back - 10, back], [0, 1])} width={30} color="#ffd84a" hit={drain} />
        {/* the flush: a swirl in the bowl */}
        {swirl > 0 ? <ellipse cx={860} cy={GY - 104} rx={56} ry={12} fill="none" stroke={WASTE} strokeWidth={10} strokeDasharray="30 16" strokeDashoffset={-f * 6} opacity={swirl} /> : null}
        {/* the dirty water spurting up out of the basement floor drain */}
        {spurt > 0 ? (
          <g>
            <path d={`M1030,${bsY - 6} Q1055,${bsY - 70 - 30 * Math.sin(f / 4)} 1080,${bsY - 6} Z`} fill={WASTE} stroke={INK} strokeWidth={4} opacity={spurt} />
            {Array.from({ length: 6 }, (_, i) => {
              const cc = ((f - back + i * 4) % 20) / 20, dx = (i - 2.5) * 16;
              return <circle key={i} cx={1055 + dx * cc * 2.4} cy={bsY - 20 - 380 * cc * (1 - cc) * spurt} r={11} fill="#b8c46a" stroke={INK} strokeWidth={3} opacity={spurt * (1 - cc * 0.5)} />;
            })}
            <Bubbles x={1000} y={bsY - 90} w={110} h={90} k={spurt} t={f} seed="backup-drain" r={12} />
          </g>
        ) : null}
      </View>
    </Stage>
  );
};
export default Backup;
