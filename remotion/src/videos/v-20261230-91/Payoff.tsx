// Payoff: "So in many basement houses, a dry floor rests on a hole that floods on purpose: {fact1} to {fact2} gallons,
// emptied all night."
// The whole basement in the storm, lit by its bulb, its floor dry: a man carries a laundry basket across it, past the lid.
// On "hole" the camera comes close on the lid: it rattles as the pump kicks on below and water rushes up the white pipe;
// on "gallons" the pit's size rides on the lid's molded rim; on "night" the camera pulls back while the clock's hands race
// and the pump kicks on again and again, the pipe pulsing each time.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Txt, View, motion } from "../../flat/kit";
import { SumpCorner, SumpLight, S } from "../../flat/home/sump";
import { Actor, actorHand } from "../../flat/home/acting";
import { cam } from "./props";

type Params = { fig?: { gallons?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const gallons = (p.beat.params as Params).fig?.gallons ?? "";
  const dry = m.at("dry", 20), hole = m.at("hole", 40), purpose = m.at("purpose", 60), gal = m.at("gallons", 90), night = m.at("night", 130), emptied = m.at("emptied", 110), to = m.at("to", 160);
  // the pump's cycles: one on "hole", one on "purpose", then faster and faster through the night
  const starts = [hole, purpose, emptied, night, night + 16, night + 30, night + 42];
  const run = starts.reduce((a, s) => Math.max(a, f >= s ? Math.max(0, 1 - Math.abs(f - s - 7) / 9) : 0), 0);
  const hours = 1.2 + 4.5 * m.lerp([night - 6, m.end], [0, 1]);
  const walk = m.lerp([0, hole + 6], [0, 1], (x) => x);
  const man = { x: 1180 - 1460 * walk, y: 1380, s: 165, pose: "carry" as const, t: f, dir: -1 as const, hold: "none" as const };
  const [hx, hy] = actorHand(man);
  const c = cam(m, [{ f: 0, z: 1.02, cx: 560, cy: 880 }, { f: hole, z: 1.4, cx: 600, cy: 900 }, { f: night - 6, z: 1.0, cx: 560, cy: 860 }], 28);
  const label = m.lerp([to - 4, to + 6], [0, 1]);
  return (
    <Stage p={p} bg="#141826">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <SumpCorner t={f} hit={purpose} rain={1} lid={run * 2.6} spurt={run * 0.7} well={run * 0.6} flow={Math.min(1, run * 1.4)} hours={hours} />
        {walk < 1 ? <Actor {...man} p={(f / 28) % 1} outfit="tee" top="#3f7f6a" face="neutral" /> : null}
        {/* the laundry basket in his arms */}
        <g transform={`translate(${hx - 70} ${hy - 40})`}>
          <path d="M0,0 L140,0 L126,86 L14,86 Z" fill="#e9eef4" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {[24, 52, 80, 108].map((x) => <line key={x} x1={x} y1={16} x2={x - 4} y2={74} stroke="#b7c2cf" strokeWidth={5} />)}
          <path d="M10,0 q30,-28 60,-6 q30,-26 64,4" fill="#7fa3d6" stroke={INK} strokeWidth={4} />
        </g>
        <SumpLight night={0.74} lamp={1} window={1} />
        {/* the lid's molded rim carries the pit's size, lit by the bulb */}
        <g opacity={label} transform={`translate(${S.lid.x} ${S.lid.y + 4}) scale(${0.85 + 0.15 * label}) translate(${-S.lid.x} ${-S.lid.y - 4})`}>
          <Txt x={S.lid.x} y={S.lid.y + 20} size={60} fill="#ffe9a8" weight={800} stroke="#1e222b">{gallons}</Txt>
        </g>
      </View>
    </Stage>
  );
};
export default Payoff;
