// "Next, Ireland and Ivory Coast: the same three colours, just flipped." The Atlantic from Ireland to West Africa,
// each country traced in its flag on its name, both flags rise on poles, Côte d'Ivoire's turns over and matches Ireland's.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Map, On, Pole, SEA, camMix } from "./props";

const A = { center: [-12, 30] as [number, number], scale: 1250 };
const B = { center: [-9, 31] as [number, number], scale: 1450 };

const Ireland: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ne = m.at("next", 1), ir = m.at("ireland", 8), iv = m.at("ivory", 22), co = m.at("coast", 28), cl = m.at("colours", 40), ju = m.at("just", 54), fl = m.at("flipped", 62);
  const cam = camMix(A, B, m.lerp([ne, ir + 14], [0, 1]));
  const flip = m.lerp([ju, fl + 6], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={m.lerp([fl - 6, fl + 14], [1.02, 1.1])} cy={m.lerp([fl - 6, fl + 14], [960, 860])}>
        <Map w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale}
          colors={{ Ireland: { fill: "#169b62", k: 1, flag: "Ireland", trace: m.lerp([ir, ir + 20], [0, 1]), lift: 0.3 }, "Côte d'Ivoire": { fill: "#f77f00", k: m.lerp([iv - 4, iv + 6], [0, 1]), flag: "Côte d'Ivoire", trace: m.lerp([iv, co + 18], [0, 1]), lift: 0.3 } }}>
          <MapLabel at={[-8, 50.2]} text="IRELAND" size={50} hit={ir} />
          <MapLabel at={[-5.5, 4]} text="CÔTE D'IVOIRE" size={46} k={m.pop(co)} />
          <On at={[-24, 47]} draw={(x, y) => <Pole name="Ireland" x={x} y={y} w={230} k={m.pop(cl - 2)} hit={fl} />} />
          <On at={[-24, 14]} draw={(x, y) => <Pole name="Côte d'Ivoire" x={x} y={y} w={230} k={m.pop(cl + 4)} flip={flip} hit={fl} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Ireland;
