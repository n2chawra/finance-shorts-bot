// "But how did tiny Liechtenstein end up locked in twice, without losing an inch of its own land?"
// The map whips back west to the Alps; a question mark pops over Liechtenstein; its border traces round; the two
// rings pulse; a ruler lays along its border; the question mark bounces.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Stage, View, motion } from "../../flat/kit";
import { LIECHT, On, QMark } from "./props";
import { AlpsMap } from "./Alps";

const Question: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ho = m.at("how", 2), ti = m.at("tiny", 14), li = m.at("liechtenstein", 24), tw = m.at("twice", 50), inch = m.at("inch", 74), la = m.at("land", 90);
  const rings = 1 + 0.6 * m.pulse(tw + 4, 12);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <AlpsMap t={m.t} pull1={1} pull2={m.lerp([ho, ho + 12], [0.6, 0.2]) + 0.15 * m.lerp([inch, la], [0, -1])} trace={m.lerp([li, li + 24], [0, 1])}
          ring1={1} shut1={1} ring2={1} shut2={1} coasts={0.8} label={m.pulse(li + 4, 10)} glow={Math.min(1, rings - 1)}>
          <On at={LIECHT} draw={(x, y) => (
            <g>
              <QMark x={x} y={y - 240 - 30 * m.pulse(la + 4, 10)} size={150} k={m.pop(ti, 12)} t={m.t} />
              <g opacity={Math.min(1, m.pop(inch, 12))} transform={`rotate(-8 ${x} ${y + 80})`}>
                <Block x={x - 170 + 40 * (1 - m.lerp([inch, inch + 12], [0, 1]))} y={y + 70} w={340} h={44} fill="#f2d48a" r={6} sw={3} />
                {Array.from({ length: 11 }).map((_, i) => <rect key={i} x={x - 160 + i * 32} y={y + 70} width={3} height={i % 5 === 0 ? 26 : 14} fill="#3a2a1a" />)}
              </g>
            </g>
          )} />
        </AlpsMap>
      </View>
    </Stage>
  );
};
export default Question;
