// "Its forest, the taiga, covers {taiga} square kilometres, and it spills right over the border." Still on Russia, bigger:
// Russia with its flag, the forest glowing across it; pines pop up along the band; TAIGA writes on; the sign drops in and
// counts; the forest pushes west past Russia's border into Finland; a ring flashes where it crosses.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Biome, FOREST, Map, On, Pine, Sign, TAIGA_EU, mix, type LL } from "./props";

type Params = { fig?: { taiga?: string } };
const PINES: LL[] = [[60, 60], [75, 62], [88, 60], [100, 61], [112, 58], [125, 60]];

const Taiga: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const taiga = (p.beat.params as Params).fig?.taiga ?? "";
  const it = m.at("its", 2), fo = m.at("forest", 8), ta = m.at("taiga", 20), sp = m.at("spills", 30), bo = m.at("border", 44), tg = m.at("together", 64), cv = m.at("covers", 74), sq = m.at("square", 100);
  const f = mix(mix({ center: [100, 62], scale: 330 }, { center: [90, 60], scale: 480 }, m.lerp([it, ta + 10], [0, 1])), { center: [45, 62], scale: 520 }, m.lerp([sp - 4, bo + 10], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ Russia: { fill: "#d9534f", k: 0.35, flag: "Russia" } }}>
          <Biome id="tte" ring={TAIGA_EU} color={FOREST} k={m.lerp([0, sp + 16], [0.72, 1])} from={[100, 62]} texture="pine" t={m.t} glow={m.pulse(fo, 14) + m.pulse(ta + 6, 14) + m.pulse(tg, 14)} />
          {PINES.map((pt, i) => <On key={i} at={pt} draw={(x, y) => <Pine x={x} y={y} s={80} k={m.pop(fo + i * 2, 12)} t={m.t} />} />)}
          <MapLabel at={[64, 56.5]} text="TAIGA" size={78 + 8 * m.pulse(ta + 4, 12)} k={m.pop(ta, 12)} type={m.lerp([ta, ta + 12], [0, 1])} />
          <On at={[30, 63]} draw={(x, y) => <circle cx={x} cy={y} r={70 + 60 * m.lerp([bo, bo + 14], [0, 1])} fill="none" stroke="#fff3b0" strokeWidth={8} opacity={m.lerp([sp, sp + 6], [0, 1]) * (1 - m.lerp([bo + 14, bo + 26], [0, 1]))} />} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sign x={540} y={430} label="KM² OF FOREST" value={countText(taiga, m.lerp([sq - 6, sq + 14], [0.8, 1]))} k={m.pop(cv, 12)} pulse={m.pulse(sq, 10)} />
      </svg>
    </Stage>
  );
};
export default Taiga;
