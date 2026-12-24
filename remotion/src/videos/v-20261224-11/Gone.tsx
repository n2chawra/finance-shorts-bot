// The third partition: the rest cracks and is swallowed; GONE.
// The last Pole on the map droops on "gone" as the stamp lands.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS } from "./props";

const Gone: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("gone", 20);
  const raise = m.lerp([w - 2, w + 10], [0, 1]);
  const who = (
    <On ll={[17.4, 51.2]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="gone" shadow={70}>
        <Char x={x} y={y + m.wave(64, 3)} s={140} outfit="shirt" face={m.t >= w ? "sad" : "worried"}
          armR={[30 * (0.4 + 0.6 * raise), 20]} look={m.t >= w ? [0, -1] : undefined} />
      </Alive>
    )} />
  );
  void who;   // the realm's own face carries this beat; the figure stays off the crowded map
  return <EraScene p={p} look={LOOKS.partitions} />;
};
export default Gone;
