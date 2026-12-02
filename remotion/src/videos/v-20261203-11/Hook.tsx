// Hook: "How did two kingdoms become one Spain?" Iberia with Spain in its flag from frame 0, its border tracing; on
// "two" a crack runs down Spain along the old Castile-Aragon line; on "kingdoms" the halves split in red and gold with
// a crown over each; on "one" they lean back together; SPAIN writes across the map.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Crown, IBERIA, KINGDOMS, Map, Old, On, Seam, SpainFlag, mix, type KId, type KLook } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ho = m.at("how", 2), tw = m.at("two", 14), ki = m.at("kingdoms", 24), on = m.at("one", 40), sp = m.at("spain", 48);
  const crack = m.lerp([tw, tw + 12], [0, 1]);
  const split = m.lerp([ki, ki + 12], [0, 1]) * (1 - 0.6 * m.lerp([on, on + 14], [0, 1]));
  const st: Partial<Record<KId, KLook>> = {
    castile: { k: m.lerp([ki, ki + 8], [0, 1]), lift: 0.6 * split },
    aragon: { k: m.lerp([ki, ki + 8], [0, 1]), lift: 0.6 * split },
    navarre: { k: m.lerp([ki, ki + 8], [0, 1]), to: "#b8333a", join: 1 },
    granada: { k: m.lerp([ki, ki + 8], [0, 1]), to: "#b8333a", join: 1 },
  };
  const f = mix({ center: [-3.4, 38.6], scale: 5200 }, IBERIA, m.lerp([0, ki + 10], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <Map f={f} colors={{ Portugal: { fill: "#e8d4a2", k: 1 } }}>
          <SpainFlag k={1 - m.lerp([ki, ki + 10], [0, 1])} trace={m.lerp([ho - 4, ho + 28], [0, 1])} />
          <Old st={st} apart={split} />
          <Seam k={crack} color="#fff6c8" width={10} />
          <On at={KINGDOMS.castile.at} draw={(x, y) => <Crown x={x - 26 * split} y={y - 20} s={110} k={m.pop(ki + 2, 12)} />} />
          <On at={KINGDOMS.aragon.at} draw={(x, y) => <Crown x={x + 26 * split} y={y - 20} s={110} k={m.pop(ki + 6, 12)} />} />
          <MapLabel at={[-3.6, 43.9]} text="SPAIN" size={92} k={m.pop(sp, 12)} type={m.lerp([sp, sp + 12], [0, 1])} />
          <MapLabel at={[-8.0, 39.6]} text="PORTUGAL" size={44} k={m.lerp([4, 16], [0, 1])} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Flash k={m.pulse(tw + 1, 6) * 0.45} /></svg>
    </Stage>
  );
};
export default Hook;
