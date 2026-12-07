// "Forest or desert: which would you live in, if Russia's borders followed its forest?" The forest and desert flags wave
// side by side over the map; a question mark pops between them; a little house pops up; the camera settles back on
// Russia and its border traces again, as at the start (the loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Biome, FOREST, House, Map, Pole, QMark, RUSSIA_F, TAIGA_EU, TAIGA_NA, mix } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fo = m.at("forest", 2), de = m.at("desert", 12), wh = m.at("which", 24), li = m.at("live", 40), ru = m.at("russia's", 54), fl = m.at("followed", 68);
  const ret = m.lerp([ru - 4, m.end], [0, 1]);
  const f = mix({ center: [90, 55], scale: 300 }, RUSSIA_F, ret);
  const forest = 1 - m.lerp([ru, fl + 10], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(90, 0.008)}>
        <Map f={f} colors={{ Russia: { fill: "#d9534f", k: ret, trace: m.lerp([fl - 6, fl + 14], [0, 1]), flag: "Russia" } }}>
          <Biome id="loe" ring={TAIGA_EU} color={FOREST} k={Math.max(0.001, forest)} texture="pine" t={m.t} />
          <Biome id="lon" ring={TAIGA_NA} color={FOREST} k={Math.max(0.001, forest)} texture="pine" t={m.t} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g opacity={1 - m.lerp([ru, ru + 12], [0, 1])}>
          <Pole x={330} y={760} flag="forest" k={m.pop(fo, 12)} t={m.t} s={1.8 + 0.2 * m.pulse(fo + 6, 10)} />
          <Pole x={750} y={760} flag="desert" k={m.pop(de, 12)} t={m.t} s={1.8 + 0.2 * m.pulse(de + 6, 10)} />
          <QMark x={540} y={560} size={120} k={m.pop(wh, 12)} t={m.t} />
          <House x={540} y={900} s={140} k={m.pop(li, 12)} />
        </g>
      </svg>
    </Stage>
  );
};
export default Loop;
