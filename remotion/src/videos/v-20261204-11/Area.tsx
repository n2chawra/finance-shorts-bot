// "Africa covers {af} square kilometres, from Cairo down to Cape Town." Africa traces bright; a sign rises on the
// Sahara on "covers" and its figure counts up; a km² tile stamps on "square"; pins drop on Cairo and Cape Town and a line
// runs down between them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, Tag, View, countText, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { AFRICA, At, CAIRO, CAPE, GOLD, GeoMap, SEA, Sign, africa, between } from "./props";

type Params = { fig?: { area?: string } };

const Area: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const area = (p.beat.params as Params).fig?.area ?? "";
  const af = m.at("africa", 2), cv = m.at("covers", 12), sq = m.at("square", 44), ca = m.at("cairo", 70), no = m.at("north", 78), dn = m.at("down", 86), cp = m.at("cape", 96);
  const cam = m.t < ca ? { center: [20, 10] as [number, number], scale: 620 } : m.t < dn ? between({ center: [20, 10], scale: 620 }, { center: [28, 24], scale: 820 }, m.lerp([ca, ca + 10], [0, 1])) : between({ center: [28, 24], scale: 820 }, AFRICA, m.lerp([dn, cp + 16], [0, 1]));
  const line = m.lerp([dn, cp + 10], [0, 1]);
  return (
    <>
      <Stage p={p} bg={SEA} vignette={0.35}>
        <View zoom={1.0 + m.wave(80, 0.01)} cy={960}>
          <GeoMap cam={cam} colors={{ ...africa(1, m.lerp([af, af + 24], [0, 1]), undefined, 1), Egypt: { fill: m.t >= no ? "#ffd84a" : "#e59a3c", k: 1, trace: m.lerp([no, no + 14], [0, 1]), traceColor: "#ffffff" } }}>
            <At ll={CAIRO}>{(x1, y1) => <At ll={CAPE}>{(x2, y2) => line > 0 ? <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * line} y2={y1 + (y2 - y1) * line} stroke={GOLD} strokeWidth={12} strokeDasharray="30 18" strokeLinecap="round" /> : null}</At>}</At>
            <MapPin at={CAIRO} k={m.pop(ca)} />
            <MapPin at={CAPE} k={m.pop(cp)} />
            <MapLabel at={[31.2, 33.2]} text="CAIRO" size={48} k={m.t >= ca ? 1 : 0} />
            <MapLabel at={[25, -36.5]} text="CAPE TOWN" size={48} k={m.t >= cp ? 1 : 0} />
            <At ll={[14, 14]}>{(x, y) => <Sign x={x} y={y} text={countText(area, m.lerp([cv, cv + 26], [0, 1]))} label="AFRICA" k={m.pop(cv)} w={420} size={70} />}</At>
            <At ll={[14, 14]}>{(x, y) => <Tag x={x + 60} y={y - 120} w={150} h={70} text="KM²" size={48} bg="#ffffff" rot={6} k={m.pop(sq)} />}</At>
          </GeoMap>
        </View>
      </Stage>
      <SourceLine p={p} />
    </>
  );
};
export default Area;
