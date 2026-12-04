// "Next, Africa crushes north into Europe, and the whole Mediterranean Sea is squeezed shut." Africa glows and moves
// north with a shake; Europe's coast lights up; MEDITERRANEAN writes on the sea, the sea between them shrinks, and a SHUT
// stamp lands on the crumpled label.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Tag, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { At, Counter, MED, PlateMap, RED, SEA } from "./props";

const Med: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fi = m.at("first", 2), af = m.at("africa", 8), cr = m.at("pushing", 18), eu = m.at("europe", 30), me = m.at("mediterranean", 46), sq = m.at("squeezed", 64), sh = m.at("shut", 76);
  const k = m.lerp([cr, sh + 4], [0, 1]);
  const shake = m.t > cr && m.t < sh + 8 ? Math.sin(m.t * 1.7) * 3 : 0;
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.01)} cy={960 + shake}>
        <PlateMap cam={{ center: [14, 34 + 2 * k], scale: m.lerp([0, sq], [600, 720]) }} s={{ af: k, edge: m.lerp([af, af + 8], [0, 1]) }}
          colors={{ Italy: { fill: "#c3a7cf", k: 1, trace: m.lerp([eu, eu + 20], [0, 1]) }, Spain: { fill: "#e8cf86", k: 1, trace: m.lerp([eu, eu + 20], [0, 1]) }, Greece: { fill: "#8fbfb0", k: 1, trace: m.lerp([eu, eu + 20], [0, 1]) }, France: { fill: "#d49aa6", k: 1 } }}>
          <MapLabel at={[16, 36]} text="MEDITERRANEAN" size={48} k={m.pop(me)} type={m.lerp([me, me + 14], [0, 1])} />
          <MapLabel at={[10, 47]} text="EUROPE" size={52} k={m.pop(eu)} />
          <MapLabel at={[14, 22]} text="AFRICA" size={52} k={m.pop(af)} />
          <At ll={[18, 37]}>{(x, y) => <Tag x={x - 130} y={y - 20} w={260} h={96} text="SHUT" size={64} bg={RED} fg="#ffffff" rot={-8} k={m.pop(sh)} />}</At>
        </PlateMap>
      </View>
      <Counter value="ROUGHLY" label="ONE MODEL" k={0.7 + 0.3 * m.pop(fi)} />
    </Stage>
  );
};
export default Med;
