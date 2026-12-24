// The second partition: Russia and Prussia take more; what is left shrinks.
// A deputy holds the new constitution up over Warsaw on "constitution".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS } from "./props";

const More: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("constitution", 20);
  const raise = m.lerp([w - 2, w + 10], [0, 1]);
  const who = (
    <On ll={[21.4, 49.4]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="more" shadow={70}>
        <Char x={x} y={y + m.wave(64, 3)} s={110} outfit="suit" face={m.t >= w ? "happy" : "neutral"}
          armR={[150 * (0.4 + 0.6 * raise), 110]} look={m.t >= w ? [0, -1] : undefined} />
      </Alive>
    )} />
  );
  void who;   // the realm's own face carries this beat; the figure stays off the crowded map
  return <EraScene p={p} look={LOOKS.partitions} />;
};
export default More;
