// Share: "So if your neighbor wants his old oak gone over a backed-up drain, his pipe leaked first."
// The neighbor's front yard, medium: "neighbor" he walks out onto his lawn; "oak" he points up at the big oak, which
// shakes its leaves; "gone" a dotted saw line sketches across its trunk; "drain" the yard drain by the steps gurgles,
// dirty water bubbling up out of its grate; "pipe" his arrow swings from the oak down to the pipe under the lawn;
// "leaked" cut close on his joint: the old gap glows and drips, the root threaded through it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, FlowArrow, Stage, Tag, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Bubbles } from "../../flat/house";
import { GY, JX, JY, JointClose, JointRoots, Roots, TX, WASTE, Yard, cam, closeCut } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const neighbor = m.at("neighbor", 20), oak = m.at("oak", 56), gone = m.at("gone", 63), drain = m.at("drain", 96), pipe = m.at("pipe", 118), leaked = m.at("leaked", 127);
  const cut = closeCut(f, leaked);
  const c = cam(m, [{ f: 0, z: 1.2, cx: 430, cy: 640 }, { f: drain - 14, z: 1.18, cx: 500, cy: 820 }], 50);
  const walk = m.lerp([neighbor, neighbor + 26], [0, 1]);
  const point = m.lerp([oak, oak + 8], [0, 1]);
  const swing = m.lerp([pipe, pipe + 10], [0, 1]);
  const cx = 600 - 150 * walk;
  const step = Math.sin(f / 3) * 6 * (walk > 0 && walk < 1 ? 1 : 0);
  const gush = m.lerp([drain, drain + 10], [0, 1]);
  return (
    <Stage p={p} bg="#b4dcf0">
      {cut.show ? (
        <Alive x={540} y={860} hit={leaked + 4}>
          <JointClose t={f} k={0.6} tip={1} gap={0.6} drip={1} damp={0.9} flow={0} glow={m.lerp([leaked, leaked + 8], [0, 1])} z={cut.punch} />
        </Alive>
      ) : null}
      {cut.show ? <Tag x={600} y={1240} w={300} h={100} text="LEAKED" k={m.pop(leaked + 6)} bg="#ffd84a" /> : null}
      {cut.show ? null : (
        <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
          <Yard t={f} waste={0.9} flow={0} damp={0.9} treeShake={m.pulse(oak + 6, 14)}
            front={<g>
              <path d={`M${TX - 70},${GY - 130} L${TX + 70},${GY - 165}`} pathLength={1} fill="none" stroke="#ffffff" strokeWidth={10} strokeDasharray="0.06 0.04" opacity={m.lerp([gone, gone + 6], [0, 1])} />
              <g transform={`translate(0 ${-Math.abs(step)})`}>
                <Char x={cx} y={GY} s={200} outfit="shirt" face={f >= drain ? "worried" : "angry"} look={[-1, -1]} armR={[90 + 60 * point - 100 * swing, 150]} talk={m.lerp([oak, oak + 6], [0, 1]) * (f < drain ? 1 : 0)} />
              </g>
            </g>}>
            <Roots />
          </Yard>
          {/* the yard drain by the steps, dirty water bubbling up out of its grate */}
          <ellipse cx={575} cy={GY - 6} rx={20 + 70 * gush} ry={6 + 10 * gush} fill={WASTE} stroke="#1d1a2b" strokeWidth={4} opacity={gush} />
          <Bubbles x={530} y={GY - 120} w={90} h={120} k={gush} t={f} seed="share-drain" r={16} />
          {gush > 0 ? Array.from({ length: 7 }, (_, i) => {
            const c = ((f - drain + i * 5) % 22) / 22, dx = (i - 3) * 18;
            return <circle key={i} cx={575 + dx * c * 2} cy={GY - 14 - 140 * c * (1 - c) * 4 * gush * 0.5} r={11} fill="#b8c46a" stroke="#1d1a2b" strokeWidth={3} opacity={gush * (1 - c * 0.5)} />;
          }) : null}
          <rect x={540} y={GY - 12} width={70} height={14} rx={5} fill="#5a5f6a" stroke="#1d1a2b" strokeWidth={4} />
          <FlowArrow from={[cx - 40, GY - 320]} to={swing < 0.5 ? [TX + 40, GY - 440] : [JX + 30, JY - 70]} k={point} width={30} color="#ffd84a" hit={pipe} />
          <Alive x={JX} y={JY} hit={pipe + 6}><JointRoots t={f} k={0.8} gap={22} drip={0.8} glow={swing} /></Alive>
        </View>
      )}
      <Flash k={cut.flash} />
    </Stage>
  );
};
export default Share;
