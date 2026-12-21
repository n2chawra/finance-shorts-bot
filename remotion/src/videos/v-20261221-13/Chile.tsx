// Payoff: "Chile, a ribbon down South America, scores {shape_rank_1_pct}." Chile's cut-out lifts off the coast in its
// flag; on "ribbon" it stands tall in the middle of the frame, on "South" its equal-area circle draws round it, showing
// how little of the thin ribbon sits inside, and on "scores" the lowest score of the whole map stamps on, with a LAST tag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, motion } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { Map, SEA, Scored } from "./props";

const Chile: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { score?: string } }).fig ?? {};
  const ch = m.at("chile", 4), ri = m.at("ribbon", 14), so = m.at("south", 26), sc = m.at("scores", 44);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <g transform={`translate(540 960) scale(${1.02 + 0.04 * m.lerp([0, m.end], [0, 1])}) translate(-540 -960)`}>
        <Map f={{ center: [-68, -33], scale: 900 }} colors={{ Chile: { fill: "#d52b1e", k: 1, flag: "Chile" } }} />
      </g>
      <rect x={0} y={0} width={1080} height={1920} fill="#10202a" opacity={m.lerp([ch, ri + 12], [0, 0.45])} />
      <Scored m={m} name="Chile" flag="Chile" fill="#d52b1e" x={540} y={760} size={860} inAt={ch} circleAt={so} scoreAt={sc + 2} text={fig.score ?? ""} hit={m.at("gap", sc + 30)} label="CHILE" />
      <Stamp x={820} y={420} text="LAST" size={84} k={m.pop(m.at("last", sc + 14))} hit={m.at("last", sc + 14) + 10} rot={-9} />
      <SourceLine p={p} />
    </Stage>
  );
};
export default Chile;
