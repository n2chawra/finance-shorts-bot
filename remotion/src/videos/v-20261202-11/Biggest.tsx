// "That makes Iquitos the biggest city on any mainland that no road from outside can reach." A gold ring pulses round the
// city; a BIGGEST ribbon medal drops onto it; the camera pulls back to the whole of South America, its main highways
// lighting up round the edge of the Amazon; a NO ROAD IN sign stamps beside the city.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Block, Glow, INK, Stage, Txt, View, motion } from "../../flat/kit";
import { AMAZON, City, IQUITOS, MARANON, Map, On, River, Road, Signpost, mix, on, type LL } from "./props";

const START = on(IQUITOS, 9000, 180);
const CONT = on([-60.5, -16.5], 1150, 40);
const HIGHWAYS: LL[][] = [
  [[-78.5, -0.2], [-79.9, -2.2], [-80.6, -5.2], [-77.04, -12.05], [-70.3, -18.4], [-70.6, -33.4]],
  [[-34.9, -8.0], [-38.5, -12.97], [-43.2, -22.9], [-46.6, -23.5], [-51.2, -30.0], [-58.4, -34.6]],
  [[-60.0, -3.1], [-60.7, 2.8], [-66.9, 10.5]],
  [[-47.9, -15.8], [-63.9, -8.76], [-60.0, -3.1]],
  [[-74.1, 4.7], [-75.6, 6.2], [-66.9, 10.5]],
  [[-58.4, -34.6], [-64.2, -31.4], [-65.4, -24.8], [-68.1, -16.5]],
];

const Biggest: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const mk = m.at("makes", 0), bg = m.at("biggest", 14), ml = m.at("mainland", 34), rd = m.at("road", 52), re = m.at("reach", 66);
  const f = mix(START, CONT, m.lerp([ml - 6, ml + 22], [0, 1]));
  const wide = m.lerp([ml - 6, ml + 22], [0, 1]);
  const medal = m.pop(bg, 10);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ Peru: { fill: "#d91023", k: 0.15, trace: m.lerp([ml, ml + 30], [0, 1]) } }}>
          <River pts={AMAZON} t={m.t} width={16 - 8 * wide} />
          <River pts={MARANON} t={m.t} width={12 - 6 * wide} />
          {HIGHWAYS.map((h, i) => <Road key={i} pts={h} k={m.lerp([rd - 4 + i * 3, rd + 14 + i * 3], [0, 1])} width={9} glow={m.pulse(rd + 18 + i * 2, 12)} />)}
          <On at={IQUITOS} draw={(x, y) => (
            <g>
              <Glow x={x} y={y} r={160 + 30 * m.wave(30, 1)} color="#ffd866" o={0.5 * m.lerp([mk, mk + 8], [0, 1])} />
              <circle cx={x} cy={y} r={120 + 14 * m.wave(26, 1)} fill="none" stroke="#f2b134" strokeWidth={10} opacity={m.lerp([mk, mk + 8], [0, 1])} />
              <City x={x} y={y} s={130 - 70 * wide} lights={1} t={m.t} />
              {medal > 0 ? (
                <g transform={`translate(${x + 170} ${y - 160 - (1 - Math.min(1, medal)) * 200})`}>
                  <path d="M-40,-40 L-70,60 L-40,45 L-20,75 L0,-20 Z" fill="#2f6fb0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                  <path d="M40,-40 L70,60 L40,45 L20,75 L0,-20 Z" fill="#d6312b" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                  <Ball x={0} y={-70} r={62} fill="#f2b134" sw={5} shadow={false} />
                  <Ball x={0} y={-70} r={40} fill="#ffd866" sw={3} shadow={false} />
                </g>
              ) : null}
            </g>
          )} />
        </Map>
      </View>
      {medal > 0 ? (
        <g opacity={Math.min(1, medal * 2)}>
          <Block x={300} y={300} w={480} h={110} fill="#f2b134" r={16} />
          <Txt x={540} y={375} size={70} fill={INK}>BIGGEST</Txt>
        </g>
      ) : null}
      <Signpost x={540} y={1250} w={460} text="NO ROAD IN" size={66} bg="#d6312b" fg="#ffffff" k={m.pop(re, 10)} />
    </Stage>
  );
};
export default Biggest;
