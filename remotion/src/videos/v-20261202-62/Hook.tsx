// Hook: "स्कूल के मैप पर ग्रीनलैंड भारत से बड़ा क्यों दिखता है?" Frame 0: the school's world wall map, Greenland huge and white at
// the top, India small and saffron below. A pointer swings in on "स्कूल", Greenland and India light with their tags on their
// names, the pointer taps Greenland and it pulses on "बड़ा", a question mark pops on "क्यों".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { ALL_INDIA, OnMap, Pointer, Question, SAFFRON, Tag, WallMap } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sc = m.at("school", 2), mp = m.at("map", 8), gl = m.at("greenland", 14), bh = m.at("bharat", 24), bd = m.at("bada", 30), ky = m.at("kyun", 38);
  const tap = m.pulse(bd + 2, 10);
  return (
    <Stage p={p} bg="#2b3a2f" vignette={0.3}>
      <View zoom={1.0 + m.lerp([bd, m.end], [0, 0.12]) + m.wave(80, 0.006)} cy={m.lerp([bd, m.end], [960, 900])}>
        <WallMap gl={{ fill: "#ffffff", trace: m.lerp([gl, gl + 20], [0, 1]), lift: 0.3 + 0.5 * tap }} india={ALL_INDIA(SAFFRON)}>
          <OnMap at={[-41, 74]}>{(x, y) => <Tag x={x} y={y + 30 + 6 * m.pulse(mp + 2, 8)} k={1 + 0.2 * m.pulse(gl + 2, 10)} text="ग्रीनलैंड" size={52} />}</OnMap>
          <OnMap at={[80, 24]}>{(x, y) => <Tag x={x - 60} y={y - 120} k={1 + 0.2 * m.pulse(bh + 2, 10)} text="भारत" size={52} bg={SAFFRON} />}</OnMap>
          <OnMap at={[-20, 48]}>{(x, y) => <Question x={x + 120} y={y} k={m.pop(ky, 10)} r={70} />}</OnMap>
        </WallMap>
        <Pointer x={330} y={760} k={m.lerp([sc, sc + 14], [0.55, 1])} tap={tap} />
      </View>
    </Stage>
  );
};

export default Hook;
