// "First, it bought Louisiana from France, and the map doubled."
// The land west of the river under a pale ghost with a French flag already on it: the track's knob starts to slide on
// "First"; a FOR SALE tag drops onto that land on "bought"; the Louisiana Purchase paints in gold from New Orleans up to
// the Rockies and LOUISIANA lands on it on "Louisiana"; the French flag turns over to the US flag on "France"; the
// camera pulls back on "map" and on "doubled" the old strip lights gold round its edge, the new land flashes and a ×2 stamp slams
// between them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stamp, Stage, Tag, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Realm } from "../../flat/history";
import { FlagSwap, GrowMap, MAIN, RING, River, SEA, Track, US, camMix } from "./props";

const Louisiana: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fi = m.at("first", 10), bo = m.at("bought", 24), lo = m.at("louisiana", 31), fr = m.at("france", 51), ma = m.at("map", 70), dbl = m.at("doubled", 77);
  const fill = m.lerp([lo - 2, lo + 20], [0, 1]);
  const cam = camMix({ center: [-97, 40.5], scale: 1350 }, MAIN, m.lerp([ma - 6, ma + 14], [0, 1]));
  const flash = m.pulse(dbl + 4, 10);
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={1.04 + m.wave(90, 0.006)}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={{ louisiana: fill }}>
          <Realm names={[US]} within={RING.east} fill="#ffe066" opacity={0.75 * flash} />
          <Realm names={[US]} within={RING.east} fill="none" edge="#ffd84a" opacity={m.lerp([dbl - 2, dbl + 6], [0, 1])} hit={dbl + 2} />
          <Realm names={[US]} within={RING.louisiana} fill="#ffe066" k={fill} from={[-90.2, 30]} opacity={0.85 - 0.5 * m.lerp([fr + 8, ma], [0, 1]) + 0.4 * flash} hit={dbl} edge="#1d1a2b" />
          <River k={1} t={m.t} />
          <FlagSwap at={[-101, 43.5]} flag="France" k={m.pop(fi - 8)} swap={fr} t={m.t} s={1.15} />
          <MapLabel at={[-99, 38.2]} text="LOUISIANA" size={64} k={m.pop(lo + 4)} hit={dbl} />
        </GrowMap>
      </View>
      <Tag x={400} y={1080} w={300} h={90} text="FOR SALE" rot={-6} k={m.pop(bo)} hit={lo} out={fr + 6} />
      <Stamp x={700} y={640} text="×2" size={110} k={m.pop(dbl)} rot={-10} />
      <Track u={m.lerp([fi, fi + 30], [0, 0.125])} k={1} hit={fi} />
    </Stage>
  );
};
export default Louisiana;
