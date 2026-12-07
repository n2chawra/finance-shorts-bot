// "So which borders vanish first? Spanish fuses Spain, Mexico and Argentina into one giant country, stretched right
// across the Atlantic Ocean." Over the Atlantic: a question mark pops; the eraser rubs across the Americas; SPANISH
// writes across the ocean; Spain, Mexico and Argentina fill orange with their flags on their words; every
// Spanish-speaking country fills orange with the borders between them gone; dashed arcs join them across the Atlantic.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Arc, Eraser, Map, QMark, SPANISH, SPANISH_C, Word, fuse, type Frame } from "./props";

export const ATL: Frame = { center: [-48, -4], scale: 330 };

const Spanish: React.FC<SceneProps> = (p) => {
  const flag = ["Spain", "Mexico", "Argentina"];
  const m = motion(p);
  const wh = m.at("which", 0), va = m.at("vanish", 10), sp = m.at("spanish", 24), es = m.at("spain", 34), mx = m.at("mexico", 42), ar = m.at("argentina", 52), gi = m.at("giant", 70), at = m.at("atlantic", 90);
  const when: Record<string, number> = { Spain: es, Mexico: mx, Argentina: ar };
  const k = (n: string) => m.lerp([(when[n] ?? gi + 2) - 2, (when[n] ?? gi + 2) + 10], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.lerp([gi, m.end], [0, 0.05])}>
        <Map f={ATL} colors={fuse(SPANISH, SPANISH_C, k, flag)}>
          <Arc a={[-4, 40]} b={[-100, 22]} k={m.lerp([at - 4, at + 16], [0, 1])} color={SPANISH_C} />
          <Arc a={[-4, 40]} b={[-64, -32]} k={m.lerp([at, at + 20], [0, 1])} color={SPANISH_C} lift={0.2} />
        </Map>
      </View>
      <QMark x={560} y={520} size={150} k={m.pop(wh, 11) * (1 - m.lerp([sp, sp + 8], [0, 1]))} t={m.t} />
      <Word x={560} y={680} text="SPANISH" k={m.lerp([sp, sp + 14], [0, 1])} color={SPANISH_C} size={96} />
      <Eraser x={m.lerp([va - 4, sp], [-150, 420])} y={1000} s={240} t={m.t} k={m.lerp([va - 4, va], [0, 1]) * (1 - m.lerp([sp, sp + 8], [0, 1]))} />
    </Stage>
  );
};
export default Spanish;
