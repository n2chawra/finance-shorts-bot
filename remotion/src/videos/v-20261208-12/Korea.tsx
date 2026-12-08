// "North Korea escapes too, through its border with South Korea." The camera slides east to Korea; North Korea traces
// with its flag; an arrow runs south out of it across its border; South Korea lights with its flag and an OUT stamp.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { FlowArrow, Stamp } from "../../flat/life";
import { AMap, KOREA, On, SEA, WEST, camMix, pairColors } from "./props";

const Korea: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const no = m.at("north", 2), ko = m.at("korea", 10), es = m.at("escapes", 20), to = m.at("too", 30), bo = m.at("border", 44), so = m.at("south", 56), k2 = m.at("korea2", 64);
  const cam = camMix({ center: [110, 44], scale: 900 }, KOREA, m.lerp([no, ko + 16], [0, 1], (x) => 1 - Math.pow(1 - x, 3)));
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <AMap cam={cam} colors={{ ...pairColors(1), "North Korea": { fill: "#024fa2", k: 1, flag: "North Korea", trace: m.lerp([ko, ko + 20], [0, 1]) }, "South Korea": { fill: "#f4f1ea", k: m.lerp([so, so + 8], [0, 1]), flag: "South Korea", trace: m.lerp([so, so + 20], [0, 1]), lift: 0.4 * m.pulse(bo, 16) } }}>
          <On at={[127, 40.5]} draw={(x, y) => <On at={[127.8, 36.3]} draw={(x2, y2) => <FlowArrow from={[x, y]} to={[x2, y2]} k={m.lerp([es, es + 18], [0, 1])} hit={bo} width={24} color="#2fa84f" />} />} />
          <MapLabel at={[124.2, 41.8]} text="NORTH KOREA" size={48} k={m.pop(ko)} hit={no} />
          <MapLabel at={[129.6, 34.6]} text="SOUTH KOREA" size={48} k={m.pop(k2)} hit={k2} />
        </AMap>
      </View>
      <Stamp x={760} y={420} text="ESCAPES" size={64} k={m.pop(to)} hit={to} rot={-8} />
    </Stage>
  );
};
export default Korea;
