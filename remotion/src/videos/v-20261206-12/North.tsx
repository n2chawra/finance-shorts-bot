// "Canada goes under. So do Greenland, most of Europe and most of Russia." The northern ocean spreads south country
// by country: on "Canada" the sea rolls over Canada and its flag sinks; on "Greenland" Greenland goes under; on
// "Europe" water spreads over northern Europe; on "Russia" the sea sweeps across Russia as the camera pulls back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { MapWater } from "../../flat/water";
import { EMap, NORTH_F, PolarSea, SPACE, Nebula, Stars, WATER_DEEP, mixF, type LL } from "./props";

const EUROPE: LL[] = [...Array.from({ length: 26 }, (_, i) => [-12 + i * 2.2, 46.5 + Math.sin(i * 1.3) * 1.4] as LL), [45, 60], [45, 75], [-12, 75]];

const North: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ca = m.at("canada", 4), gr = m.at("greenland", 40), eu = m.at("europe", 62), ru = m.at("russia", 84);
  const f = mixF({ center: [-75, 55], scale: 560 }, { center: [35, 56], scale: 520 }, m.lerp([gr, ru + 10], [0, 1]));
  const flag = m.lerp([ca, ca + 20], [1, 0]);
  return (
    <Stage p={p} bg={SPACE} vignette={0.3}>
      <Nebula />
      <Stars />
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <EMap f={f} colors={{ Canada: { fill: "#e5b0b0", k: 1, flag: flag > 0.3 ? "Canada" : undefined }, Russia: { fill: "#e8a49a", k: 1, flag: m.t < ru + 16 ? "Russia" : undefined } }}>
          <PolarSea north edge={66} k={1} t={m.t} />
          <MapWater name="Canada" from={[-85, 62]} k={m.lerp([ca, ca + 30], [0, 1])} t={m.t} deep={WATER_DEEP} />
          <MapWater name="Greenland" from={[-40, 80]} k={m.lerp([gr, gr + 24], [0, 1])} t={m.t} deep={WATER_DEEP} seed={1} />
          <MapWater area={EUROPE} from={[10, 70]} k={m.lerp([eu, eu + 24], [0, 1])} t={m.t} deep={WATER_DEEP} seed={2} />
          <MapWater name="Russia" from={[90, 78]} k={m.lerp([ru, ru + 30], [0, 1])} t={m.t} deep={WATER_DEEP} seed={4} />
          <MapLabel at={[-100, 52]} text="CANADA" size={52} k={m.pop(ca)} hit={ca + 10} out={gr + 16} />
          <MapLabel at={[-40, 72]} text="GREENLAND" size={48} k={m.pop(gr)} hit={gr + 10} out={eu} />
          <MapLabel at={[15, 50]} text="EUROPE" size={52} k={m.pop(eu)} hit={eu + 10} />
          <MapLabel at={[80, 58]} text="RUSSIA" size={52} k={m.pop(ru)} hit={ru + 10} />
        </EMap>
      </View>
    </Stage>
  );
};
export default North;
