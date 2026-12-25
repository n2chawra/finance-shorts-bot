// Spain's envoy at a treaty table in the heart of Brazil, the slider on the year: he signs on "signed", the paper drops, MADRID lands, and a Portuguese settler in the west cheers as it is stamped KEPT.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS, col } from "./props";

const Madrid: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const es = m.at("spain", 10), sig = m.at("signed", es + 12), who = m.at("whoever", 80), lived = m.at("lived", who + 10);
  const sign = m.lerp([sig - 4, sig + 4], [0, 1]) * (1 - m.lerp([sig + 20, sig + 30], [0, 1]));
  const cheer = m.lerp([lived - 2, lived + 6], [0, 1]);
  const cast = (
    <g>
      <On ll={[-53, -15]} draw={(x, y) => (
        <Alive x={x} y={y} k={m.pop(es)} hit={sig} seed="esm" shadow={70}>
          <Char x={x} y={y + m.wave(70, 2)} s={130} outfit="shirt" top={col("es")} face={m.t >= sig ? "grin" : "neutral"} blink
            armR={[40 + 80 * sign + Math.sin(m.t / 1.6) * 8 * sign, 30 + 50 * sign]} look={[1, 0.3]} />
        </Alive>
      )} />
      <On ll={[-60, -15]} draw={(x, y) => (
        <Alive x={x} y={y} k={m.pop(who)} hit={lived} seed="ptm" shadow={70}>
          <Char x={x} y={y + m.wave(50, 4) - 14 * cheer * Math.abs(Math.sin(m.t / 3))} s={120} outfit="shirt" top={col("pt")} face={m.t >= lived ? "happy" : "neutral"} blink
            armR={[30 + 140 * cheer, 20 + 10 * cheer]} armL={[30 + 140 * cheer, 20 + 10 * cheer]} />
        </Alive>
      )} />
    </g>
  );
  return <EraScene p={p} look={LOOKS.madrid} extra={cast} />;
};
export default Madrid;
