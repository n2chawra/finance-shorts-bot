// Hook: "Your map draws Greenland as big as Africa. It's a trick." Mercator's world map from frame
// 0, its grid faint; Greenland traces white with its flag on its name, a ruler stands beside it on "big", slides down
// beside Africa as Africa fills on its name, and a TRICK? stamp lands on "trick".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, SourceLine, Stage, Tag, View, motion } from "../../flat/kit";
import { Graticule, MapLabel } from "../../flat/map";
import { At, GL_FILL, GeoMap, RED, Ruler, SEA, WORLD, africa, between, mix } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const mp = m.at("map", 2), gl = m.at("greenland", 8), bg = m.at("big", 30), af = m.at("africa", 44), tr = m.at("trick", 70);
  const cam = between(WORLD, { center: [-8, 30], scale: 360 }, m.lerp([0, m.end], [0, 1]));
  const slide = m.lerp([af, af + 18], [0, 1]);
  return (
    <>
      <Stage p={p} bg={SEA} vignette={0.35}>
        <View zoom={1.0 + m.wave(90, 0.008)} cy={960}>
          <GeoMap cam={cam} colors={{
            Greenland: { fill: GL_FILL, k: 1, trace: m.lerp([gl, gl + 24], [0, 1]), flag: "Greenland" },
            ...africa(m.lerp([af, af + 14], [0.4, 1]), m.lerp([af, af + 26], [0, 1])),
          }}>
            <Graticule step={15} k={0.55 + 0.45 * m.pulse(mp + 6, 12)} />
            <MapLabel at={[-41, 66]} text="GREENLAND" size={50} k={m.pop(gl + 4)} />
            <MapLabel at={[20, 8]} text="AFRICA" size={56} k={m.pop(af + 4)} />
            <At ll={[-40, 83.3]}>{(_, yTop) => (
              <At ll={[-44, 59.8]}>{(__, yBot) => (
                <At ll={[-6, 72]}>{(xg) => (
                  <At ll={[50, 0]}>{(xa, ya) => {
                    const h = yBot - yTop;
                    const x = mix(xg, xa, slide), y0 = mix(yTop, ya - h / 2, slide);
                    return <Ruler x={x} y0={y0} y1={y0 + h} k={m.pop(bg)} />;
                  }}</At>
                )}</At>
              )}</At>
            )}</At>
            <At ll={[20, 22]}>{(x, y) => <Tag x={x - 170} y={y - 60} w={340} h={110} text="TRICK?" size={72} bg={RED} fg="#ffffff" rot={-8} k={m.pop(tr)} />}</At>
          </GeoMap>
        </View>
        <Flash k={m.pulse(tr + 3, 5) * 0.2} />
      </Stage>
      <SourceLine p={p} />
    </>
  );
};
export default Hook;
