// After the Second World War the whole country slides west onto today's outline.
// A figure on the east edge pushes the whole country west on "shifted".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS } from "./props";

const Shift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("shifted", 20);
  const raise = m.lerp([w - 2, w + 10], [0, 1]);
  const who = (
    <On ll={[26.6, 48.7]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="shift" shadow={70}>
        <Char x={x} y={y + m.wave(64, 3)} s={110} outfit="shirt" face={m.t >= w ? "worried" : "neutral"}
          armR={[95 * (0.4 + 0.6 * raise), 90]} look={m.t >= w ? [0, -1] : undefined} />
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.west} extra={who} />;
};
export default Shift;
