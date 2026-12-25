// The line still cuts Brazil: it flares and cracks, the huge west glows gold and a NOT PORTUGAL'S stamp slams on it; the map-reader points up from the south-west.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS } from "./props";

const Bigger: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("never", 20);
  const raise = m.lerp([w - 4, w + 8], [0, 1]);
  // the map-reader stands off the action, in the land west of Brazil, and points up at it on "never"
  const who = (
    <On ll={[-62, -24]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="bigger" shadow={70}>
        <Char x={x} y={y + m.wave(64, 3)} s={125} outfit="shirt" face={m.t >= w ? "shock" : "neutral"} blink
          armR={[60 + 85 * raise, 40 + 60 * raise]} look={m.t >= w ? [1, -1] : [1, 0]} />
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.hook} extra={who} />;
};
export default Bigger;
