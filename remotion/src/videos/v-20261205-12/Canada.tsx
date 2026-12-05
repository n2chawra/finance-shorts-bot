// "Canada comes second, but it's only 58% of Russia's size. Can anything make up the rest?" Canada and Russia across the
// Arctic; Canada traces with its flag; a silver runner-up medal hangs on it; a tall meter labelled RUSSIA rises, Canada's
// share filling it in red to its figure; the empty rest flashes; a question mark drops into the gap.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { CA_FILL, Crown, Map, Medal, Meter, On, QMark, RU_FILL, Sea, SEA, flags } from "./props";

type Params = { fig?: { ca?: string } };

const Canada: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ca = (p.beat.params as Params).fig?.ca ?? "";
  const share = (parseFloat(ca) || 0) / 100;
  const cn = m.at("canada", 2), se = m.at("second", 18), on = m.at("only", 34), si = m.at("size", 56), mk = m.at("make", 80), re = m.at("rest", 100);
  const c = flags(0.6);
  c.Canada = { fill: CA_FILL, k: 1, flag: "Canada", trace: m.lerp([cn, cn + 20], [0, 1]) };
  c.Russia = { fill: RU_FILL, k: 1, flag: "Russia" };
  const f = { center: [-118 + m.lerp([cn, m.end], [3, -3]), 62] as [number, number], scale: 660 * (m.t > si ? 1 + 0.06 * m.lerp([si, si + 14], [0, 1]) : 1) };
  const gapFlash = m.pulse(mk, 14);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={c}>
          <Sea />
          <MapLabel at={[-112, 61]} text="CANADA" size={56} k={m.pop(cn)} hit={se} />
          <On at={[-105, 66]} draw={(x, y) => <Medal x={x} y={y - 120} k={m.pop(se)} text="★" t={m.t} />} />
        </Map>
        <Meter x={760} y={360} w={150} h={520} k={m.pop(on)} mark="RUSSIA" t={m.t}
          layers={[{ level: share * m.lerp([on + 4, si + 6], [0, 1]), color: CA_FILL, label: m.t > si ? ca : undefined }, { level: (1 - share) * gapFlash * 0.999, color: "#ff6b5a" }]} />
        <QMark x={835} y={555} size={80} k={m.pop(re)} t={m.t} />
      </View>
    </Stage>
  );
};
export default Canada;
