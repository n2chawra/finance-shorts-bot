// Build: "Lesotho, nearly round, scores {shape_pct_lesotho}." Southern Africa: Lesotho traces round inside South Africa
// in its flag, its cut-out lifts off at the centre, its circle draws round on "round" and almost matches it, and the
// computed score stamps on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, motion } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { Map, SEA, Scored, mix } from "./props";

const Lesotho: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { score?: string } }).fig ?? {};
  const le = m.at("lesotho", 4), ne = m.at("nearly", 18), ro = m.at("round", 26), sc = m.at("scores", 36), mt = m.at("match", 78);
  const f = mix({ center: [25, -28], scale: 2200 }, { center: [28.2, -29.6], scale: 5200 }, m.lerp([le, ne + 8], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <Map f={f} colors={{ Lesotho: { fill: "#00209f", k: 0.9, flag: "Lesotho", trace: m.lerp([le, le + 20], [0, 1]), traceColor: "#ffe46b" }, "South Africa": { fill: "#d9a441", k: 0.4 } }} />
      <rect x={0} y={0} width={1080} height={1920} fill="#10202a" opacity={m.lerp([ne - 4, ne + 14], [0, 0.4])} />
      <Scored m={m} name="Lesotho" flag="Lesotho" fill="#00209f" x={540} y={820} size={560} inAt={ne - 3} circleAt={ro} scoreAt={sc + 2} text={fig.score ?? ""} hit={sc + 10} label="LESOTHO" />
      <Stamp x={540} y={330} text="NEARLY A CIRCLE" size={56} k={m.pop(mt)} hit={mt + 8} rot={-7} color="#2f8a4a" />
    </Stage>
  );
};
export default Lesotho;
