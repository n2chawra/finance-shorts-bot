// Back to today's Poland, the old outline drawing round it again: the first frame.
// The map-reader from the first frame steps back into the gap on "see", ready for the loop.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("see", 20);
  const raise = m.lerp([w - 2, w + 10], [0, 1]);
  const who = (
    <On ll={[25.2, 48.3]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="loop" shadow={70}>
        <Char x={x} y={y + m.wave(64, 3)} s={120} outfit="shirt" face={m.t >= w ? "neutral" : "neutral"}
          armR={[140 * (0.4 + 0.6 * raise), 130]} look={m.t >= w ? [0, -1] : undefined} />
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.hook} extra={who} />;
};
export default Loop;
