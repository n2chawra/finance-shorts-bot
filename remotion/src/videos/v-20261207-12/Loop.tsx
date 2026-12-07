// "Bigger union or bigger Canada: which map would you keep? So, what if Canada joined the European Union?" The North
// Atlantic: on "Bigger" Europe, then Canada, light up; on "keep" a question sign swings between them; on "So" the camera
// pulls back over the ocean; on "Canada" its border traces; on "joined" blue paint rolls over it; on "Union" the EU's
// gold stars ring over Canada and Europe as at the start.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { AMap, ATLANTIC, EU_BLUE, On, StarRing, camMix, euColors } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bi = m.at("bigger", 2), ke = m.at("keep", 30), so = m.at("so", 45), ca = m.at("canada", 60), jo = m.at("joined", 70), un = m.at("union", 88);
  const cam = camMix({ center: [-45, 56], scale: 760 }, ATLANTIC, m.lerp([so, so + 20], [0, 1]));
  const paint = m.lerp([jo, un], [0, 1]);
  return (
    <Stage p={p} bg="#4f8fa6" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <AMap cam={cam} colors={{ ...euColors(() => 1, { lift: 0.5 * m.pulse(bi, 14) }), Canada: { fill: EU_BLUE, k: 1, lift: 0.5 * m.pulse(bi + 12, 14), paint: m.t < jo ? 1 : paint, from: [-60, 52], trace: m.lerp([ca, ca + 20], [0, 1]) } }}>
          <On at={[14, 50]} draw={(x, y) => <StarRing x={x} y={y} R={110} r={18} t={m.t} k={m.lerp([un - 6, un + 6], [0, 1])} />} />
          <On at={[-100, 58]} draw={(x, y) => <StarRing x={x} y={y} R={200} r={26} t={m.t} k={m.lerp([un - 6, un + 6], [0, 1])} />} />
        </AMap>
      </View>
      <Sign x={540} y={420} text="?" w={160} h={160} size={110} color="#f6e2a8" k={m.pop(ke) * (1 - m.lerp([so, so + 10], [0, 1]))} hit={ke + 6} />
    </Stage>
  );
};
export default Loop;
