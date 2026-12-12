// Hook: "One European country touches Brazil. Find yours." Frame 0: Brazil big in its
// flag on the coloured world, Europe top right; a question mark drops on Europe and a dashed arc crosses the Atlantic,
// Brazil traces round, its land border glows, then the camera pulls back and a magnifier slides over the map.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { Legend } from "../../flat/choropleth";
import { TexturedTerritory } from "../../flat/texture";
import { COLORS, Glass, NbMap, On, QMark, SEA, camMix, dataOf } from "./props";

export const ATL = { center: [-24, 16] as [number, number], scale: 470 };
const WIDE = { center: [0, 30] as [number, number], scale: 245 };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const eu = m.at("european", 8), br = m.at("brazil", 30), fi = m.at("find", 46), co = m.at("yours", 70), la = br + 10;
  // a slow, weighted pull back that starts on "Brazil." and lands on "yours" (no jump)
  const cam = camMix(ATL, WIDE, m.lerp([fi - 12, fi + 30], [0, 1]));
  const W = p.tl.width, H = p.tl.height;
  const gx = m.lerp([co - 4, m.end], [260, 760]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + m.wave(90, 0.01)}>
        <NbMap w={W} h={H} center={cam.center} scale={cam.scale} data={d} hit={co}
          flagged={{ Brazil: { flag: "Brazil", trace: m.lerp([br, br + 22], [0, 1]), lift: 0.3 + 0.3 * m.pulse(la, 16) } }}>
          <TexturedTerritory name="Brazil" detail="110m" at={la} dur={20} color="#ffd84a" opacity={0.3} hit={fi} />
          <MapRoute via={[[8, 48], [-12, 30], [-30, 12], [-48, -4]]} k={m.lerp([0, br + 6], [0.3, 1])} color="#ffd84a" width={12} dash />
          <MapLabel at={[-52, -12]} text="BRAZIL" size={64} hit={br} />
          <On at={[10, 52]} draw={(x, y) => <QMark x={Math.min(Math.max(x, 220), 860)} y={Math.max(Math.min(y, 1200), 330)} size={250} k={m.pop(-10)} hit={eu} t={m.t} />} />
          <On at={[10, 44]} draw={(x, y) => <MapLabel at={[10, 44]} text="EUROPE" size={56} k={m.pop(-6)} hit={eu + 4} />} />
        </NbMap>
        <Glass x={gx} y={1150 + m.wave(50, 14)} r={95} k={m.pop(co)} hit={co + 10} />
      </View>
      <Legend title="Land neighbours" data={d} x={60} y={150} k={1} hit={fi} colors={COLORS} size={44} />
    </Stage>
  );
};
export default Hook;
