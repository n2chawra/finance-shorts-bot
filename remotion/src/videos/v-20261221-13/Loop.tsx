// Loop: "Simplified map. Draw every fjord, and Norway fails harder." A SIMPLIFIED MAP stamp lands on the vintage map;
// on "Draw every fjord" a bright line races round Norway's ragged coast; on "Norway" its cut-out rises off the map to
// the hook's spot with its circle drawing round to the hook's open arc, so the last frame is the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, motion } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { CircleFit } from "../../flat/shapes";
import { HS, HX, HY, Map, SEA, mix } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const si = m.at("simplified", 4), ma = m.at("map", 14), no = m.at("norway", 26), co = m.at("comes", 34);
  // "Draw every fjord" runs between "map" and "Norway": the coast traces round, then retracts as the cut-out lifts
  const trace = m.lerp([ma + 14, no - 6], [0, 1]) * (1 - m.lerp([no + 2, no + 16], [0, 1]));
  const rise = m.pop(no - 4, 14, 120);
  const fade = m.lerp([no - 4, no + 8], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <g opacity={0.8}><Map f={mix({ center: [16, 62], scale: 1250 }, { center: [14, 63], scale: 1500 }, m.lerp([si, no + 6], [0, 1]))} colors={{ Norway: { fill: "#ba0c2f", k: 0.6 + 0.3 * m.pulse(no - 8, 10), flag: "Norway", trace, traceColor: "#ffe46b" } }} /></g>
      <rect x={0} y={0} width={1080} height={1920} fill="#10202a" opacity={0.22} />
      <Stamp x={540} y={420} text="SIMPLIFIED MAP" size={70} k={m.pop(si)} hit={ma} out={no} rot={-6} color="#2f6fb5" />
      {m.t >= no - 4 ? (
        <g opacity={fade} transform={`translate(0 ${(1 - Math.min(1, rise)) * 90}) translate(${HX} ${HY}) scale(${0.85 + 0.15 * Math.min(1.02, rise)}) translate(${-HX} ${-HY})`}>
          <CircleFit name="Norway" x={HX} y={HY} size={HS} k={m.lerp([no, co + 6], [0, 0.75])} fill="#ba0c2f" flag="Norway" label="NORWAY" islands={0.3} bold={1} />
        </g>
      ) : null}
    </Stage>
  );
};
export default Loop;
