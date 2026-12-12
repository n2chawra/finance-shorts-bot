// Loop: "Sea or neighbours: which is yours? Comment, and look again at Brazil." The whole coloured world: the
// no-neighbour islands flash on "sea", the rest on "neighbours", the magnifier slides across on "yours", the legend
// lifts on "Comment", and the camera pushes in on Brazil in its flag, back to the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Legend } from "../../flat/choropleth";
import { Magnifier } from "../../flat/studied";
import { COLORS, NbMap, SEA, camMix, dataOf } from "./props";
import { ATL } from "./Hook";

const WIDE = { center: [10, 26] as [number, number], scale: 180 };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const se = m.at("sea", 2), ne = m.at("neighbours", 16), yo = m.at("yours", 34), co = m.at("comment", 46), br = m.at("brazil", 76);
  // the push back to the first frame starts on "look again" so it lands eased, not snapped
  const cam = camMix(WIDE, ATL, m.lerp([br - 20, m.end - 2], [0, 1]));
  const none = Object.keys(d.values).filter((n) => d.values[n] === d.values.Australia);
  const land = Object.keys(d.values).filter((n) => d.values[n] !== d.values.Australia);
  const gx = m.lerp([yo, br - 22], [290, 700]), gy = 930 + m.wave(50, 14);
  const focus = m.t < ne ? none : m.t < yo ? land : undefined;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        {/* a real magnifying glass: it slides across the map on "yours" and the countries under it grow, then it
            closes before the push in on Brazil */}
        <Magnifier focus={[gx, gy]} r={170} zoom={1.9} start={yo} out={br - 22}>
          <NbMap w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale} data={d} focus={focus} dim={m.t < yo ? 0.6 * Math.min(1, (m.t - se + 1) / 6) : 0} hit={m.t < ne ? se : ne}
            flagged={{ Brazil: { flag: "Brazil", trace: m.lerp([br, br + 20], [0, 1]), lift: 0.3 } }} />
        </Magnifier>
      </View>
      <Legend title="Land neighbours" data={d} x={60} y={150} k={1} colors={COLORS} size={44} hit={co} />
    </Stage>
  );
};
export default Loop;
