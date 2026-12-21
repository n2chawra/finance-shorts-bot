// Build: "Ragged coasts sink Canada to {shape_pct_canada}, chunky Russia to {shape_pct_russia}, worse than thin Gambia."
// The top of the world on an Arctic map: Canada's and Russia's ragged Arctic coasts trace round on "Ragged" and
// "coasts", a red arrow pushes down on "sink", Canada's cut-out lifts with its circle and score, then Russia's, and on
// "Gambia" the thin river strip drops in above them with a ROUNDER stamp.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, motion } from "../../flat/kit";
import { WorldMap } from "../../flat/map";
import { FlowArrow, Stamp } from "../../flat/life";
import { Cutout } from "../../flat/shapes";
import { SEA, SeaMarks, Scored } from "./props";

const Coasts: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { ca?: string; ru?: string } }).fig ?? {};
  const ra = m.at("ragged", 4), co = m.at("coasts", 12), si = m.at("sink", 22), ca = m.at("canada", 32), ru = m.at("russia", 70), ga = m.at("gambia", 110), ch = m.at("chunky", 60), wo = m.at("worse", 96), th = m.at("thin", 104);
  const drop = 34 * m.lerp([wo, wo + 10], [0, 1]) - 14 * m.pulse(wo + 12, 6);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <g transform={`translate(540 900) scale(${1.04 + 0.06 * m.lerp([0, si + 10], [0, 1])}) rotate(${m.lerp([0, m.end], [0, 6])}) translate(-540 -900)`}>
        <WorldMap w={1080} h={1920} kind="arctic" look="vintage" political={0.4} sea={SEA} clip={40} colors={{
          Canada: { fill: "#d52b1e", k: 0.9, flag: "Canada", trace: m.lerp([ra, ra + 22], [0, 1]), traceColor: "#ffe46b" },
          Russia: { fill: "#1c57a5", k: 0.9, flag: "Russia", trace: m.lerp([co, co + 26], [0, 1]) * (1 - m.pulse(ch, 3)) + m.pulse(ch, 3), traceColor: "#ffe46b", lift: m.pulse(ch + 4, 10) },
        }}>
          <SeaMarks />
        </WorldMap>
      </g>
      <rect x={0} y={0} width={1080} height={1920} fill="#10202a" opacity={m.lerp([si - 4, si + 14], [0, 0.62]) + m.lerp([ru, ru + 14], [0, 0.12])} />
      <FlowArrow from={[540, 360]} to={[540, 600]} k={m.lerp([si, si + 10], [0, 1])} width={60} color="#e8453c" hit={ca} out={ca + 8} seed="sink" />
      <g transform={`translate(0 ${drop})`}>
      <Scored m={m} name="Canada" flag="Canada" fill="#d52b1e" x={300} y={850} size={500} inAt={ca - 6} circleAt={ca} scoreAt={ca + 4} text={fig.ca ?? ""} hit={wo + 2} label="CANADA" />
      <Scored m={m} name="Russia" flag="Russia" fill="#1c57a5" x={760} y={1060} size={560} inAt={ru - 10} circleAt={ru - 8} scoreAt={ru - 6} text={fig.ru ?? ""} hit={m.at("ice", ru + 30)} label="RUSSIA" />
      </g>
      <path d="M290,430 C400,410 470,450 560,430 S720,410 800,430" fill="none" stroke="#7cc6e8" strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={`${m.lerp([th, th + 12], [0, 1])} 1`} opacity={1 - m.lerp([ga + 6, ga + 14], [0, 1])} />
      <Cutout name="Gambia" x={540} y={430} size={540} k={m.pop(ga - 2)} fill="#3a7728" flag="Gambia" hit={ga + 8} label="GAMBIA" islands={0.3} />
      <Stamp x={830} y={300} text="ROUNDER" size={60} k={m.pop(ga + 8)} hit={ga + 16} rot={-8} color="#2f8a4a" />
    </Stage>
  );
};
export default Coasts;
