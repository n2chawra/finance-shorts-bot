// "राजस्थान, राजाओं की धरती। उत्तर प्रदेश, उत्तर का प्रांत। और मध्य प्रदेश, बीच की ज़मीन।" Rajasthan paints in and a crown drops
// on "राजाओं", the camera swings east as Uttar Pradesh paints in and a north arrow rises on "प्रांत", Madhya Pradesh paints in
// and a target ring lands in India's middle on "बीच".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FillBeat } from "./Fill";
import { Alive } from "../../flat/kit";
import { At, F, HOOK, MIDDLE, NORTH, PROMISE } from "./props";

const Crown: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (k <= 0 ? null : (
  <g transform={`translate(${x} ${y - (1 - Math.min(1, k)) * 200}) scale(${0.9 + 0.1 * Math.min(1, k)})`} opacity={Math.min(1, k * 2)} data-probe="skip">
    <ellipse cx={0} cy={44} rx={70} ry={12} fill="#1d1a2b" opacity={0.3} />
    <path d="M -70 30 L -80 -40 L -35 0 L 0 -60 L 35 0 L 80 -40 L 70 30 Z" fill="#ffc43d" stroke="#1d1a2b" strokeWidth={6} strokeLinejoin="round" />
    {[-80, 0, 80].map((cx, i) => <circle key={i} cx={cx} cy={i === 1 ? -60 : -40} r={10} fill="#e8453c" stroke="#1d1a2b" strokeWidth={4} />)}
  </g>
));

const Middle: React.FC<SceneProps> = (p) => (
  <FillBeat p={p} before={[...HOOK, ...PROMISE, ...NORTH]} names={MIDDLE} events={["rajasthan", "up", "mp"]} writes={["rajaon", "prant", "beech"]}
    keys={[["start", F.raj], ["up", F.heart], ["beech", F.mp]]} tagDy={{ "Madhya Pradesh": 120, "Uttar Pradesh": 90 }}>
    {(m) => {
      const rj = m.at("rajaon", 20), pr = m.at("prant", 60), bc = m.at("beech", 100);
      const arrow = m.lerp([pr - 2, pr + 12], [0, 1]);
      return (
        <g>
          <At at={[73.5, 26.8]}>{(x, y) => <Alive x={x} y={y + 40} hit={rj + 12}><Crown x={x} y={y} k={m.pop(rj, 9)} /></Alive>}</At>
          <At at={[83.0, 27.2]}>{(x, y) => (arrow > 0 ? (
            <g opacity={Math.min(1, arrow * 2)} data-probe="skip">
              <line x1={x} y1={y} x2={x} y2={y - 170 * arrow} stroke="#1d1a2b" strokeWidth={22} strokeLinecap="round" />
              <line x1={x} y1={y} x2={x} y2={y - 170 * arrow} stroke="#ffd84a" strokeWidth={12} strokeLinecap="round" />
              <path d={`M ${x} ${y - 170 * arrow - 50} L ${x - 34} ${y - 170 * arrow + 4} L ${x + 34} ${y - 170 * arrow + 4} Z`} fill="#ffd84a" stroke="#1d1a2b" strokeWidth={5} strokeLinejoin="round" />
            </g>
          ) : null)}</At>
          <At at={[78.2, 24.6]}>{(x, y) => {
            const k = m.pop(bc, 10);
            return k > 0 ? (
              <g transform={`translate(${x} ${y}) scale(${k})`} data-probe="skip">
                {[70, 46, 22].map((r, i) => <circle key={r} r={r} fill={i % 2 ? "#ffffff" : "#e8453c"} stroke="#1d1a2b" strokeWidth={5} opacity={0.9} />)}
              </g>
            ) : null;
          }}</At>
        </g>
      );
    }}
  </FillBeat>
);
export default Middle;
