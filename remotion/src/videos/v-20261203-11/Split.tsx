// "Castile held the big middle of Spain, and Aragon held the east coast and its islands." Same Iberia as the hook,
// larger: Castile paints red across the middle and traces, a castle stands on it; Aragon paints gold along the east
// coast and traces; the Balearic islands light gold one after another.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Castle, IBERIA, Map, Old, On, mix, type KId, type KLook } from "./props";

const Split: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ca = m.at("castile", 2), mi = m.at("middle", 20), sp = m.at("spain", 30), ar = m.at("aragon", 40), ea = m.at("east", 52), is = m.at("islands", 70);
  const st: Partial<Record<KId, KLook>> = {
    castile: { k: m.lerp([ca, ca + 10], [0.3, 1]), trace: m.lerp([ca, ca + 30], [0, 1]), glow: m.pulse(mi, 14) + 0.8 * m.pulse(sp + 2, 16) },
    aragon: { k: m.lerp([ar, ar + 4], [0.3, 1]), trace: m.lerp([ea, ea + 26], [0, 1]), glow: m.pulse(is, 14) },
    navarre: { k: 0.5, to: "#b8333a", join: 1 },
    granada: { k: 0.5, to: "#b8333a", join: 1 },
  };
  const f = mix(IBERIA, { center: [-1.6, 38.2], scale: 5000 }, m.lerp([ar - 6, ar + 20], [0, 1]));
  const isles: [number, number][] = [[2.9, 39.6], [4.1, 39.95], [1.4, 38.95]];
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.04 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ Portugal: { fill: "#e8d4a2", k: 1 } }}>
          <Old st={st} />
          <On at={[-4.0, 40.0]} draw={(x, y) => <Castle x={x} y={y} s={130} k={m.pop(mi, 14)} />} />
                    <MapLabel at={[-4.3, 41.4]} text="CASTILE" size={66} k={m.pop(mi, 12)} type={m.lerp([mi, mi + 12], [0, 1])} />
          <MapLabel at={[-0.2, 41.0]} text="ARAGON" size={60} k={m.pop(ar, 10)} type={m.lerp([ar, ar + 10], [0, 1])} />
          {isles.map((at, i) => <On key={i} at={at} draw={(x, y) => <circle cx={x} cy={y} r={34 * m.pop(is + i * 5, 10)} fill="#f2c94c" stroke="#1d1a2b" strokeWidth={4} opacity={0.9} />} />)}
        </Map>
      </View>
    </Stage>
  );
};
export default Split;
