// Hook: "What if Kiribati's sea zone turned into land?" Kiribati's atolls across the middle of the Pacific from
// frame 0, glowing; KIRIBATI writes on with its flag; dotted rings of sea draw round each group and fill pale; on
// "land" sand blooms out from every atoll to the edge of the rings.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { KIRI, KIRIBATI_GROUPS, Map, On, Pole, Rings, TARAWA, mix, type LL } from "./props";

export const PAC_BELTS: { name: string; at: LL }[] = [
  { name: "Australia", at: [134, -25] }, { name: "New Zealand", at: [172, -41] }, { name: "Chile", at: [-71, -30] },
  { name: "Peru", at: [-76, -10] }, { name: "Mexico", at: [-102, 23] }, { name: "Papua New Guinea", at: [145, -6] },
];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("what", 2), ki = m.at("kiribati's", 10), se = m.at("sea", 26), zo = m.at("zone", 34), la = m.at("land", 50);
  const dots = m.lerp([se, se + 12], [0, 1]);
  const f = mix({ center: [-168.5, -1.0], scale: 1400 }, KIRI, m.lerp([0, la + 10], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <Map f={f} detail="50m">
          {KIRIBATI_GROUPS.map((g, i) => <Rings key={g.id} id={`h${g.id}`} pts={g.pts} look={{ dots: Math.max(dots, 0.6), land: m.lerp([la + i * 3, la + 14 + i * 3], [0, 1]), glow: m.pulse(wh + i * 3, 14) + 0.6 * m.pulse(zo, 14) }} />)}
          <On at={TARAWA} draw={(x, y) => <Pole x={x + 10} y={y} flag="Kiribati" k={1} t={m.t} s={1.3 + 0.15 * m.pulse(ki, 12)} />} />
          <MapLabel at={[-168, 9.5]} text="KIRIBATI" size={72 + 8 * m.pulse(ki, 12)} k={1} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Flash k={m.pulse(la + 1, 6) * 0.35} /></svg>
    </Stage>
  );
};
export default Hook;
