// Two envoys at a treaty on the Atlantic, their flags behind them, the year on the slider; the paper drops between them, Spain's envoy signs on "signature", SIGNED slams, SPAIN ONLY rises over him.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS, col } from "./props";

const Drawn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const es = m.at("spain", 6), pt = m.at("portugal", 14), drew = m.at("drew", 30), sig = m.at("signature", 60);
  const sign = m.lerp([sig - 6, sig + 4], [0, 1]) * (1 - m.lerp([sig + 18, sig + 30], [0, 1]));
  const scrib = Math.sin(m.t / 1.6) * 8 * sign;   // the hand scribbling while it signs
  const point = m.lerp([drew, drew + 8], [0, 1]);
  const envoys = (
    <g>
      <On ll={[-40.5, -9]} draw={(x, y) => (
        <Alive x={x} y={y} k={m.pop(es)} hit={sig} seed="es" shadow={80}>
          <Char x={x} y={y + m.wave(70, 2)} s={150} outfit="shirt" top={col("es")} face={m.t >= sig ? "grin" : "neutral"} blink
            armR={[40 + 85 * sign + scrib, 30 + 50 * sign]} look={[1, m.t >= sig ? 0.4 : 0]} talk={m.t < pt ? 0.4 + 0.4 * Math.sin(m.t / 2.5) : 0} />
        </Alive>
      )} />
      <On ll={[-31.5, -9]} draw={(x, y) => (
        <Alive x={x} y={y} k={m.pop(pt)} hit={drew} seed="pt" shadow={80}>
          <Char x={x} y={y + m.wave(70, 2, 1)} s={150} outfit="shirt" top={col("pt")} face={m.t >= sig ? "worried" : "happy"} blink
            armL={[20 + 90 * point, 20 + 40 * point]} look={[-1, 0]} />
        </Alive>
      )} />
    </g>
  );
  return <EraScene p={p} look={LOOKS.treaty} extra={envoys} />;
};
export default Drawn;
