// The first partition: Russia, Prussia and Austria each break a piece off.
// A noble in Warsaw; on "veto" they slam a raised hand down; the bribes arrive after.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS } from "./props";

const Bites: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("block", 20);
  const raise = m.lerp([w - 2, w + 10], [0, 1]);
  const who = (
    <On ll={[19.4, 51.6]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="bites" shadow={70}>
        <Char x={x} y={y + m.wave(64, 3)} s={105} outfit="suit" face={m.t >= w ? "angry" : "smirk"}
          armR={[120 * (0.4 + 0.6 * raise), 80]} look={m.t >= w ? [0, -1] : undefined} />
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.partitions} extra={who} />;
};
export default Bites;
