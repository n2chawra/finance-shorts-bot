// "So which neighbour gets trapped? Not Kazakhstan: it still has a border with Uzbekistan, so it can get out."
// Neighbours light with question marks; Kazakhstan traces with its flag; its southern border glows, a gap ring opens
// on it, Uzbekistan traces with its flag and an arrow runs out through the gap.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { FlowArrow, Ring } from "../../flat/life";
import { AMap, On, QMark, SEA, WEST, WIDE, camMix, pairColors } from "./props";

const Kazakh: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("which", 2), ne = m.at("neighbour", 10), tr = m.at("trapped", 22), ka = m.at("kazakhstan", 38), st = m.at("still", 56), bo = m.at("border", 70), uz = m.at("uzbekistan", 84), ou = m.at("out", 110);
  const cam = camMix(WIDE, WEST, m.lerp([ka - 6, ka + 14], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <AMap cam={cam} colors={{ ...pairColors(1, { lift: 0.4 * m.pulse(tr, 16) }), Kazakhstan: { fill: "#00afca", k: 1, flag: "Kazakhstan", trace: m.lerp([ka, ka + 20], [0, 1]) }, Uzbekistan: { fill: "#1eb53a", k: m.lerp([uz, uz + 8], [0, 1]), flag: "Uzbekistan", trace: m.lerp([uz, uz + 20], [0, 1]) } }}>
          {[[67, 48], [127, 40], [103, 46]].map((c, i) => <On key={i} at={c as [number, number]} draw={(x, y) => <QMark x={x} y={y - 50} size={110} k={m.pop(ne + i * 4) * (1 - m.lerp([ka, ka + 8], [0, 1]))} t={m.t} />} />)}
          <On at={[63.5, 43.2]} draw={(x, y) => <Ring x={x} y={y} r={70} k={m.pop(bo)} hit={bo} color="#ffd166" width={8} />} />
          <MapLabel at={[67, 51]} text="KAZAKHSTAN" size={52} k={m.pop(ka)} hit={st} />
          <MapLabel at={[63.5, 39]} text="UZBEKISTAN" size={46} k={m.pop(uz)} hit={uz} />
          <On at={[66, 46]} draw={(x, y) => <On at={[62.5, 38.8]} draw={(x2, y2) => <FlowArrow from={[x, y]} to={[x2, y2]} k={m.lerp([ou - 16, ou], [0, 1])} hit={ou} width={22} color="#2fa84f" />} />} />
        </AMap>
      </View>
    </Stage>
  );
};
export default Kazakh;
