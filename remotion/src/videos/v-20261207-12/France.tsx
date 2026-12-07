// "France is the biggest of them, and it fills only a slice of this map." Europe: on "France" it traces and fills
// with its flag; on "biggest" a BIGGEST MEMBER sign drops on it; on "fills" it rises off the map; on "slice" a ring
// draws round it as the camera pushes in; on "map" the camera eases back over the union around it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Sign, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { AMap, EUROPE, On, camMix, euColors } from "./props";

const France: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fr = m.at("france", 2), bi = m.at("biggest", 14), fi = m.at("fills", 34), sl = m.at("slice", 50), ma = m.at("map", 66), ch = m.at("channel", 24), me = m.at("mediterranean", 30);
  const cam = camMix(camMix(EUROPE, { center: [4, 48], scale: 2100 }, m.lerp([sl - 4, sl + 12], [0, 1])), { center: [10, 50], scale: 1500 }, m.lerp([ma, m.end + 10], [0, 1]));
  return (
    <Stage p={p} bg="#4f8fa6" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <AMap cam={cam} colors={{ ...euColors(() => 1), France: { fill: "#e8e8f2", k: 1, flag: "France", trace: m.lerp([fr, fr + 20], [0, 1]), lift: 0.7 * m.lerp([fi, fi + 12], [0, 1]) } }}>
          <On at={[2.5, 46.6]} draw={(x, y) => (
            <g>
              <Ring x={x} y={y} r={230} k={m.lerp([sl, sl + 14], [0, 1])} hit={ma} />
              <Sign x={x + 40} y={y - 300} text="BIGGEST MEMBER" w={560} h={110} size={52} color="#f6e2a8" k={m.pop(bi)} hit={sl} />
            </g>
          )} />
          <MapLabel at={[0.5, 50.6]} text="CHANNEL" size={46} type={m.lerp([ch, ch + 10], [0, 1])} />
          <MapLabel at={[5, 41.8]} text="MEDITERRANEAN" size={46} type={m.lerp([me, me + 12], [0, 1])} />
        </AMap>
      </View>
    </Stage>
  );
};
export default France;
