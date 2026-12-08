// "Find yours: every country here is coloured by how many clocks it runs." The whole world, the colours sweeping in
// west to east on "every"/"coloured", a magnifying glass sliding across, the legend card dropping in on "clocks".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { WorldMap } from "../../flat/map";
import { Choropleth, Legend as Key } from "../../flat/choropleth";
import { COLORS, Glass, SEA, dataOf } from "./props";

const Legend: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const fi = m.at("find", 2), yo = m.at("yours", 10), ev = m.at("every", 18), co = m.at("coloured", 30), cl = m.at("clocks", 48), ru = m.at("runs", 58);
  const scale = m.lerp([cl, m.end], [172, 200]);
  const gx = m.lerp([fi, m.end], [200, 760]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.0 + m.wave(90, 0.01)}>
        <WorldMap kind="flat" w={p.tl.width} h={p.tl.height} center={[10, 22]} scale={scale} lon0={12} sea={SEA}>
          <Choropleth data={d} k={m.lerp([ev - 6, co + 24], [0, 1])} colors={COLORS} sweep="west" hit={ru} />
        </WorldMap>
        <Glass x={gx} y={m.lerp([fi, m.end], [980, 1020])} r={120} k={m.pop(fi - 4)} hit={yo} />
      </View>
      <Key title="Time zones" data={d} x={60} y={170} k={1} colors={COLORS} hi={m.t > ru ? 0 : undefined} hit={cl} />
    </Stage>
  );
};
export default Legend;
