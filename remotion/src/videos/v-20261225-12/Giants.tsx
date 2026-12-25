// Giants: the shared hill (props.tsx RaceScene); what it shows and on which word is in the beat's params.race.
// A referee stands at the side of the hill in a striped shirt and throws up an arm on "russia".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { RaceScene } from "./props";

const Giants: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("russia", 20);
  const raise = m.lerp([w - 2, w + 10], [0, 1]);
  const ref = (
    <Alive x={985} y={1360} k={1} hit={w} seed="giants" shadow={60}>
      <Char x={985} y={1360 + m.wave(64, 3)} s={95} outfit="shirt" face={m.t >= w ? "worried" : "neutral"}
        armR={[150 * (0.3 + 0.7 * raise), 100]} look={m.t >= w ? [-1, -0.4] : [-1, 0]} />
    </Alive>
  );
  return <RaceScene p={p} extra={ref} />;
};
export default Giants;
