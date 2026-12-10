// "इतनी ज़मीन पाकर क्या भारतीय अब अमेरिकियों जितनी खुली जगह में रहेंगे?" Two USA maps stacked: the top one, covered in
// India's people, traces on "इतनी" and gets its 'भारतीय' tag on "पाकर"; today's America slides up below with its own few
// people and an 'अमेरिकी' tag on "अमेरिकियों"; a question badge pops between them on "खुली".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { BLUE, Hypo, Question, SAFF, Tag, LOW, TOP, UsMap } from "./props";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const it = m.at("itni", 3), pk = m.at("paakar", 12), am = m.at("americiyon", 24), kh = m.at("khuli", 36);
  const slide = 0;
  return (
    <Stage p={p} bg="#0f2236" vignette={0.3}>
      <View zoom={m.lerp([kh - 4, kh + 16], [1.04, 1.0]) + m.wave(80, 0.01)} cy={m.lerp([kh - 4, kh + 16], [880, 860])}>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#1d4466" />
        <UsMap y={TOP} trace={m.lerp([it, it + 24], [0, 1])} dots={1} mine t={m.t} />
        <g transform={`translate(0 ${slide})`}>
          <UsMap y={LOW} trace={m.lerp([am, am + 24], [0, 1])} dots={m.lerp([am, am + 18], [0, 1])} mine={false} t={m.t} />
        </g>
        <Alive x={760} y={TOP - 190} hit={pk}><Tag x={760} y={TOP - 190} k={m.pop(pk, 8)} text="भारतीय" bg={SAFF} fg="#ffffff" /></Alive>
        <Alive x={250} y={LOW + 200} hit={am + 4}><Tag x={250} y={LOW + 200 + slide} k={m.pop(am, 8)} text="अमेरिकी" bg={BLUE} fg="#ffffff" /></Alive>
        <Alive x={800} y={730} hit={kh}><Question x={800} y={730} k={m.pop(kh, 9)} t={m.t} /></Alive>
      </View>
      <Hypo t={m.t} y={165} />
    </Stage>
  );
};

export default Turn;
