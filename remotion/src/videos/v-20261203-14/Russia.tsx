// "That's almost the size of Russia itself, at {russia}." Russia's outline draws over the forest band; the two pulse side
// by side; the Russia sign drops in; Russia's flag pops up and the camera pulls back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { Biome, FOREST, Map, On, Pole, QMark, Sign, TAIGA_EU, TAIGA_NA, mix } from "./props";

type Params = { fig?: { russia?: string } };

const Russia: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const russia = (p.beat.params as Params).fig?.russia ?? "";
  const th = m.at("that's", 2), al = m.at("almost", 8), ru = m.at("russia", 20), it = m.at("itself", 28), so = m.at("so", 70), ha = m.at("happens", 80), ot = m.at("other", 90), co = m.at("country", 98);
  const f = mix({ center: [45, 62], scale: 520 }, { center: [95, 60], scale: 360 }, m.lerp([th, it + 20], [0, 0.5]) + m.lerp([ot - 4, co + 16], [0, 0.5]));
  return (
    <>
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} borders={1 - 0.5 * m.pulse(ha + 4, 8) + 0.0 * m.pulse(co, 10)} colors={{ Russia: { fill: "#d9534f", k: 0.35 + 0.2 * m.pulse(al, 12), trace: m.lerp([th, al + 16], [0, 1]), flag: "Russia" } }}>
          <Biome id="rue" ring={TAIGA_EU} color={FOREST} k={1} texture="pine" t={m.t} glow={m.pulse(al + 6, 12)} />
          <Biome id="run" ring={TAIGA_NA} color={FOREST} k={1} texture="pine" t={m.t} />
          <On at={[110, 52]} draw={(x, y) => <Pole x={x} y={y} flag="Russia" k={m.pop(it, 12)} t={m.t} s={1.4} />} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <QMark x={540} y={760} size={110} k={m.pop(so, 12)} t={m.t} />
        <Sign x={540} y={430} label="KM² OF RUSSIA" value={countText(russia, m.lerp([ru, ru + 14], [0.8, 1]))} k={m.pop(ru - 4, 12)} pulse={m.pulse(it, 10)} />
      </svg>
    </Stage>
    <SourceLine p={p} y={485} />
    </>
  );
};
export default Russia;
