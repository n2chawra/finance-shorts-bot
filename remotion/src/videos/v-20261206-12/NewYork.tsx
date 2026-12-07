// "And New York? Still on the coast, just facing a brand-new sea." The north-east of the United States close: on
// "York" a NEW YORK pin drops on the city; on "coast" the new northern sea's shore draws just past it; on "facing" a
// lighthouse on the shore swings its beam onto the new sea; on "sea" waves lap the new shore.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { MapWater } from "../../flat/water";
import { EMap, Lighthouse, NY, NY_F, On, SPACE, Nebula, Stars, WATER_DEEP, mixF, type LL } from "./props";

const NEWSEA: LL[] = [[-110, 45], [-100, 44.6], [-94, 43.9], [-89, 43.6], [-85, 42.9], [-81.5, 42.5], [-78.5, 41.9], [-76.2, 41.75], [-74.6, 41.55], [-73.2, 41.9], [-71.5, 42.6], [-70, 43.6], [-67.5, 44.4], [-64, 45.6], [-58, 47], [-40, 48], [-40, 78], [-110, 78]];

const NewYork: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const yo = m.at("york", 6), co = m.at("coast", 24), fa = m.at("facing", 50), se = m.at("sea", 70);
  const f = mixF({ center: [-80, 45], scale: 900 }, NY_F, m.lerp([yo, se], [0, 1]));
  return (
    <Stage p={p} bg={SPACE} vignette={0.3}>
      <Nebula />
      <Stars />
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <EMap f={f} colors={{ "United States of America": { fill: "#a9c1e2", k: 1 } }}>
          <MapWater area={NEWSEA} from={[-80, 58]} k={m.lerp([0, co + 20], [0.55, 1])} t={m.t} deep={WATER_DEEP} />
          <MapPin at={NY} k={m.pop(yo)} hit={se} color="#d9452f" r={34} />
          <MapLabel at={[NY[0] - 1.5, NY[1] - 1.4]} text="NEW YORK" size={56} k={m.pop(yo + 4)} hit={co} />
          <On at={[-74.6, 41.75]} draw={(x, y) => <Lighthouse x={x} y={y} s={1.1} aim={m.lerp([fa, fa + 16], [10, -100])} k={m.pop(co)} />} />
        </EMap>
      </View>
    </Stage>
  );
};
export default NewYork;
