// Hook: "What if Russia's borders followed its forest instead?" Russia with its flag inside it from frame 0; RUSSIA writes
// on; its border traces bright; an eraser rubs the border out; on "forest" the dark northern forest spreads across
// Siberia and spills past where the border was.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Biome, Eraser, FOREST, Map, NORTH, RUSSIA_F, TAIGA_EU, TAIGA_NA, mix } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("what", 2), ru = m.at("russia's", 8), bo = m.at("borders", 18), fo = m.at("followed", 26), fr = m.at("forest", 40), ins = m.at("instead", 50);
  const f = mix(RUSSIA_F, NORTH, m.lerp([fr - 4, ins + 20], [0, 1]));
  const gone = m.lerp([fo, fr], [0, 1]);
  const russia = { fill: "#d9534f", k: 1 - 0.7 * gone, trace: m.lerp([bo, bo + 14], [0, 1]) * (1 - gone), flag: "Russia" };
  const ex = 200 + 700 * m.lerp([fo, fr + 6], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(90, 0.008)}>
        <Map f={f} colors={{ Russia: russia }}>
          <Biome id="hte" ring={TAIGA_EU} color={FOREST} k={m.lerp([fr - 6, ins + 16], [0, 1])} from={[100, 62]} texture="pine" t={m.t} glow={m.pulse(ins, 14)} />
          <Biome id="htn" ring={TAIGA_NA} color={FOREST} k={m.lerp([ins, ins + 24], [0, 1])} from={[-150, 64]} texture="pine" t={m.t} />
          <MapLabel at={[95, 58]} text="RUSSIA" size={74 + 8 * m.pulse(ru, 12)} k={m.pop(ru, 12) * (1 - m.lerp([fr, fr + 10], [0, 1]))} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Eraser x={ex} y={820 + 60 * Math.sin(m.t / 5)} s={150} k={m.pop(fo - 2, 12) * (1 - m.lerp([fr + 6, fr + 14], [0, 1]))} t={m.t} />
        <Flash k={m.pulse(fr + 1, 6) * 0.25} />
      </svg>
    </Stage>
  );
};
export default Hook;
