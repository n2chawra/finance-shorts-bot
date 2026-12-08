// "Today only Lesotho, San Marino and the Vatican sit wrapped inside one country. Mongolia would dwarf them all."
// Lesotho's outline drops onto Mongolia at true scale, a small patch; San Marino and the Vatican drop beside it, too
// small to see but for their rings; the camera pulls back and Mongolia glows around three specks.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Lift, MapLabel } from "../../flat/map";
import { Ring } from "../../flat/life";
import { AMap, MONGOLIA, On, SEA, camMix, pairColors } from "./props";

const Speck: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const to = m.at("today", 2), le = m.at("lesotho", 10), sa = m.at("san", 26), va = m.at("vatican", 42), wr = m.at("wrapped", 56), mo = m.at("mongolia", 76), dw = m.at("dwarf", 88), al = m.at("all", 100);
  const cam = camMix({ center: [103, 46.8], scale: 2000 }, MONGOLIA, m.lerp([dw, dw + 20], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.36}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <AMap cam={cam} colors={{ ...pairColors(1), Mongolia: { fill: "#c4272f", k: 1, trace: 1, lift: 0.3 + 0.4 * m.pulse(mo, 16) + 0.3 * m.pulse(m.at("other", 74), 12) + 0.3 * m.lerp([al, al + 10], [0, 1]) } }}>
          <Lift name="Lesotho" to={[99.5, 46.6]} k={1} fill="#00209f" flag="Lesotho" flagK={m.pop(le)} />
          <On at={[99.5, 46.6]} draw={(x, y) => <Ring x={x} y={y} r={70} k={m.pop(le)} hit={m.at("inside", 70)} color="#ffffff" width={7} />} />
          <On at={[104.8, 46.9]} draw={(x, y) => <Ring x={x} y={y} r={36} k={m.pop(sa)} hit={wr + 3} color="#ffffff" width={6} />} />
          <On at={[108.6, 45.6]} draw={(x, y) => <Ring x={x} y={y} r={26} k={m.pop(va)} hit={wr + 6} color="#ffffff" width={6} />} />
          <MapLabel at={[99.5, 44.9]} text="LESOTHO" size={44} k={m.pop(le + 4)} out={dw} />
          <MapLabel at={[104.8, 48.4]} text="SAN MARINO" size={44} k={m.pop(sa + 4)} out={dw} />
          <MapLabel at={[108.6, 44.0]} text="VATICAN" size={44} k={m.pop(va + 4)} out={dw} />
          <MapLabel at={[103, 51.0]} text="MONGOLIA" size={58} k={m.pop(mo)} hit={dw} />
        </AMap>
      </View>
    </Stage>
  );
};
export default Speck;
