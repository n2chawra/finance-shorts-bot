// "अब ग्रीनलैंड को उठाकर, असली साइज़ में भारत पर रखिए।" Wide on India's map with the north far above: Greenland glows on "अब",
// lifts with its shadow on "उठाकर", glides south at true size on "असली" (a ruler tag on "साइज़"), India lights on "भारत",
// and Greenland lands on India with a bump on "रखिए".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { ALL_INDIA, F, GreenlandLift, IndiaView, SAFFRON, Tag, lerpFrame } from "./props";

const STATES = Object.keys(ALL_INDIA(""));

const Lift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ab = m.at("ab", 2), ut = m.at("uthakar", 10), as = m.at("asli", 22), sz = m.at("size", 28), bh = m.at("bharat", 36), rk = m.at("rakhiye", 44);
  const frame = lerpFrame(F.wide, F.india, m.lerp([bh - 4, rk + 10], [0, 1]));
  const k = m.lerp([ut, rk], [0.86, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(rk + 2, 8)}>
        <IndiaView frame={frame} dim={0.5} t={m.t}>
          <StateUnion names={STATES} fill={SAFFRON} k={m.lerp([bh, bh + 10], [0.25, 1])} lift={0.2} />
          <g opacity={0.6 + 0.4 * m.pulse(ab + 4, 12)}>
            <GreenlandLift k={k} />
          </g>
        </IndiaView>
      </View>
      <Tag x={540} y={300} k={m.pop(sz, 10)} text="असली साइज़" bg="#ffd84a" size={58} />
      <Tag x={760} y={450} k={m.pop(as, 10) * (1 - m.lerp([rk, rk + 8], [0, 1]))} text="ग्रीनलैंड" size={50} />
    </Stage>
  );
};

export default Lift;
