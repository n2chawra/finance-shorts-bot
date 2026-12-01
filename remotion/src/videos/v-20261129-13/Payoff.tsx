// "In all, {fact2} square kilometres of Alpine land go flat, and for the first time, Italy's northern border stands on
// open ground." The old Alpine band outlines itself; an area sign counts up; the outline flashes and empties; Italy's
// northern border traces and glows; wind lines sweep across the open ground.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { ARC, Alps, EU, Line, Map, Signpost, mix, type Frame } from "./props";

const N: Frame = { center: [10.4, 46.2], scale: 5200 };
type Params = { fig?: { area?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const al = m.at("all", 2), ap = m.at("alpine", 14), fl = m.at("flat", 70), no = m.at("northern", 96), bo = m.at("border", 106), op = m.at("open", 122);
  const f = mix(EU, N, m.lerp([no - 6, bo + 10], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ Italy: { fill: "#009246", k: m.lerp([no, no + 10], [0.2, 0.7]), trace: m.lerp([no, no + 24], [0, 1]), lift: 0.3 * m.pulse(bo + 4, 12) } }}>
          <Alps flat={m.lerp([al, fl + 8], [0.2, 1])} />
          <Line via={ARC} k={m.lerp([al, al + 18], [0, 1]) * (1 - m.lerp([fl + 6, fl + 20], [0, 1]))} color="#ffb703" width={60} glow={m.pulse(fl + 4, 10) + m.pulse(Math.round(m.fps), 10) + m.pulse(Math.round(m.fps * 2), 10) + m.pulse(ap + 4, 10) + m.pulse(Math.round(m.fps * 5.4), 10)} />
          {m.t >= op ? [0, 1, 2, 3].map((i) => {
            const u = ((m.t - op) * 6 + i * 140) % 700;
            return <path key={i} d={`M${200 + u},${700 + i * 50} q40,-20 80,0 q40,20 80,0`} fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.7} strokeLinecap="round" />;
          }) : null}
        </Map>
      </View>
      <Signpost x={540} y={640} w={560} text={`${countText(fig.area ?? "", m.lerp([al, ap + 10], [0, 1]))} KM²`} size={56} k={m.pop(al, 11)} />
    </Stage>
  );
};
export default Payoff;
