// "Now the map looked almost like today's Spain. Only Portugal, out west, was still on its own." The camera pulls back
// to the whole peninsula; the pieces settle (red and gold, all under one royal family); Spain's outline traces round
// them; Portugal fills with its own flag, PORTUGAL writes on and a Portuguese flag waves on Lisbon.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Crown, GOLD, IBERIA, LISBON, Map, Old, On, Pole, RED, SpainFlag, mix, type KId, type KLook } from "./props";

const Shape: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const no = m.at("now", 2), ma = m.at("map", 10), al = m.at("almost", 22), sp = m.at("spain", 40), fa = m.at("family", 50), kn = m.at("know", 46), pc = m.at("piece", 48), po = m.at("portugal", 56), we = m.at("west", 70), ow = m.at("own", 88);
  const st: Partial<Record<KId, KLook>> = {
    castile: { k: 1, glow: m.pulse(ma, 14) + m.pulse(pc, 10) }, aragon: { k: 1, glow: m.pulse(ma + 4, 14) + m.pulse(pc + 3, 10) },
    granada: { k: 1, to: RED, join: 1, glow: m.pulse(ma + 8, 14) }, navarre: { k: 1, to: GOLD, join: 1, glow: m.pulse(ma + 12, 14) },
  };
  const f = mix({ center: [-2.2, 41.0], scale: 6400 }, IBERIA, m.lerp([no, ma + 14], [0, 1]));
  const g = mix(f, { center: [-5.6, 37.9], scale: 5000 }, m.lerp([po - 4, po + 20], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={g} colors={{ Portugal: { fill: "#4f8a4a", k: m.lerp([po, po + 10], [0.25, 1]), flag: "Portugal", trace: m.lerp([po, po + 28], [0, 1]) } }}>
          <Old st={st} />
          <SpainFlag k={0.22 * m.lerp([al, al + 14], [0, 1]) + 0.15 * m.pulse(kn, 14)} trace={m.lerp([sp - 6, sp + 26], [0, 1])} />
          <On at={[-3.4, 40.2]} draw={(x, y) => <Crown x={x} y={y} s={130} k={m.pop(fa, 12)} />} />
          <On at={LISBON} draw={(x, y) => <Pole x={x + 10} y={y + 20} flag="Portugal" k={m.pop(ow, 12)} t={m.t} s={1.6} />} />
          <MapLabel at={[-8.1, 40.4]} text="PORTUGAL" size={56} k={m.pop(we, 12)} type={m.lerp([we, we + 12], [0, 1])} />
          <MapLabel at={[-3.6, 43.9]} text="SPAIN?" size={70} k={m.pop(kn, 12)} type={m.lerp([kn, kn + 12], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Shape;
