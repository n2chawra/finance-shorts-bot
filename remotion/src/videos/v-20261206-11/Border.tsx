// "Right next door, the land belonged to Britain." Alaska and the land east of it: on "next" the camera slides east
// off Alaska; on "door" the long border line draws itself down the map; on "belonged" the land beyond fills in colour;
// on "Britain" Britain's flag spreads across it and a redcoat soldier stands on the border.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { MapLabel } from "../../flat/map";
import { On, PMap, RU_FILL, SEA, UK_FILL, mixF, ChartGrain } from "./props";

const Border: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ne = m.at("next", 2), dr = m.at("door", 14), be = m.at("belonged", 28), br = m.at("britain", 48), ri = m.at("rival", 70);
  const f = mixF({ center: [-150, 62], scale: 1500 }, { center: [-128, 60], scale: 1100 }, m.lerp([ne, br + 10], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <PMap f={f} colors={{
          Alaska: { fill: RU_FILL, k: 1, flag: "Russia" },
          Canada: { fill: UK_FILL, k: m.lerp([be, be + 14], [0, 1]), trace: m.lerp([dr, dr + 30], [0, 1]), flag: m.t > br ? "United Kingdom" : undefined },
        }}>
          <MapLabel at={[-112, 66]} text="BRITISH LAND" size={58} k={m.pop(br + 4)} hit={br + 10} />
          <On at={[-139.5, 61.5]} draw={(x, y) => (m.t > br - 2 ? <Char x={x} y={y + 40} s={150 * Math.min(1, m.pop(br))} top="#c8202b" pants="#f4f0e6" outfit="suit" hat="#1d1a2b" face={m.t > ri ? "angry" : "neutral"} back={m.t < ri} armR={[160, 10]} /> : null)} />
        </PMap>
      </View>
      <ChartGrain />
    </Stage>
  );
};
export default Border;
