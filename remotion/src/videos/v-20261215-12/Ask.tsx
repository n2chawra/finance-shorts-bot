// "So how small is the island that ran it all?" Back over the North Atlantic. "So": the camera swings north toward the
// British Isles; "small": the red empire dims; "island": Great Britain glows in its Union Jack; "ran": a question mark
// drops beside it; "all": it wobbles as the camera eases in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { ATLANTIC, EMap, Empire, On, QMark, SEA, UK, WORLD, camMix } from "./props";

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const so = m.at("so", 1), sm = m.at("small", 14), is = m.at("country", 30), ra = m.at("ran", 46), al = m.at("all", 56);
  const near = { center: [-3, 53.5] as [number, number], scale: 2100 };
  const cam = m.t < is ? camMix(WORLD, ATLANTIC, m.lerp([so, is], [0, 1])) : camMix(ATLANTIC, near, m.lerp([is, al + 10], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <EMap cam={cam} colors={{ [UK]: { fill: "#2d4f9e", k: 1, flag: "United Kingdom", trace: m.lerp([is, is + 18], [0, 1]), lift: m.lerp([is, is + 12], [0, 0.6]) } }}>
          <Empire k={1} except={[UK]} o={1 - 0.55 * m.lerp([sm, sm + 12], [0, 1])} hit={so} />
          <On at={[5.5, 57]} draw={(x, y) => <QMark x={x} y={y - 40} k={m.pop(ra)} size={300} />} />
        </EMap>
      </View>
    </Stage>
  );
};
export default Ask;
