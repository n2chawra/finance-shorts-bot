// Beat "Big" of v-20261226-11 on the Europe map stage (Atlas.tsx; layers and camera from the beat's params). On the map:
// a Pole in southern Poland cheers as the ten flood blue (clear of the count sign on Warsaw).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS } from "./props";

const Big: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("countries", 12);
  const lift = m.lerp([w - 2, w + 10], [0, 1]);
  const who = (
    <On ll={[24.0, 50.0]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="big" shadow={60}>
        <Char x={x} y={y + m.wave(64, 3)} s={115} outfit="shirt" face={m.t >= w ? "grin" : "neutral"} armR={[150 * (0.35 + 0.65 * lift), 120]} />
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.today} extra={who} />;
};
export default Big;
