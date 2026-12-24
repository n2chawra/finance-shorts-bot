// The old Poland-Lithuania fills in, reaching east into today's Belarus and Ukraine.
// A herald strides across today's Belarus inside the old outline; on "reached" they throw an arm east.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS } from "./props";

const Bigger: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("reached", 20);
  const raise = m.lerp([w - 2, w + 10], [0, 1]);
  const who = (
    <On ll={[23.0, 48.6]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="bigger" shadow={70}>
        <Char x={x} y={y + m.wave(64, 3)} s={120} outfit="shirt" face={m.t >= w ? "happy" : "neutral"}
          armR={[95 * (0.4 + 0.6 * raise), 70]} look={m.t >= w ? [0, -1] : undefined} />
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.first} extra={who} />;
};
export default Bigger;
