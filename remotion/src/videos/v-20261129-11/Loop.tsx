// "Liechtenstein or Uzbekistan: which one is harder to get out of? Tiny Liechtenstein never had a coast to lose, and
// still it's locked in, and" -> the hook. Each sign pops up with its flag; a pointer swings between them and taps each;
// the signs fold away and the map settles back on the hook's close framing, the far seas glowing, the padlocks flashing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Limb, Stage, View, motion } from "../../flat/kit";
import { AlpsMap } from "./Alps";
import { Signpost } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const li = m.at("liechtenstein", 2), uz = m.at("uzbekistan", 14), ha = m.at("harder", 30), ou = m.at("out", 42), ti = m.at("tiny", 56),
    co = m.at("coast", 76), lo = m.at("lose", 88), st = m.at("still", 100), lk = m.at("locked", 110);
  const back = m.lerp([ti, m.end - 4], [0, 1]);
  const signs = 1 - m.lerp([ti - 2, ti + 10], [0, 1]);
  const tap = m.t < ou ? Math.sin((m.t - ha) / 6) * 30 * (m.t > ha ? 1 : 0) : m.lerp([ou, ou + 6], [0, -32]) + m.lerp([ou + 8, ou + 14], [0, 64]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(90, 0.01)}>
        <AlpsMap t={m.t} pull1={1 - back} pull2={0.35 * (1 - m.lerp([ti, co + 20], [0, 1]))} trace={m.lerp([co, co + 26], [0, 1])}
          ring1={1} shut1={1 - 0.5 * m.pulse(lk + 2, 6)} ring2={1} shut2={1 - 0.5 * m.pulse(lk + 6, 6)}
          coasts={0.5 + 0.5 * m.lerp([lo, lo + 12], [0, 1])} label={m.pulse(st + 4, 10)} glow={m.pulse(st + 4, 14) + m.pulse(lk + 4, 10)} />
      </View>
      {signs > 0.01 ? (
        <g opacity={signs}>
          <Signpost x={320} y={600} w={460} text="LIECHTENSTEIN" size={46} k={m.pop(li, 11)} flag="Liechtenstein" />
          <Signpost x={760} y={600} w={400} text="UZBEKISTAN" size={46} k={m.pop(uz, 11)} flag="Uzbekistan" />
          <g transform={`rotate(${tap} 540 640)`} opacity={Math.min(1, m.pop(ha, 11))}>
            <Limb a={[540, 640]} b={[540, 520]} w={16} color="#c8102e" sw={4} />
            <path d="M515,530 L540,490 L565,530 Z" fill="#c8102e" stroke="#1d1a2b" strokeWidth={4} />
          </g>
        </g>
      ) : null}
    </Stage>
  );
};
export default Loop;
