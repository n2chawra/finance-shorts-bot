// "As a thought experiment, press every peak flat, down to the plains around them. What changes first?" A THOUGHT
// EXPERIMENT sign drops in; a giant press comes down over the arc; the peaks squash one by one until it is flat; the
// plains join up; a question mark pops over the flat land.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Limb, Stage, View, motion } from "../../flat/kit";
import { Alps, EU, Map, QMark, Signpost, mix, type Frame } from "./props";

const N: Frame = { center: [10.8, 46.5], scale: 5200 };

const Flatten: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const th = m.at("thought", 2), pr = m.at("press", 30), pe = m.at("peak", 40), fl = m.at("flat", 50), pl = m.at("plains", 70), ch = m.at("changes", 96);
  const down = m.lerp([pr, pe + 4], [0, 1]) * (1 - m.lerp([fl + 8, fl + 22], [0, 1]));
  const flat = m.lerp([pe, fl + 6], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008) + 0.02 * m.pulse(fl + 4, 6)}>
        <Map f={mix(N, EU, m.lerp([fl, pl + 10], [0, 1]))}>
          <Alps flat={flat} glow={m.pulse(pl + 4, 14)} />
        </Map>
        {m.t >= pr ? (
          <g transform={`translate(0 ${-520 + 420 * down})`} opacity={Math.min(1, m.pop(pr, 10))}>
            <Limb a={[540, -200]} b={[540, 640]} w={60} color="#8a8f9c" sw={5} />
            <Block x={140} y={640} w={800} h={70} fill="#6f7a86" r={10} sw={6} />
          </g>
        ) : null}
      </View>
      <Signpost x={540} y={640} w={640} text="THOUGHT EXPERIMENT" size={52} k={m.pop(th, 11) * (1 - m.lerp([pr - 6, pr + 2], [0, 1]))} />
      <QMark x={540} y={560} size={180} k={m.pop(ch, 12)} t={m.t} />
    </Stage>
  );
};
export default Flatten;
