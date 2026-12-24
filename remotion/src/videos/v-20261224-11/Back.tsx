// Poland returns after the First World War, filling back in round Warsaw.
// A Pole cheers at Warsaw on "returned" as the red fills back in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS } from "./props";

const Back: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("returned", 20);
  const raise = m.lerp([w - 2, w + 10], [0, 1]);
  const who = (
    <On ll={[25.0, 49.0]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="back" shadow={70}>
        <Char x={x} y={y + m.wave(64, 3)} s={115} outfit="shirt" face={m.t >= w ? "grin" : "neutral"}
          armR={[150 * (0.4 + 0.6 * raise), 120]} look={m.t >= w ? [0, -1] : undefined} />
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.return} extra={who} />;
};
export default Back;
