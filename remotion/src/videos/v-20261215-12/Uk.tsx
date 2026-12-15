// "The United Kingdom covers only {fact2}." Close on the United Kingdom. "United": it lifts off the map with a shadow;
// "Kingdom": its Union Jack ripples across it as it traces; "covers": an area sign drops beside it; "only": the sign
// punches. The sign stands in the Atlantic north-west of Scotland, the camera pushes in once on "covers" and holds; "dots": white
// dots spread across the island as the figure counts; "settle": it drops back onto the map with a bump.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, countText, motion } from "../../flat/kit";
import { TexturedTerritory } from "../../flat/texture";
import { EMap, Empire, On, SEA, UK } from "./props";

type Params = { fig?: { area?: string } };

const Uk: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const area = (p.beat.params as Params).fig?.area ?? "";
  const un = m.at("united", 2), ki = m.at("kingdom", 12), co = m.at("covers", 26), on = m.at("only", 38);
  const dt = m.at("dots", 70);
  // medium on the island, one eased push in to close on "covers", then a hold while the area counts up
  const cam = { center: [-4.5 + m.lerp([co - 4, co + 20], [0, 0.8]), 54.4] as [number, number], scale: 2000 + m.lerp([co - 4, co + 20], [0, 900]) };
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <EMap cam={cam} colors={{ [UK]: { fill: "#2d4f9e", k: 1, flag: "United Kingdom", lift: m.lerp([un, un + 14], [0, 1]) - m.lerp([m.at("settle", 105), m.at("settle", 105) + 8], [0, 0.8]), trace: m.lerp([ki, ki + 20], [0, 1]) } }}>
          <Empire k={1} except={[UK]} o={0.45} />
          {m.t >= dt ? <TexturedTerritory name="United Kingdom" color="#ffffff" pattern="dots" at={dt} dur={22} gap={18} hit={dt + 24} /> : null}
          <On at={[-9, 58.5]} draw={(x, y) => <Sign x={x} y={y} pole={200} h={120} text={countText(area, m.lerp([co, dt + 24], [0.05, 1]))} size={60} k={m.pop(co)} hit={m.t >= m.at("tick", 126) ? m.at("tick", 126) : on} />} />
        </EMap>
      </View>
    </Stage>
  );
};
export default Uk;
