// Hook: "Erase the borders of the USA, Canada and Mexico: would Russia lose its crown?" North America from frame 0, the
// three countries in their flags, a pink eraser already hovering on the US-Canada border and Russia across the Pacific
// with a glint of gold. "Erase": the eraser starts rubbing; each country glows on its name; "Russia": the camera pulls
// back west to show Russia, its flag lit; "crown": a gold crown drops onto it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Crown, Eraser, Map, NA, NA_RU, On, RU_FILL, Sea, SEA, SharedBorder, US, flags, mixF } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const er = m.at("erase", 2), bo = m.at("borders", 14), he = m.at("here", 24), ru = m.at("russia", 40), cr = m.at("crown", 60);
  const us = he, ca = he + 3, mx = he + 6;
  const f = mixF(NA, NA_RU, m.lerp([ru - 4, ru + 16], [0, 1]));
  const c = flags();
  c[US] = { ...c[US]!, trace: m.lerp([us, us + 16], [0, 1]) };
  c.Canada = { ...c.Canada!, trace: m.lerp([ca, ca + 16], [0, 1]) };
  c.Mexico = { ...c.Mexico!, trace: m.lerp([mx, mx + 16], [0, 1]) };
  c.Russia = { fill: RU_FILL, k: 1, flag: "Russia", trace: m.lerp([ru, ru + 20], [0, 1]) };
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <Map f={f} colors={c}>
          <Sea />
          <SharedBorder a="Canada" b={US} k={0.6 + 0.4 * m.pulse(bo, 14)} />
          <SharedBorder a={US} b="Mexico" k={0.6 + 0.4 * m.pulse(bo + 6, 14)} />
          <MapLabel at={[150, 66]} text="RUSSIA" size={60} k={m.pop(ru)} hit={cr} />
          <On at={[140, 63]} draw={(x, y) => <Crown x={x} y={y - 120} s={150} k={m.pop(cr)} t={m.t} />} />
          <On at={[-96, 49]} draw={(x, y) => <Eraser x={x} y={y - 60} k={1} rub={m.t > er ? 1 : 0.3} t={m.t} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Hook;
