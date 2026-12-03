// "And the Amazon rainforest, {amazon} square kilometres, breaks away as a country of its own, spilling from Brazil into
// Peru and Colombia." The camera crosses to South America; the Amazon river draws in; the rainforest paints bright
// green; the sign drops in; a crack runs round it and it lifts off; a jungle flag pops up; Brazil, Peru and Colombia
// glow with their flags under it, one on each word.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { AMAZON, AMERICA_S, Biome, JUNGLE, Map, On, Pole, Sign, mix, type LL } from "./props";

type Params = { fig?: { amazon?: string } };
const RIVER: LL[] = [[-73.2, -3.8], [-70, -3.5], [-65, -3.2], [-60, -3.1], [-55, -2.3], [-51, -1.0], [-49.5, -0.2]];

const Amazon: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const amazon = (p.beat.params as Params).fig?.amazon ?? "";
  const an = m.at("and", 2), am = m.at("amazon", 8), ra = m.at("rainforest", 18), sq = m.at("square", 50), br = m.at("breaks", 70), ow = m.at("own", 90), bz = m.at("brazil", 106), pe = m.at("peru", 116), co = m.at("colombia", 126);
  const f = mix(mix({ center: [-30, 5], scale: 330 }, AMERICA_S, m.lerp([an, am + 10], [0, 1])), { center: [-64, -3], scale: 820 }, m.lerp([br - 4, br + 16], [0, 1]) - m.lerp([bz - 4, co], [0, 0.8]));
  const g = (at: number) => ({ fill: "#e9d4a2", k: m.lerp([at, at + 8], [0, 0.7]), trace: m.lerp([at, at + 12], [0, 1]) * (1 - m.lerp([at + 24, at + 34], [0, 1])) });
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f} lon0={0} political={0.3} colors={{ Brazil: { ...g(bz), flag: "Brazil" }, Peru: { ...g(pe), flag: "Peru" }, Colombia: { ...g(co), flag: "Colombia" } }}>
          <Biome id="ama" ring={AMAZON} color={JUNGLE} k={m.lerp([ra - 2, ra + 16], [0, 1])} from={[-60, -3]} texture="leaf" t={m.t} glow={m.pulse(sq, 12) + m.lerp([br, br + 8], [0, 1])} lift={m.lerp([br, br + 12], [0, 1])} />
          <MapRoute via={RIVER} k={m.lerp([am, am + 20], [0, 1])} color="#2f8fc9" width={10} dash={false} />
          <MapLabel at={[-62, 1.8]} text="AMAZON" size={64 + 8 * m.pulse(am + 4, 12)} k={m.pop(am, 12)} />
          <MapLabel at={[-50, -8.5]} text="BRAZIL" size={52} k={m.pop(bz, 12)} />
          <MapLabel at={[-75.5, -9.5]} text="PERU" size={52} k={m.pop(pe, 12)} />
          <MapLabel at={[-73.5, 5.8]} text="COLOMBIA" size={52} k={m.pop(co, 12)} />
          <On at={[-63, -6]} draw={(x, y) => <Pole x={x} y={y} flag="jungle" k={m.pop(ow, 12)} t={m.t} s={1.5} />} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sign x={540} y={430} label="KM² OF RAINFOREST" value={countText(amazon, m.lerp([sq, sq + 22], [0.5, 1]))} k={m.pop(sq - 4, 12)} pulse={m.pulse(br, 10)} w={560} />
      </svg>
    </Stage>
  );
};
export default Amazon;
