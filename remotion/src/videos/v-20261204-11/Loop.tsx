// "But on the world map on your wall, Greenland still looks as big as Africa." The Greenlands fade out of Africa on
// "world"; the camera pulls back to the whole Mercator map on "wall"; Greenland swells back to its huge drawn size on
// its name and fills in white on "still"; the ruler returns beside it on "big" and Africa lights on its name, the
// picture the video opens on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Graticule, MapLabel, Slide } from "../../flat/map";
import { AFRICA, AF_MID, At, GL_FILL, GeoMap, Ruler, SEA, WORLD, africa, between } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wo = m.at("world", 4), wa = m.at("wall", 20), gr = m.at("greenland", 34), st = m.at("still", 44), bi = m.at("big", 56), af = m.at("africa", 66);
  const cam = between(AFRICA, WORLD, m.lerp([wa - 4, wa + 22], [0, 1]));
  const back = m.lerp([gr, st + 10], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.0 + m.wave(90, 0.008)} cy={960}>
        <GeoMap cam={cam} colors={{ ...africa(m.lerp([af, af + 12], [0.6, 1]), m.lerp([af, af + 24], [0, 1])), Greenland: { fill: GL_FILL, k: 1, flag: "Greenland", trace: m.lerp([st, st + 20], [0, 1]) } }}>
          <Graticule step={15} k={0.55} />
          <g opacity={m.lerp([wo, wo + 12], [0.9, 0])}><Slide name="Greenland" to={AF_MID} k={1} fill={GL_FILL} flag="Greenland" /></g>
          {back < 1 ? <g opacity={1 - back}><Slide name="Greenland" to={AF_MID} k={1 - back} fill={GL_FILL} flag="Greenland" /></g> : null}
          <MapLabel at={[-41, 66]} text="GREENLAND" size={50} k={m.pop(gr + 4)} />
          <MapLabel at={[20, 8]} text="AFRICA" size={56} k={m.pop(af + 2)} />
          <At ll={[-40, 83.3]}>{(_, yTop) => <At ll={[-44, 59.8]}>{(__, yBot) => <At ll={[-6, 72]}>{(x) => <Ruler x={x} y0={yTop} y1={yBot} k={m.pop(bi)} />}</At>}</At>}</At>
        </GeoMap>
      </View>
    </Stage>
  );
};
export default Loop;
