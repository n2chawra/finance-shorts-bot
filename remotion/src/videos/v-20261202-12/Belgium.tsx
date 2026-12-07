// "But the eraser cuts too. Belgium splits in two: Dutch in the north, French in the south." The eraser turns into a pair
// of scissors that snap shut; Belgium traces round with its flag; a crack runs across its middle; the north slides up in
// orange (DUTCH), the south slides down in blue (FRENCH). Simplified: the language line drawn straight across.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, INK, Stage, View, motion } from "../../flat/kit";
import { Map, Split, Word, type LL } from "./props";

const LINE: LL[] = [[2.4, 50.78], [3.2, 50.74], [3.9, 50.69], [4.5, 50.74], [5.1, 50.73], [5.7, 50.77], [6.5, 50.74]];
const F = { center: [4.6, 49.7] as LL, scale: 10500 };

const Scissors: React.FC<{ x: number; y: number; s: number; open: number }> = ({ x, y, s, open }) => (
  <g transform={`translate(${x} ${y})`}>
    {[1, -1].map((d) => (
      <g key={d} transform={`rotate(${d * open * 18})`}>
        <path d={`M0,0 L${s},${-d * s * 0.08} L${s * 0.95},${d * s * 0.04} Z`} fill="#c9ccd6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={-s * 0.3} cy={d * s * 0.16} r={s * 0.14} fill="none" stroke="#d6312b" strokeWidth={s * 0.06} />
        <path d={`M0,0 L${-s * 0.2},${d * s * 0.1}`} stroke="#d6312b" strokeWidth={s * 0.06} />
      </g>
    ))}
    <Ball x={0} y={0} r={s * 0.04} fill="#888" sw={3} shadow={false} />
  </g>
);

const Belgium: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bu = m.at("but", 0), cu = m.at("cuts", 12), be = m.at("belgium", 24), sp = m.at("splits", 36), du = m.at("dutch", 54), fr = m.at("french", 70);
  const gap = m.lerp([sp + 10, du + 4], [0, 50]);
  const split = m.t >= sp;
  const open = m.t < cu ? 1 : 1 - m.lerp([cu, cu + 6], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.lerp([sp, m.end], [0, 0.05])}>
        <Map f={F} colors={{ Belgium: { fill: split ? "#2a2320" : "#fdda24", k: split ? 1 : 0.4, trace: m.lerp([be, be + 20], [0, 1]), flag: split ? undefined : "Belgium" } }}>
          {split ? <Split name="Belgium" line={LINE} k={m.lerp([du - 4, fr + 6], [0, 1])} gap={gap} north="#f08a3c" south="#3f78c9" crack={m.lerp([sp, sp + 12], [0, 1])} /> : null}
        </Map>
      </View>
      <g opacity={1 - m.lerp([be, be + 8], [0, 1])}>
        <Scissors x={m.lerp([bu, cu], [200, 420])} y={700} s={260} open={open} />
      </g>
      <Word x={540} y={420} text="DUTCH" k={m.lerp([du, du + 10], [0, 1])} color="#f08a3c" size={92} />
      <Word x={540} y={1260} text="FRENCH" k={m.lerp([fr, fr + 10], [0, 1])} color="#3f78c9" size={92} />
    </Stage>
  );
};
export default Belgium;
