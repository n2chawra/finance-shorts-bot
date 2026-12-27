// Spread: "and spread up to {fact2} times wider than the tree is tall, across the whole yard."
// The whole yard, wide: "spread" the roots race out sideways under the lawn; "wider" a yellow width arrow runs across the
// roots' full span with the times figure on it; "tree" a white arrow stands beside the tree, its full height; "tall" it
// tips over onto the lawn and lays itself along the roots, copy after copy, until the copies fill the span; "yard" the
// root tips reach the far side, past the sewer line by the house, and glow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, INK, Stage, Tag, View, motion } from "../../flat/kit";
import { GY, Roots, TX, Yard, cam, treeHeight } from "./props";

type Params = { fig?: { times?: string } };

const Spread: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const times = (p.beat.params as Params).fig?.times ?? "";
  const n = Math.max(1, Math.round(parseFloat(times) || 1));
  const spread = m.at("spread", 6), wider = m.at("wider", 45), tree = m.at("tree", 64), tall = m.at("tall", 78), yard = m.at("yard", 117);
  const S = 0.35, Ht = treeHeight(S);
  const half = (n * Ht) / 2;                  // the roots reach this far each side of the trunk
  const c = cam(m, [{ f: 0, z: 1.0, cx: TX + 160, cy: GY + 60 }, { f: wider - 10, z: 0.72, cx: TX, cy: GY + 80 }], 44);
  const reach = half * (0.35 + 0.55 * m.lerp([spread, wider], [0, 1]) + 0.1 * m.lerp([yard, yard + 12], [0, 1]));
  const L = TX - half, AY = GY + 70;          // the left end of the span, the line the copies lie on
  const tip = m.lerp([tall, tall + 12], [0, 1]);
  return (
    <Stage p={p} bg="#a8dcf5">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Yard t={f} waste={0.5} flow={0.4} tree={S}>
          <Roots k={1} reach={reach} glow={m.lerp([yard, yard + 8], [0, 0.9])} />
        </Yard>
        {/* the tree's height: a bar standing beside the trunk, then tipping over onto the lawn at the roots' far end and
            copied end to end until the copies fill the span */}
        {f >= tree ? (() => {
          const grow = m.lerp([tree, tree + 10], [0, 1]), fx = TX - 80 + (L - (TX - 80)) * tip;
          return (
            <g transform={`translate(${fx} ${AY}) rotate(${90 * tip})`}>
              <rect x={-22} y={-Ht * grow} width={44} height={Ht * grow} rx={12} fill="#ffffff" stroke={INK} strokeWidth={7} />
            </g>
          );
        })() : null}
        {Array.from({ length: n - 1 }, (_, i) => {
          const k = m.lerp([tall + 14 + i * 9, tall + 24 + i * 9], [0, 1]);
          return k > 0 ? <rect key={i} x={L + Ht * (i + 1)} y={AY - 22} width={Ht * k} height={44} rx={12} fill="#ffffff" stroke={INK} strokeWidth={7} /> : null;
        })}
        <FlowArrow from={[L, GY + 330]} to={[TX + half, GY + 330]} k={m.lerp([wider, wider + 12], [0, 1])} width={50} color="#ffd84a" hit={yard} />
        <Tag x={TX - 160} y={GY + 390} w={320} h={150} text={`${times}×`} k={m.pop(wider + 6)} hit={tall + 22} bg="#ffd84a" />
      </View>
    </Stage>
  );
};
export default Spread;
