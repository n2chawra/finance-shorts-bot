// "The biggest country on the map today is Russia, from Europe all the way to the Pacific." The camera swings west over
// the Bering Strait to Russia; its border traces, its flag fills it; the crown bounces on it; EUROPE writes on its west
// end and a bright line runs east across it to the Pacific.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, Stage, View, motion } from "../../flat/kit";
import { MapLabel, useAt } from "../../flat/map";
import { Crown, Map, NA_RU, On, RU_FILL, RUSSIA_F, Sea, SEA, US, flags, mixF, MERGED } from "./props";

const Width: React.FC<{ k: number; hit: number }> = ({ k, hit }) => {
  const at = useAt();
  const a = at([36, 58]), b = at([172, 62]);
  return a && b ? <FlowArrow from={a} to={b} k={k} width={40} hit={hit} /> : null;
};

const Russia: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bi = m.at("biggest", 2), ma = m.at("map", 14), to = m.at("today", 24), ru = m.at("russia", 36), eu = m.at("europe", 56), pa = m.at("pacific", 80);
  const f = mixF(mixF(NA_RU, RUSSIA_F, m.lerp([bi - 4, ma + 10], [0, 1])), { center: [105, 57], scale: 580 }, m.lerp([eu + 6, pa + 6], [0, 1]));
  const c = flags();
  for (const n of ["Canada", US, "Mexico"]) c[n] = { fill: MERGED, k: 1 };
  c.Russia = { fill: RU_FILL, k: 1, trace: m.lerp([ma, ma + 22], [0, 1]), flag: m.t >= to ? "Russia" : undefined };
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={c}>
          <Sea />
          <Width k={m.lerp([eu + 6, pa + 4], [0, 1])} hit={pa} />
          <MapLabel at={[70, 57]} text="EUROPE" size={54} k={m.pop(eu)} />
          <MapLabel at={[140, 52]} text="PACIFIC" size={54} k={m.pop(pa)} fill="#e8f4fa" />
          <MapLabel at={[95, 64]} text="RUSSIA" size={64} k={m.pop(ma)} hit={ru} />
          <On at={[95, 58]} draw={(x, y) => <Crown x={x} y={y - 60 - 40 * m.pulse(ru, 12)} s={200} k={1} t={m.t} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Russia;
