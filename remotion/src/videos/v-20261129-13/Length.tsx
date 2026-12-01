// "That arc of peaks runs {fact1} kilometres from end to end." A measuring tape starts at Monaco, runs along the peaks
// to the far end, and the length sign shows the figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { ARC, Alps, EU, Line, Map, Signpost, mix, type Frame } from "./props";

const F: Frame = { center: [11.2, 46.0], scale: 3900 };
type Params = { fig?: { len?: string } };

const Length: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const ar = m.at("arc", 2), pe = m.at("peaks", 14), en = m.at("end", 70);
  const tape = m.lerp([ar, en], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={mix(EU, F, m.lerp([ar, en], [0, 1]))}>
          <Alps />
          <Line via={ARC} k={tape} color="#ffd166" width={12} glow={m.pulse(pe + 4, 12) + m.pulse(Math.round(m.fps * 2), 12)} dash="26 14" />
        </Map>
      </View>
      <Signpost x={540} y={640} w={520} text={`${countText(fig.len ?? "", tape)} KM`} size={60} k={m.pop(ar, 11)} />
      <SourceLine p={p} />
    </Stage>
  );
};
export default Length;
