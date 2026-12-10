// Hook: "AMERICA in country shapes. Only one's American."
// Night sky over a dim world map: the seven cut-outs already stand as A-M-E-R-I-C-A and bounce on "AMERICA", their dim
// letter outlines light up gold behind them on "country", their flags fill in on "shapes", the camera pushes in on "Only" and a
// big question mark drops over the word on "one".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Ghost, LETTERS, NIGHT, NightMap, Piece } from "./props";

const Word: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const am = m.at("america", 2), sp = m.at("country", 18), sh = m.at("shapes", 34), on = m.at("only", 50), one = m.at("one", 58);
  const zoom = m.lerp([on - 2, on + 18], [1.0, 1.18]) + m.wave(90, 0.006);
  return (
    <Stage p={p} bg={NIGHT}>
      <View zoom={zoom} cx={500} cy={m.lerp([on - 2, on + 18], [900, 860])}>
        <NightMap />
        {LETTERS.map((l, i) => <Ghost key={i} l={l} k={1} lit={m.lerp([sp + i * 2, sp + i * 2 + 10], [0.35, 1])} />)}
        {LETTERS.map((l, i) => <Piece key={`p${i}`} l={l} flagK={m.lerp([sh + i * 2, sh + i * 2 + 10], [0.35, 1])} hit={am + i * 3} />)}
        <Alive x={460} y={300} k={m.pop(one - 2)} hit={one + 8} idle={0.8} seed="q">
          <text x={460} y={300} fontFamily="Poppins" fontWeight={900} fontSize={260} textAnchor="middle" dominantBaseline="central" fill="#ffd84a" stroke="#1d1a2b" strokeWidth={12} paintOrder="stroke" transform={`rotate(${8 * Math.sin(m.t / 6)} 460 300)`}>?</text>
        </Alive>
      </View>
    </Stage>
  );
};
export default Word;
