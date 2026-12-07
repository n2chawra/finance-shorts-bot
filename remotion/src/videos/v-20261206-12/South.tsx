// "Down at the bottom of the world, a second ocean swallows the far south." The camera swings down to the bottom of
// the map: on "bottom" the swing; on "second" a second sea rises from the south edge; on "swallows" it rolls up over
// Antarctica and the southern tips of the land; on "south" it settles, waves lapping.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { EMap, PolarSea, SOUTH_F, SPACE, Nebula, Stars, mixF } from "./props";

const South: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bo = m.at("bottom", 6), se = m.at("second", 30), sw = m.at("swallows", 50), so = m.at("south", 70);
  const f = mixF({ center: [-40, 0], scale: 520 }, SOUTH_F, m.lerp([0, bo + 14], [0, 1]));
  return (
    <Stage p={p} bg={SPACE} vignette={0.3}>
      <Nebula />
      <Stars />
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <EMap f={f}>
          <PolarSea north edge={50} k={1} t={m.t} />
          <PolarSea north={false} edge={-44} k={m.lerp([se, so + 10], [0, 1])} t={m.t} seed={5} />
          <MapLabel at={[-55, -56]} text="SOUTHERN OCEAN" size={52} k={m.pop(sw)} hit={so} />
        </EMap>
      </View>
    </Stage>
  );
};
export default South;
