// "Canada, all of it, from the Atlantic coast to the Pacific." The whole of Canada in frame inside the red, the camera
// holding on it. "Canada": it traces round in its flag; "all": it lifts off the map and a gold ring sweeps round it;
// "Atlantic": a pin drops on Newfoundland and a glowing line sets off west across the country; "Pacific": the line
// lands on the British Columbia coast, a second pin drops there and the camera eases in a little on the span.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin, MapRoute } from "../../flat/map";
import { EMap, Empire, On, SEA } from "./props";

const EAST: [number, number] = [-56, 49], WEST: [number, number] = [-126, 50];
const SPAN: [number, number][] = [EAST, [-72, 50], [-90, 53], [-108, 55], WEST];

const Canada: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ca = m.at("canada", 10), al = m.at("all", 18), at = m.at("atlantic", 61), pa = m.at("pacific", 94);
  // one calm frame on the whole country; a small eased push on "Pacific" when the line lands
  const cam = { center: [-93 + m.lerp([pa - 6, pa + 16], [0, -2]), 58.5 - m.lerp([pa - 6, pa + 16], [0, 1.5])] as [number, number], scale: 760 + m.lerp([pa - 6, pa + 16], [0, 50]) };
  const span = m.lerp([at + 4, pa], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.015 * m.pulse(pa + 2, 8)}>
        <EMap cam={cam} colors={{ Canada: { fill: "#d9483b", k: 1, flag: "Canada", trace: m.lerp([ca, ca + 20], [0, 1]), lift: m.lerp([al, al + 12], [0, 0.8]) - m.lerp([pa + 10, pa + 20], [0, 0.4]) } }}>
          <Empire k={1} except={["Canada"]} />
          <On at={[-97, 60]} draw={(x, y) => <Ring x={x} y={y} r={430} ry={250} k={m.lerp([al, al + 16], [0, 1])} hit={pa} out={pa + 16} />} />
          {m.t >= at ? <MapRoute via={SPAN} k={span} color="#ffd84a" width={14} dash /> : null}
          <MapPin at={EAST} r={40} k={m.pop(at)} hit={pa + 4} />
          <MapLabel at={[-64, 44.5]} text="ATLANTIC" size={50} k={m.pop(at + 4)} />
          <MapPin at={WEST} r={40} k={m.pop(pa)} hit={pa + 12} />
          <MapLabel at={[-123, 46]} text="PACIFIC" size={50} k={m.pop(pa + 4)} />
        </EMap>
      </View>
    </Stage>
  );
};
export default Canada;
