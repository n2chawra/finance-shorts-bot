// Hook: "Dig down from Argentina and you come out in China." Frame 0: Argentina big in its flag with a spade already
// over it and the dashed tunnel line starting; the spade bites on "Dig", Argentina traces on its name, on "come" it
// flips through the Earth (Antipode) while the camera pulls back and rides with it, and lands on China on "China".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { Antipode } from "../../flat/antipode";
import { TexturedTerritory } from "../../flat/texture";
import { FILL, GeoMap, On, SEA, Shovel, camMix, flagged, inOut, linear } from "./props";

export const ARG = { center: [-62, -30] as [number, number], scale: 560 };
const WIDE = { center: [22, 2] as [number, number], scale: 235 };
export const CN = { center: [110, 37] as [number, number], scale: 560 };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const dg = m.at("dig", 2), ar = m.at("argentina", 14), co = m.at("come", 40), cn = m.at("china", 70);
  // the flip starts just before "come" and lands on "China"; the camera pulls back slowly from "and" so the world
  // opens out under the tunnel instead of jumping
  const flip = m.lerp([co - 10, cn], [0, 1], inOut);
  const cam = camMix(camMix(ARG, WIDE, m.lerp([co - 26, cn - 2], [0, 1], linear)), CN, m.lerp([cn - 4, m.end], [0, 1], inOut));
  const W = p.tl.width, H = p.tl.height;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <GeoMap w={W} h={H} center={cam.center} scale={cam.scale}
          colors={{ Argentina: flagged("Argentina", ar, m.t, { lift: 0.3 }), Mongolia: { fill: "#c4272f", flag: "Mongolia", k: m.lerp([cn, cn + 8], [0, 1]) }, China: { fill: FILL.China!, flag: "China", k: m.lerp([cn - 6, cn + 6], [0, 1]), trace: m.lerp([cn, cn + 18], [0, 1]) } }}>
          <TexturedTerritory name="Argentina" detail="110m" at={ar} dur={20} color="#ffd84a" opacity={0.3} hit={co} />
          <MapRoute via={[[-64, -35], [-40, -20], [0, 0], [60, 20], [112, 33]]} k={m.lerp([0, cn], [0.12, 1])} color="#ffd84a" width={12} dash />
          <Antipode name="Argentina" k={flip} fill={FILL.Argentina} flag="Argentina" ghost={m.lerp([co, co + 10], [0, 1])} hit={cn} />
          <MapLabel at={[-64, -46]} text="ARGENTINA" size={56} hit={ar} />
          <MapLabel at={[104, 26]} text="CHINA" size={60} k={m.pop(cn)} />
          <MapLabel at={[103, 50]} text="MONGOLIA" size={52} k={m.pop(cn + 8)} />
          <On at={[-63, -30]} draw={(x, y) => <Shovel x={x + 60} y={y - 20} k={m.lerp([co, co + 8], [1, 0])} hit={dg} t={m.t} />} />
        </GeoMap>
      </View>
    </Stage>
  );
};
export default Hook;
