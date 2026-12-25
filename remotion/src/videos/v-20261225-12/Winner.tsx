// Winner: the shared hill (props.tsx RaceScene); what it shows and on which word is in the beat's params.race.
// A referee stands at the side of the hill in a striped shirt and throws up an arm on "zimbabwe".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { RaceScene } from "./props";

const Winner: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("zimbabwe", 20);
  const raise = m.lerp([w - 2, w + 10], [0, 1]);
  const ref = (
    <Alive x={905} y={1330} k={1} hit={w} seed="winner" shadow={60}>
      <Char x={905} y={1330 + m.wave(64, 3)} s={120} outfit="shirt" face={m.t >= w ? "grin" : "neutral"}
        armR={[150 * (0.3 + 0.7 * raise), 100]} look={m.t >= w ? [-1, -0.4] : [-1, 0]} />
    </Alive>
  );
  return <RaceScene p={p} extra={ref} />;
};
export default Winner;
