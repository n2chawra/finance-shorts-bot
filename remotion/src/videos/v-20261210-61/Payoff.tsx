// "नहीं। पूरे अमेरिका में फैलकर भी भीड़ आज के अमेरिका से {crowd_ratio} ज़्यादा होगी।" The same stacked maps: the badge
// bursts and the top map's people jostle on "पूरे", it traces again on "फैलकर", the crowd sign slams down between the
// maps on "भीड़", the lower map's few people pulse and the camera pushes onto the sign on "आज".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { BLUE, Hypo, Question, SAFF, Sign, Tag, LOW, TOP, UsMap , lerpN } from "./props";

type Params = { fig?: { ratio?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const a2 = m.at("america2", 40), se = m.at("se", 44), zy = m.at("zyada", 64), nh = m.at("nahin", 2), pr = m.at("poore", 8), fk = m.at("phailkar", 16), bd = m.at("bheed", 26), aj = m.at("aaj", 36), hg = m.at("hogi", 50);
  const jostle = m.pulse(pr + 4, 14) + m.pulse(Math.round(5.4 * 30) + 4, 14);
  return (
    <Stage p={p} bg="#0f2236" vignette={0.3}>
      <View zoom={lerpN(m.t, [0, bd, bd + 14, aj, aj + 16], [1.0, 1.0, 1.06, 1.06, 1.16]) + m.wave(80, 0.01)} cy={m.lerp([aj, aj + 16], [860, 840])}>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#1d4466" />
        <g transform={`translate(${jostle * 6 * Math.sin(m.t)} 0)`}>
          <UsMap y={TOP} trace={m.lerp([fk, fk + 20], [0.3, 1]) * (1 - 0.6 * m.pulse(bd + 4, 12))} dots={1} mine t={m.t} />
        </g>
        <g opacity={0.75 + 0.25 * m.pulse(aj + 4, 16)}>
          <UsMap y={LOW} trace={m.lerp([a2, a2 + 20], [0.2, 1])} dots={1} mine={false} t={m.t} />
        </g>
        <Tag x={760} y={TOP - 190} k={1} text="भारतीय" bg={SAFF} fg="#ffffff" />
        <Tag x={250} y={LOW + 200} k={1} text="अमेरिकी" bg={BLUE} fg="#ffffff" />
        <Alive x={760} y={LOW + 200} hit={hg + 2}><Tag x={760} y={LOW + 200} k={m.pop(hg, 8)} text="आज" bg="#ffffff" /></Alive>
        <Question x={800} y={730 - 120 * m.lerp([nh, nh + 8], [0, 1])} k={m.lerp([nh, nh + 8], [1, 0])} t={m.t} />
        <Alive x={500} y={730} hit={zy + 2}><Sign x={500} y={730} k={m.pop(se, 10)} value={countText(fg?.ratio ?? "", m.lerp([se, zy], [0, 1]))} unit="भीड़" /></Alive>
      </View>
      <Hypo t={m.t} y={165} />
    </Stage>
  );
};

export default Payoff;
