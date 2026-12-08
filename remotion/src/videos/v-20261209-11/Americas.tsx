// "In the Americas, Canada, Mexico and Brazil each run several." North America close, each country's card popping
// on its name; the camera glides south on "Brazil", which traces in its flag; the three cards punch on "several".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Callout, Legend } from "../../flat/choropleth";
import { COLORS, SEA, TZMap, camMix, dataOf } from "./props";

const NA = { center: [-98, 42] as [number, number], scale: 560 };
const SA = { center: [-62, -16] as [number, number], scale: 620 };

const Americas: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const am = m.at("americas", 2), ca = m.at("canada", 14), me = m.at("mexico", 24), br = m.at("brazil", 36), ea = m.at("each", 46), se = m.at("several", 56);
  const cam = camMix(NA, SA, m.lerp([br - 6, br + 20], [0, 1]));
  const W = p.tl.width, H = p.tl.height;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <TZMap w={W} h={H} center={cam.center} scale={cam.scale * m.lerp([am, m.end], [1, 1.06])} data={d}
          flagged={{ Canada: { flag: "Canada", trace: m.lerp([ca, ca + 20], [0, 1]) }, Mexico: { flag: "Mexico", trace: m.lerp([me, me + 20], [0, 1]) }, Brazil: { flag: "Brazil", k: m.lerp([br, br + 10], [0, 1]), trace: m.lerp([ea - 4, ea + 20], [0, 1]), lift: 0.3 } }}>
          <Callout name="Canada" text={d.text?.Canada} k={m.pop(ca)} out={br - 4} w={W} h={H} dy={-200} minY={520} />
          <Callout name="Mexico" text={d.text?.Mexico} k={m.pop(me)} out={br - 4} w={W} h={H} dy={-120} dx={-120} minY={520} />
          <Callout name="Brazil" text={d.text?.Brazil} k={m.pop(br + 8)} hit={se} w={W} h={H} dy={-260} minY={520} />
        </TZMap>
      </View>
      <Legend title="Time zones" data={d} x={60} y={150} k={1} colors={COLORS} hi={m.t > se ? 2 : undefined} />
    </Stage>
  );
};
export default Americas;
