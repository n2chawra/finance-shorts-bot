// Hook: "Norway fails a circle test on its fjords. One fails worse." Frame 0: Norway's outline already lifted off the
// map as a big paper cut-out in its flag, its equal-area circle drawn round it, the fjord-cut land outside the circle
// glowing. A FAIL stamp slams on "fails", the fjords pulse on "fjords", and on "One" a "?" sign drops beside it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, motion } from "../../flat/kit";
import { Sign, Stamp } from "../../flat/life";
import { CircleFit, shapeOf } from "../../flat/shapes";
import { HS, HX, HY, Map, SEA, mix } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fa = m.at("fails", 10), ci = m.at("circle", 18), fj = m.at("fjords", 40), on = m.at("one", 60), wo = m.at("worse", 72);
  const f = mix({ center: [14, 63], scale: 1500 }, { center: [12, 64], scale: 1700 }, m.lerp([0, m.end], [0, 1]));
  // on "fjords" a bright line races round the cut-out's ragged coast, before the circle closes on it
  const sh = shapeOf("Norway", HS, 0.3);
  const tr = m.lerp([fj - 2, fa + 8], [0, 1]);
  const trO = 1 - m.lerp([ci + 8, ci + 16], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <g opacity={0.8}><Map f={f} colors={{ Norway: { fill: "#ba0c2f", k: 0.6, flag: "Norway" } }} /></g>
      <rect x={0} y={0} width={1080} height={1920} fill="#10202a" opacity={0.22} />
      <g transform={`translate(${HX} ${HY}) scale(${1 + 0.04 * m.pulse(fj + 4, 10) + 0.03 * m.pulse(fa + 3, 8) + m.wave(70, 0.008)}) rotate(${m.wave(90, 0.6) + 3 * m.lerp([on, on + 12], [0, 1]) * (1 - 0.4 * m.lerp([wo, wo + 16], [0, 1]))}) translate(${-HX} ${-HY})`}>
        <CircleFit name="Norway" x={HX} y={HY} size={HS} k={m.lerp([ci - 6, ci + 10], [0.75, 1])} fill="#ba0c2f" flag="Norway" hit={m.t >= wo ? wo : fj} label="NORWAY" islands={0.3} bold={1} />
        {sh && tr > 0 && trO > 0 ? (
          <g transform={`translate(${HX} ${HY})`} opacity={trO} data-probe="skip">
            <path d={sh.d} fill="none" stroke="#ffe46b" strokeOpacity={0.4} strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${tr} 1`} />
            <path d={sh.d} fill="none" stroke="#ffe46b" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${tr} 1`} />
          </g>
        ) : null}
      </g>
      <Stamp x={290} y={600} text="FAIL" size={104} k={m.pop(fa)} hit={ci + 10} rot={-10} />
      <Sign x={860} y={1200} text="?" size={140} w={170} h={170} pole={110} k={m.pop(on - 2)} hit={wo} seed="q" color="#ffe46b" />
    </Stage>
  );
};
export default Hook;
