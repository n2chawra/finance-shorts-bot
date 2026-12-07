// "अब ऑस्ट्रेलिया को उठाकर, असली साइज़ में भारत पर रखिए। ये हर बॉर्डर से बाहर निकल जाता है।" Wide over the Indian Ocean:
// Australia glows on "अब", lifts with its shadow on "उठाकर" and glides north at true size (a ruler tag on "असली"), lands on
// India with a bump on "रखिए", spills past the sea and the neighbours on "हर", and arrows point out on "बाहर".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { AusLift, F, GOLD, IndiaView, NIGHT, OutArrow, SAFFRON, STATES, Tag, lerpFrame } from "./props";

const Lift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ab = m.at("ab", 2), ut = m.at("uthakar", 10), as = m.at("asli", 20), rk = m.at("rakhiye", 40), hr = m.at("har", 52), bh = m.at("bahar", 62);
  const frame = lerpFrame(lerpFrame(F.far, F.india, m.lerp([as, rk + 8], [0, 1])), F.over, m.lerp([hr - 2, bh + 10], [0, 1]));
  const k = m.lerp([ut, rk], [0, 1]);
  const arrows = m.lerp([bh, bh + 14], [0, 1]);
  return (
    <Stage p={p} bg={NIGHT} vignette={0.4}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.05 * m.pulse(rk + 2, 8)}>
        <IndiaView frame={frame} t={m.t} dim={0.15}>
          <StateUnion names={STATES} fill={SAFFRON} lift={0.2} />
          <g opacity={0.75 + 0.25 * m.pulse(ab + 4, 12)}><AusLift k={k} /></g>
          <g opacity={0.35 + 0.35 * m.pulse(hr + 4, 14)}><StateUnion names={STATES} fill="none" trace={1} traceColor={GOLD} /></g>
        </IndiaView>
      </View>
      {[[540, 700, -90], [880, 960, 0], [200, 960, 180], [540, 1260, 90]].map(([x, y, a], i) => (
        <OutArrow key={i} x={x!} y={y!} a={a!} k={arrows * (1 + 0.1 * Math.sin(m.t / 6 + i))} len={110} />
      ))}
      <Alive x={540} y={300} hit={rk}><Tag x={540} y={300} k={m.pop(as, 10)} text="असली साइज़" bg={GOLD} size={58} /></Alive>
    </Stage>
  );
};

export default Lift;
