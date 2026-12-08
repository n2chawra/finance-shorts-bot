// "Giant map or trapped neighbour: which surprised you more? Merge them again and ask:" The merged country glows, then
// Mongolia's padlock flashes; a question mark swings between them; the merged country splits back into Russia and
// China in their flags and the camera eases back to the hook's framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { AMap, ASIA, On, Padlock, QMark, SEA, WIDE, camMix, pairColors } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const gi = m.at("giant", 2), ma = m.at("map", 10), tr = m.at("trapped", 22), ne = m.at("neighbour", 30), su = m.at("surprised", 44), me = m.at("merge", 66), ag = m.at("again", 74), as = m.at("ask", 84);
  const split = m.t >= me ? 0 : 1;
  const sw = Math.sin(m.t / 8) * 160 * m.lerp([su, su + 6], [0, 1]) * (1 - m.lerp([me, me + 6], [0, 1]));
  const cam = camMix(WIDE, ASIA, m.lerp([me, as + 10], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <AMap cam={cam} colors={{ ...pairColors(split, { lift: 0.4 * (m.pulse(gi, 16) + m.pulse(ma, 14)) + 0.5 * m.pulse(ag, 14) }), Mongolia: { fill: "#c4272f", k: 1, flag: "Mongolia", lift: 0.5 * m.pulse(ne, 16) } }}>
          <On at={[103, 46.8]} draw={(x, y) => <Padlock x={x} y={y} s={90 * (1 + 0.3 * m.pulse(tr, 12))} k={1 - m.lerp([me, me + 8], [0, 1])} />} />
          <On at={[100, 58]} draw={(x, y) => <QMark x={x + sw} y={y} size={130} k={m.pop(su) * (1 - m.lerp([me, me + 8], [0, 1]))} t={m.t} />} />
          <MapLabel at={[100, 64]} text="RUSSIA" size={60} k={m.pop(ag)} hit={as} />
          <MapLabel at={[103, 33]} text="CHINA" size={60} k={m.pop(ag + 4)} hit={as} />
        </AMap>
      </View>
      <Flash k={0.35 * m.pulse(me, 8)} />
    </Stage>
  );
};
export default Loop;
