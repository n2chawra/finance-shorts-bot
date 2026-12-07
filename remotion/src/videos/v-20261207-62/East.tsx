// "बिहार का नाम कहाँ से आया? विहार से, यानी मठ। झारखंड, जंगलों की धरती।" Bihar paints in, a question mark pops on "कहाँ", the
// blackboard writes विहार on "विहार" and a monastery stupa rises on "मठ"; Jharkhand paints in and trees pop across it on "जंगलों".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FillBeat } from "./Fill";
import { Alive } from "../../flat/kit";
import { At, EAST, F, HOOK, MIDDLE, NORTH, Question, PROMISE } from "./props";

const Stupa: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(1 ${Math.min(1, k)})`} data-probe="skip">
    <ellipse cx={0} cy={6} rx={90} ry={14} fill="#1d1a2b" opacity={0.3} />
    <rect x={-80} y={-20} width={160} height={24} rx={6} fill="#d9c9a3" stroke="#1d1a2b" strokeWidth={5} />
    <path d="M -64 -20 A 64 64 0 0 1 64 -20 Z" fill="#f4ead2" stroke="#1d1a2b" strokeWidth={6} />
    <rect x={-14} y={-100} width={28} height={20} fill="#d9c9a3" stroke="#1d1a2b" strokeWidth={4} />
    <line x1={0} y1={-100} x2={0} y2={-150} stroke="#1d1a2b" strokeWidth={6} />
    {[-118, -132, -146].map((yy, i) => <rect key={i} x={-16 + i * 4} y={yy} width={32 - i * 8} height={8} fill="#ffc43d" stroke="#1d1a2b" strokeWidth={3} />)}
  </g>
));

const Tree: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => (k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * Math.min(1.1, k)})`} data-probe="skip">
    <rect x={-7} y={-30} width={14} height={34} fill="#6b4a2f" stroke="#1d1a2b" strokeWidth={4} />
    <circle cx={0} cy={-52} r={32} fill="#3a9d5d" stroke="#1d1a2b" strokeWidth={5} />
  </g>
));

const East: React.FC<SceneProps> = (p) => (
  <FillBeat p={p} before={[...HOOK, ...PROMISE, ...NORTH, ...MIDDLE]} names={EAST} events={["bihar", "jharkhand"]} writes={["vihar", "jangal"]}
    keys={[["start", F.east]]} tagDy={{ Jharkhand: 90 }}>
    {(m) => {
      const kh = m.at("kahan", 14), mt = m.at("math", 40), jg = m.at("jangal", 80);
      const trees: [number, number][] = [[84.4, 23.9], [85.3, 23.3], [86.2, 23.6], [84.9, 22.8], [86.6, 24.4], [83.9, 23.4], [85.8, 24.2]];
      return (
        <g>
          <At at={[85.6, 26.2]}>{(x, y) => <Question x={x + 120} y={y - 120} k={m.pop(kh, 10) * (1 - m.lerp([mt - 4, mt + 4], [0, 1]))} r={52} />}</At>
          <At at={[85.4, 25.4]}>{(x, y) => <Alive x={x} y={y} hit={mt + 12}><Stupa x={x} y={y} k={m.pop(mt, 10)} /></Alive>}</At>
          {trees.map((c, i) => <At key={i} at={c}>{(x, y) => <Tree x={x} y={y} k={m.pop(jg + i * 2, 10)} s={0.9} />}</At>)}
        </g>
      );
    }}
  </FillBeat>
);
export default East;
