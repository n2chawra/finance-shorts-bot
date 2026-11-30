// Hook: "Why was Italy, the boot of Europe, once seven separate countries?" The boot in Italy's flag from frame 0,
// its border tracing; ITALY writes across it; the neighbours fade in; on "seven" the flag cracks into the seven old
// states, which drift apart on "separate" and take their own colours on "countries".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { BOOT, ItalyFlag, Map, Old, ORDER, mix, type StateId, type StateLook } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const it = m.at("italy", 6), bo = m.at("boot", 16), eu = m.at("europe", 26), se = m.at("seven", 36), sp = m.at("separate", 46), co = m.at("countries", 58);
  const crack = m.lerp([se, se + 10], [0, 1]);
  const own = m.lerp([co, co + 14], [0, 1]);
  const st: Partial<Record<StateId, StateLook>> = {};
  ORDER.forEach((id, i) => { st[id] = { k: crack, color: undefined, lift: m.pop(co + i * 2, 12) * 0.6, join: 0, glow: 1 - own }; });
  const f = mix({ center: [12.4, 41.6], scale: 5200 }, BOOT, m.lerp([0, se + 6], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <Map f={f} colors={{ France: { fill: "#e8d4a2", k: 0.3 * m.lerp([eu, eu + 14], [0, 1]) } }}>
          <ItalyFlag k={1 - m.lerp([se, se + 12], [0, 1]) * (1 - 0)} trace={m.lerp([it - 4, it + 26], [0, 1])} />
          <g opacity={crack}><Old st={st} apart={m.lerp([sp, sp + 18], [0, 1])} seam={1} /></g>
          <MapLabel at={[12.6, 42.9]} text="ITALY" size={86} k={m.pop(bo, 12) * (1 - crack)} type={m.lerp([bo, bo + 12], [0, 1])} />
          <MapLabel at={[14.6, 47.4]} text="AUSTRIA" size={46} k={m.lerp([eu + 4, eu + 16], [0, 1])} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Flash k={m.pulse(se + 1, 6) * 0.5} /></svg>
    </Stage>
  );
};
export default Hook;
