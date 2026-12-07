// "Today its members cover about {fact2} square kilometres, from Portugal to Finland." Europe close: on "Today" the
// camera arrives over Europe; on "members" the members light up blue one after another; on "cover" an area board
// drops; on "square" it rolls up to the union's area; on "Portugal" Portugal flashes with a pin; on "Finland" Finland.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Ticker, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { AMap, ATLANTIC, EUROPE, EU_BLUE, camMix, euColors } from "./props";

type Params = { fig?: { area?: string } };

const Members: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const area = (p.beat.params as Params).fig?.area ?? "";
  const to = m.at("today", 2), me = m.at("members", 14), co = m.at("cover", 30), sq = m.at("square", 60), po = m.at("portugal", 80), fi = m.at("finland", 100);
  const cam = camMix(ATLANTIC, EUROPE, m.lerp([to, me + 10], [0, 1]));
  return (
    <Stage p={p} bg="#4f8fa6" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <AMap cam={cam} colors={{ ...euColors((_, i) => m.lerp([me + i * 1.2, me + i * 1.2 + 6], [0.15, 1])),
          Portugal: { fill: EU_BLUE, k: 1, flag: "Portugal", lift: 0.6 * m.pulse(po, 16), trace: m.lerp([po, po + 16], [0, 1]) },
          Finland: { fill: EU_BLUE, k: 1, flag: "Finland", lift: 0.6 * m.pulse(fi, 16), trace: m.lerp([fi, fi + 16], [0, 1]) } }}>
          <MapPin at={[-8.6, 39.6]} k={m.pop(po)} hit={po + 6} r={30} />
          <MapPin at={[26, 63]} k={m.pop(fi)} hit={fi + 6} r={30} />
          <MapLabel at={[-8, 42.5]} text="PORTUGAL" size={50} k={m.pop(po)} />
          <MapLabel at={[26, 66.5]} text="FINLAND" size={50} k={m.pop(fi)} />
        </AMap>
      </View>
      <Ticker x={200} y={380} w={600} h={190} label="THE UNION, KM²" value={area} at={sq} k={m.pop(co)} hit={po} />
    </Stage>
  );
};
export default Members;
