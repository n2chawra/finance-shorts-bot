// "In Ireland, orange means Protestants, white means peace."
// Back north over Dublin, Ireland's flag big on its pole: the camera glides north and settles on "Ireland"; on
// "orange" the green and white dim and the orange stripe lights from inside with a warm glow, and a PROTESTANTS tag
// swings on from it on "Protestants"; on "white" the light moves to the white stripe, and on "peace" a white dove
// flies in across it on an arc and lands on the top of the white stripe as a PEACE tag drops beside it, the camera
// easing back to medium to hold the whole flag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, INK, Stage, Tag, View, motion } from "../../flat/kit";
import { Seabird } from "../../flat/nature";
import { FlagArt } from "../../flat/flags";
import { DUB, IE, INKC, NightMap, SEA, camMix } from "./props";

const Ireland: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ir = m.at("ireland", 2), or = m.at("orange", 10), pr = m.at("protestants", 22), wh = m.at("white", 40), pe = m.at("peace", 50);
  const cam = camMix({ center: [-6, 47], scale: 2200 }, DUB, m.lerp([0, ir + 12], [0, 1]));
  const W = 840, H = 420, x0 = 120, y0 = 520;
  const onOr = m.lerp([or - 2, or + 8], [0, 1]) * (1 - m.lerp([wh - 2, wh + 8], [0, 1]));
  const onWh = m.lerp([wh - 2, wh + 8], [0, 1]);
  // the dove: in from the left on an arc from just before "peace", landing on the top edge of the white stripe
  const fly = m.lerp([pe - 12, pe + 6], [0, 1], (x) => 1 - Math.pow(1 - x, 2));
  const dx = -120 + (x0 + W / 2 + 120) * fly, dy = y0 - 260 * Math.sin(Math.PI * fly) * 0.6 + 20 * fly;
  const zoom = 1.04 + m.lerp([pr - 4, pr + 10], [0, 0.1]) - m.lerp([pe - 6, pe + 12], [0, 0.08]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={zoom} cy={m.lerp([pr - 4, pr + 10], [960, 900])}>
        <NightMap w={p.tl.width} h={p.tl.height} cam={cam} colors={{ [IE]: { fill: "#169b62", flag: IE } }} />
        <line x1={x0 - 10} y1={y0 - 30} x2={x0 - 10} y2={y0 + 760} stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <circle cx={x0 - 10} cy={y0 - 40} r={16} fill="#ffd84a" stroke={INK} strokeWidth={5} />
        <Alive x={x0 + W / 2} y={y0 + H / 2} hit={or} idle={0.3} seed="ieflag" punch={0.06}>
          <g transform={`translate(${x0} ${y0 + 5 * Math.sin(m.t / 8)})`}>
            <rect x={-6} y={-6} width={W + 12} height={H + 12} fill={INKC} /><FlagArt name={IE} x={0} y={0} w={W} h={H} />
            <rect x={0} y={0} width={(2 * W) / 3} height={H} fill="#0b1224" opacity={0.45 * onOr} />
            <rect x={0} y={0} width={W / 3} height={H} fill="#0b1224" opacity={0.45 * onWh} />
            <rect x={(2 * W) / 3} y={0} width={W / 3} height={H} fill="#0b1224" opacity={0.45 * onWh} />
            <Glow x={(5 * W) / 6} y={H / 2} r={260} ry={300} color="#ffa030" o={0.9 * onOr} />
            <Glow x={W / 2} y={H / 2} r={240} ry={280} color="#fff6d8" o={0.8 * onWh} />
          </g>
        </Alive>
      </View>
      <Tag x={520} y={1010} w={470} h={110} size={58} text="PROTESTANTS" rot={-6} k={m.pop(pr)} hit={wh} bg="#ff8f1c" />
      <Tag x={180} y={1010} w={260} h={110} size={60} text="PEACE" rot={4} k={m.pop(pe + 2)} hit={pe + 14} bg="#ffffff" />
      {fly > 0 ? <Seabird x={dx} y={dy} s={160} t={m.t} land={m.lerp([pe + 2, pe + 8], [0, 1])} back="#f4f4f4" /> : null}
    </Stage>
  );
};
export default Ireland;
