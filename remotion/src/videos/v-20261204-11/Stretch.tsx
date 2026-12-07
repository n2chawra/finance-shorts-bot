// "But there was a price: to keep those lines straight, he stretched the land, more and more the farther it sits from
// the equator." A price tag drops on the map; Mercator's grid draws on on "lines"; on "stretched" the bands toward the
// poles redden as their parallels spread; Greenland lifts and pulses on "land"; the red deepens band by band on "more";
// the camera rides north on "farther"; the equator draws on in yellow on "equator" as it pulls back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Tag, View, motion } from "../../flat/kit";
import { Graticule, MapLabel } from "../../flat/map";
import { At, GL_FILL, GeoMap, POLE, RED, SEA, WORLD, between } from "./props";

const Stretch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pr = m.at("price", 6), li = m.at("lines", 30), st = m.at("stretched", 50), la = m.at("land", 62), mo = m.at("more", 74), fa = m.at("farther", 90), eq = m.at("equator", 116);
  const cam = m.t < eq - 4 ? between(WORLD, POLE, m.lerp([fa - 4, fa + 20], [0, 1])) : between(POLE, WORLD, m.lerp([eq - 4, eq + 18], [0, 1]));
  const heat = m.lerp([st, st + 14], [0, 0.6]) + m.lerp([mo, mo + 20], [0, 0.4]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.01)} cy={960}>
        <GeoMap cam={cam} colors={{ Greenland: { fill: GL_FILL, k: 1, flag: "Greenland", lift: m.lerp([la, la + 10], [0, 1]) * (0.7 + 0.3 * m.wave(18, 1)), trace: m.lerp([la, la + 20], [0, 1]), traceColor: RED } }}>
          <Graticule step={10} k={m.lerp([li, li + 26], [0, 1])} stretch={heat} equator={m.lerp([eq, eq + 12], [0, 1])} />
          <MapLabel at={[-41, 66]} text="GREENLAND" size={50} k={m.pop(la + 2)} />
          <MapLabel at={[-20, 3.5]} text="EQUATOR" size={46} k={m.pop(eq + 6)} fill="#ffd84a" />
          <At ll={[-62, 47]}>{(x, y) => <Tag x={x - 150} y={y - 50} w={300} h={100} text="PRICE" size={64} bg={RED} fg="#ffffff" rot={-10} k={m.pop(pr)} />}</At>
        </GeoMap>
      </View>
    </Stage>
  );
};
export default Stretch;
