// "Their answer? Officially, it's neither a sea nor a lake."
// The whole Caspian with its SEA and LAKE signs: the treaty sheet flies to the middle of the water on "answer"; an
// official seal stamps on it on "Officially"; a NEITHER stamp slams across the water on "neither"; the SEA sign is
// crossed out on "sea" and the LAKE sign on "lake".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Sign, Stamp, Stage, View, motion } from "../../flat/kit";
import { CaspianMap, SEA, Slices } from "./props";

const Cross: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (k > 0 ? (
  <g data-probe="skip">
    <line x1={x - 120} y1={y - 70} x2={x - 120 + 240 * Math.min(1, k * 2)} y2={y - 70 + 140 * Math.min(1, k * 2)} stroke="#d8323c" strokeWidth={22} strokeLinecap="round" />
    {k > 0.5 ? <line x1={x + 120} y1={y - 70} x2={x + 120 - 240 * (k - 0.5) * 2} y2={y - 70 + 140 * (k - 0.5) * 2} stroke="#d8323c" strokeWidth={22} strokeLinecap="round" /> : null}
  </g>
) : null);

const Neither: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const an = m.at("answer", 2), of = m.at("officially", 14), ne = m.at("neither", 30), se = m.at("sea", 40), la = m.at("lake", 50);
  const fly = m.lerp([an, an + 16], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={m.lerp([ne - 4, ne + 12], [1.04, 1.2]) - m.lerp([la - 2, la + 16], [0, 0.1]) + 0.04 * m.pulse(ne + 2, 6)} cx={540} cy={m.lerp([0, m.end], [760, 730])}>
        <CaspianMap w={p.tl.width} h={p.tl.height} tint={0.6}>
          <Slices o={0.4} hit={ne} />
        </CaspianMap>
      </View>
      <Alive x={540} y={700} k={1} hit={of} idle={0.3} seed="sheetN">
        <g transform={`translate(${-260 + 800 * fly - 540 * fly + 540 * fly} ${1050 - 400 * fly}) rotate(${-14 + 14 * fly}) scale(${0.55 + 0.25 * fly})`}>
          <rect x={-150} y={-190} width={300} height={380} rx={12} fill="#fff8e6" stroke={INK} strokeWidth={8} />
          {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-110} x2={110} y1={-120 + i * 50} y2={-120 + i * 50} stroke="#c9b48a" strokeWidth={8} />)}
          {m.t >= of ? <circle cx={70} cy={120} r={46 * Math.min(1, (m.t - of) / 4)} fill="#c8102e" stroke={INK} strokeWidth={6} /> : null}
        </g>
      </Alive>
      <Sign x={250} y={470} text="SEA" size={66} w={220} pole={140} k={1} hit={m.t >= se ? se : ne + 2} color="#fff6dc" />
      <Cross x={250} y={470 - 140 - 55} k={m.lerp([se - 2, se + 8], [0, 1])} />
      <Sign x={830} y={1130} text="LAKE" size={66} w={240} pole={140} k={1} hit={m.t >= la ? la : ne + 4} color="#fff6dc" />
      <Cross x={830} y={1130 - 140 - 55} k={m.lerp([la - 2, la + 8], [0, 1])} />
      <Stamp x={540} y={780} text="NEITHER" size={120} k={m.pop(ne)} rot={-10} />
    </Stage>
  );
};
export default Neither;
