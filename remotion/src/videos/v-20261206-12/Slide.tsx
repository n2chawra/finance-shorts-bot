// "So the water slides downhill, away from the equator, toward the North and South Poles." The world: on "slides"
// two streams of water run off the equator; on "downhill" flow arrows point north and south; on "away" the seas at
// the middle pale; on "North" the top of the map starts filling with water; on "South" the bottom does too.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { BulgeBand, EMap, MapArrow, PolarSea, SPACE, Nebula, Stars, WORLD, mixF } from "./props";

const Slide: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sl = m.at("slides", 6), dn = m.at("downhill", 20), aw = m.at("away", 40), no = m.at("north", 70), so = m.at("south", 90);
  const f = mixF({ center: [-10, 5], scale: 420 }, { center: [5, 12], scale: 380 }, m.lerp([0, m.end], [0, 1]));
  const pale = m.lerp([aw, aw + 20], [0, 1]);
  return (
    <Stage p={p} bg={SPACE} vignette={0.3}>
      <Nebula />
      <Stars />
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <EMap f={f} sea={pale > 0.5 ? "#79b4bd" : "#5f9fae"}>
          <BulgeBand k={0.6 - 0.5 * pale} t={m.t} />
          {[-120, -30, 70, 160].map((lon, i) => <MapArrow key={`n${i}`} from={[lon, 8]} to={[lon, 40]} k={m.lerp([sl + i * 3, dn + 10], [0, 1])} t={m.t} w={20} />)}
          {[-100, -10, 90].map((lon, i) => <MapArrow key={`s${i}`} from={[lon, -8]} to={[lon, -40]} k={m.lerp([sl + i * 3, dn + 10], [0, 1])} t={m.t} w={20} />)}
          <PolarSea north edge={62} k={m.lerp([no, m.end], [0, 0.6])} t={m.t} />
          <PolarSea north={false} edge={-62} k={m.lerp([so, m.end + 10], [0, 0.6])} t={m.t} seed={3} />
          <MapLabel at={[0, 74]} text="NORTH POLE" size={50} k={m.pop(no)} hit={no + 10} />
          <MapLabel at={[20, -50]} text="SOUTH POLE" size={50} k={m.pop(so)} />
        </EMap>
      </View>
    </Stage>
  );
};
export default Slide;
