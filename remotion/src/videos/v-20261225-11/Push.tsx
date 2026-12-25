// Portugal's king by Cape Verde shoves the line: a gold arrow west, the line itself slides west across the sea from near Africa onto Brazil, the leagues sign swings in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { Crown, LOOKS, col } from "./props";

const Push: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const k = m.at("king", 6);
  const w = m.at("pushed", 20);
  // wind-up (arm back), then the shove on "pushed", leaning into it
  const wind = m.lerp([w - 8, w - 1], [0, 1]) * (1 - m.lerp([w, w + 6], [0, 1]));
  const shove = m.lerp([w, w + 7], [0, 1]);
  const s = 150;
  const king = (
    <On ll={[-30, 8]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(k)} hit={w} seed="king" shadow={80}>
        <g transform={`rotate(${-8 * shove + 4 * wind} ${x} ${y})`}>
          <Char x={x} y={y + m.wave(64, 3)} s={s} outfit="shirt" top={col("pt")} face={m.t >= w ? "grin" : "happy"} blink
            armL={[20 + 75 * shove - 10 * wind, 10 + 80 * shove]} armR={[20 + 30 * wind, 20]} look={[-1, 0]} />
          <Crown x={x} y={y + m.wave(64, 3) - 2.78 * s + 6} s={0.85} t={m.t} />
        </g>
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.treaty} extra={king} />;
};
export default Push;
