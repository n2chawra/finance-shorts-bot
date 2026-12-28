// Bend: "and one metal grows more than the other, so it bends,"
// Close inside the breaker's thermal side: the two-metal strip, the trip bar above its tip, the latch. "metal": the two
// layers part a little and the copper-coloured one lights. "grows": it stretches longer, past the steel layer's end, a
// GROWS MORE tag on it. "other": the steel layer beside it stays short, GROWS LESS, the gap between their ends widening.
// "bends": the layers bond back into one strip, the longer side forces it into an arc and its tip creeps over to the
// trip bar.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { anchors, Breaker, camKeys, HallStage, IllTag, k01, MCB, mcbPoint } from "./props";

const Bend: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const metal = m.at("metal", 3);
  const grows = m.at("grows", 15);
  const other = m.at("other", 40);
  const bends = m.at("bends", 60);
  const A = anchors({ bend: 0.85 });
  const apart = k01(f, metal - 2, 8) * (1 - k01(f, bends - 2, 8));
  const grow = k01(f, grows - 2, 22) * (1 - k01(f, bends - 2, 8));
  const bend = 0.85 * k01(f, bends, 22, (t) => 1 - Math.pow(1 - t, 2));
  const S = MCB.S;
  const top: [number, number, number] = [MCB.strip.x * S, (MCB.strip.y0 + MCB.strip.len) * S, 0];
  return (
    <HallStage f={f} hall={{ work: 1.1 }} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v2821-bend" />
      <Focus at={mcbPoint("strip")} range={0.9} />
      <Breaker f={f} open={1} lever={1} bend={bend} heat={0.35 + 0.4 * k01(f, metal, 20)} stripLit={0.85 * k01(f, metal, 8) * (1 - k01(f, bends, 10))}
        stripApart={apart} stripGrow={grow} coilDim={1} current={0.3} hotPath={1} latchLit={0.4 * k01(f, bends + 14, 8)} hit={[metal, grows, bends]} />
      <Label3D at={[top[0] - 0.03, top[1] + 0.05, 0.1]} offset={[0.42, -0.05, 0.1]} text="GROWS MORE" start={grows + 2} end={bends + 6} px={50} color={TECH.amber} dot={0.01} />
      <Label3D at={[top[0] + 0.03, top[1] - 0.03, 0.1]} offset={[0.42, -0.4, 0.1]} text="GROWS LESS" start={other} end={bends + 6} px={50} color="#cfd6df" dot={0.01} />
      <Label3D at={mcbPoint("trip")} offset={[0.35, 0.32, 0.1]} text="TRIP BAR" start={bends + 8} px={48} color={TECH.white} dot={0.01} />
    </HallStage>
  );
};
export default Bend;
