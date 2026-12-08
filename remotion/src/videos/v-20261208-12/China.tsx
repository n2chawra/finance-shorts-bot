// "Then China adds about {fact2}, almost a whole extra Canada." The camera slides to China in its flag; the area sign
// drops and counts up; Canada's outline slides over China and settles, covering it almost edge to edge.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { Lift, MapLabel } from "../../flat/map";
import { Sign } from "../../flat/life";
import { AMap, CHINA, CN_FILL, RUSSIA, SEA, camMix } from "./props";

type Params = { fig?: { area?: string } };

const China: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const th = m.at("then", 2), ch = m.at("china", 10), ad = m.at("adds", 18), ab = m.at("about", 26), al = m.at("almost", 70), wh = m.at("whole", 80), ex = m.at("extra", 88), ca = m.at("canada", 96);
  const cam = camMix(RUSSIA, CHINA, m.lerp([th, ch + 10], [0, 1], (x) => 1 - Math.pow(1 - x, 3)));
  const slide = m.lerp([al, wh + 4], [0, 1]);
  const s1 = Math.round(2.1 * m.fps), s2 = Math.round(3.0 * m.fps);
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <AMap cam={cam} colors={{ China: { fill: CN_FILL, k: 1, flag: "China", trace: m.lerp([ch, ch + 20], [0, 1]), lift: 0.4 * m.pulse(ad, 14) + 0.3 * m.pulse(s1, 14) }, Russia: { fill: "#8fa6d4", k: 1 } }}>
          <g opacity={0.85 * m.lerp([al - 6, al], [0, 1])}>
            <Lift name="Canada" to={[60 + 44 * slide, 36]} k={1} fill="#e2574c" flag="Canada" flagK={1} />
          </g>
          <MapLabel at={[104, 44.5]} text="CANADA" size={52} k={m.pop(ca)} hit={ca} />
          <MapLabel at={[104, 27]} text="CHINA" size={56} hit={ch} />
          <MapLabel at={[86, 29.5]} text="HIMALAYAS" size={46} k={m.pop(m.at("himalayas", 110))} hit={m.at("himalayas", 110)} />
          <MapLabel at={[124, 31]} text="COAST" size={44} k={m.pop(m.at("coast", 130))} hit={m.at("coast", 130)} />
        </AMap>
      </View>
      <Sign x={540} y={1340} text={`${countText(fig.area ?? "", m.lerp([ab, s2], [0, 1]))}`} w={720} h={120} k={m.pop(ab)} hit={s2} />
    </Stage>
  );
};
export default China;
