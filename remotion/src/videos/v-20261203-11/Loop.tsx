// "Because before all of that, this whole map was split in two." Iberia in Spain's flag; the year sign spins back;
// the flag fades to the old red and gold; the old border shows through as a seam, cracks open, and the two halves
// pull apart, back to the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { IBERIA, Map, Old, Seam, SpainFlag, YearSign, mix, type KId, type KLook } from "./props";

type Params = { fig?: Record<string, string> };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  void (p.beat.params as Params);
  const be = m.at("because", 2), bf = m.at("before", 12), wh = m.at("whole", 24), ma = m.at("map", 32), py = m.at("pyrenees", 40), se = m.at("sea", 52), sp = m.at("split", 62), tw = m.at("two", 72);
  const old = m.lerp([bf, bf + 16], [0, 1]);
  const apart = m.lerp([tw, tw + 14], [0, 0.9]);
  const st: Partial<Record<KId, KLook>> = {
    castile: { k: old, lift: 0.6 * apart }, aragon: { k: old, lift: 0.6 * apart },
    navarre: { k: old, to: "#b8333a", join: 1 }, granada: { k: old, to: "#b8333a", join: 1 },
  };
  const f = mix({ center: [-3.4, 38.2], scale: 4600 }, { center: [-3.4, 38.6], scale: 5200 }, m.lerp([wh, m.end], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <Map f={f} colors={{ Portugal: { fill: "#e8d4a2", k: 1 } }}>
          <SpainFlag k={1 - old} />
          <Old st={st} apart={apart} />
          <Seam k={m.lerp([ma, ma + 14], [0, 1])} color="#fff6c8" width={8 + 6 * m.pulse(sp, 12) + 6 * m.pulse(py, 14)} />
          <Seam k={m.lerp([py, se + 4], [0, 1])} color="#ffe08a" width={16} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><YearSign text="" label="" k={1 - m.lerp([be, be + 14], [0, 1])} flip={m.lerp([be, be + 14], [0, 2])} /></svg>
    </Stage>
  );
};
export default Loop;
