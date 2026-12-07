// "In all that land, Russia held just a few small fur-trading posts along the coast, like Sitka." Alaska's southern
// coast: on "land" the empty interior darkens; on "posts" tiny log forts pop up along the coast; on "coast" a trader
// walks the shore with furs; on "Sitka" the camera pushes into Sitka, its fort and flag, SITKA writes on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { ALASKA_F, Fort, KODIAK, On, PMap, RU_FILL, SEA, SITKA, SITKA_F, STMICHAEL, Trader, UNALASKA, mixF, ChartGrain } from "./props";

const Posts: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const la = m.at("land", 6), po = m.at("posts", 40), co = m.at("coast", 66), si = m.at("sitka", 90), he = m.at("held", 24), cp = m.at("capital", 110);
  const f = mixF(ALASKA_F, SITKA_F, m.lerp([si - 6, si + 24], [0, 1]));
  const dark = m.lerp([la, la + 14], [0, 1]);
  const forts = [STMICHAEL, UNALASKA, KODIAK, SITKA];
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <PMap f={f} colors={{ Alaska: { fill: dark > 0.5 ? "#c9b48a" : RU_FILL, k: 1, flag: dark > 0.5 ? undefined : "Russia" } }}>
          <MapLabel at={[-150, 65.5]} text="EMPTY LAND" size={52} k={m.pop(la + 6)} />
          {forts.map((at, i) => <On key={i} at={at} draw={(x, y) => <Fort x={x} y={y} s={i === 3 ? 1.1 + 0.25 * m.lerp([cp, cp + 10], [0, 1]) : 0.8} k={m.pop(po + i * 5)} t={m.t} />} />)}
          <On at={[-147, 60.6]} draw={(x, y) => (m.t > co - 4 ? <Trader x={x + m.lerp([co, m.end], [0, 140])} y={y} s={0.9} t={m.t} /> : null)} />
          <MapPin at={[-150.5, 61.2]} k={m.pop(he)} hit={he + 10} color="#d9452f" />
          <MapLabel at={[SITKA[0] + 0.9, SITKA[1] - 0.8]} text="SITKA" size={56} type={m.lerp([si, si + 14], [0, 1])} hit={si + 16} />
        </PMap>
      </View>
      <ChartGrain />
    </Stage>
  );
};
export default Posts;
