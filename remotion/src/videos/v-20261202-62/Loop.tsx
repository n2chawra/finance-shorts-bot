// "आप ग्रीनलैंड बड़ा समझते थे या भारत? कमेंट कीजिए। और सोचिए," The camera pulls back on "आप" as the wall map's frame returns;
// Greenland and India bob up on their names; a comment bubble pops on "कमेंट"; on "सोचिए" Greenland swells back to its
// wall-map look, as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { ALL_INDIA, Bubble, OnMap, SAFFRON, Tag, WallMap } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ap = m.at("aap", 2), gl = m.at("greenland", 6), bh = m.at("bharat", 14), cm = m.at("comment", 24), so = m.at("sochiye", 38);
  return (
    <Stage p={p} bg="#2b3a2f" vignette={0.3}>
      <View zoom={1.12 - 0.12 * m.lerp([ap, ap + 20], [0, 1]) + m.wave(80, 0.006)}>
        <WallMap gl={{ fill: "#ffffff", lift: 0.3 + 0.5 * m.pulse(gl + 6, 12) + 0.3 * m.pulse(so + 6, 14) }} india={ALL_INDIA(SAFFRON)}>
          <OnMap at={[-41, 74]}>{(x, y) => <Tag x={x} y={y + 30} k={1} text="ग्रीनलैंड" size={52} />}</OnMap>
          <OnMap at={[80, 24]}>{(x, y) => <Tag x={x - 60} y={y - 120 - 20 * m.pulse(bh + 4, 10)} k={1} text="भारत" size={52} bg={SAFFRON} />}</OnMap>
        </WallMap>
      </View>
      <Bubble x={540} y={300} w={680} h={140} k={m.pop(cm, 10)} text="ग्रीनलैंड या भारत?" size={56} o={1 - m.lerp([so, so + 10], [0, 1])} />
    </Stage>
  );
};

export default Loop;
