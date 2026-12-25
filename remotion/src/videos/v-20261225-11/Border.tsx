// The treaty paper crumples on "named" and falls away, the gold line is shoved west across Brazil on "leapt", and today's Brazil traces round in its flag; the old line stays a ghost.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS, Paper } from "./props";

const Border: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const n = m.at("named", 25), lp = m.at("leapt", n + 20);
  const crush = m.lerp([n, n + 10], [0, 1]);
  const fall = m.lerp([lp - 6, lp + 14], [0, 1]);
  const paper = (
    <On ll={[-42, -18]} draw={(x, y) => fall >= 1 ? null : (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={n} seed="paper" shadow={0}>
        <g opacity={1 - fall} transform={`translate(0 ${fall * fall * 260}) rotate(${crush * 24 + fall * 40} ${x} ${y}) translate(${x} ${y}) scale(${1 - 0.45 * crush} ${1 - 0.6 * crush}) translate(${-x} ${-y})`}>
          <Paper x={x} y={y} s={2.0} t={m.t} />
        </g>
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.today} extra={paper} />;
};
export default Border;
