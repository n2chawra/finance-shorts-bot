// "So how does that compare with the whole union?" The North Atlantic, Canada left and the union right: on "how" a
// question sign drops in the ocean; on "compare" Canada and then the union pulse; on "whole" the union glows; on
// "union" the sign swings.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { AMap, ATLANTIC, CANADA, EU_BLUE, camMix, euColors } from "./props";

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ho = m.at("how", 4), co = m.at("compare", 14), wh = m.at("whole", 28), un = m.at("union", 36), me = m.at("members", 44), to = m.at("together", 54);
  const cam = camMix(CANADA, ATLANTIC, m.lerp([0, co + 10], [0, 1]));
  return (
    <Stage p={p} bg="#4f8fa6" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <AMap cam={cam} colors={{ ...euColors(() => 1, { lift: 0.6 * m.pulse(co + 10, 14) + 0.3 * m.lerp([wh, wh + 10], [0, 1]) + 0.4 * m.pulse(me, 12) + 0.3 * m.lerp([to, to + 10], [0, 1]), outline: m.t > to ? "#ffd84a" : undefined }), Canada: { fill: EU_BLUE, k: 1, lift: 0.6 * m.pulse(co, 14) } }} />
      </View>
      <Sign x={540} y={420} text="?" w={160} h={160} size={110} color="#f6e2a8" k={m.pop(ho)} hit={un} />
    </Stage>
  );
};
export default Ask;
