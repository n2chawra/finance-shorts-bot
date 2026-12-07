// "Rub out every border on Earth and paint the land by what grows there: forest, desert and jungle. Every country you
// know is gone, even yours." The eraser sweeps the world and every border fades; a paint roller rolls in; sprouts pop
// up; the north paints dark green, the Sahara yellow, the Amazon bright green, each on its word; the last names fade,
// and a you-are-here pin drops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AMAZON, Biome, Eraser, FOREST, HerePin, JUNGLE, Map, Pine, Roller, SAHARA, SAND, TAIGA_EU, TAIGA_NA, WORLD, mix } from "./props";

const Redraw: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const no = m.at("now", 2), ru = m.at("rub", 8), ev = m.at("every", 8), ea = m.at("earth", 18), pa = m.at("paint", 26), gr = m.at("grows", 40), fo = m.at("forest", 52), de = m.at("desert", 60), ju = m.at("jungle", 68), go = m.at("gone", 100), yo = m.at("yours", 110);
  const f = mix({ center: [95, 60], scale: 360 }, WORLD, m.lerp([no, ea + 10], [0, 1]));
  const borders = 1 - m.lerp([ev, go], [0, 0.6]) - m.lerp([go, go + 14], [0, 0.4]);
  const pol = 0.35 * (1 - m.lerp([ev, ea + 6], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.lerp([0, m.end], [0, 0.05]) + m.wave(80, 0.006)}>
        <Map f={f} political={pol} lon0={15} borders={borders}>
          <Biome id="rte" ring={TAIGA_EU} color={FOREST} k={Math.max(0.999 * (1 - m.lerp([ru, ev + 4], [0, 1])), m.lerp([fo, fo + 14], [0, 1]))} from={[60, 60]} texture="pine" t={m.t} glow={m.pulse(fo + 6, 12)} />
          <Biome id="rtn" ring={TAIGA_NA} color={FOREST} k={m.lerp([fo + 2, fo + 16], [0, 1])} texture="pine" t={m.t} />
          <Biome id="rsa" ring={SAHARA} color={SAND} k={m.lerp([de, de + 14], [0, 1])} texture="dune" t={m.t} glow={m.pulse(de + 6, 12)} />
          <Biome id="ram" ring={AMAZON} color={JUNGLE} k={m.lerp([ju, ju + 14], [0, 1])} texture="leaf" t={m.t} glow={m.pulse(ju + 6, 12)} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Eraser x={100 + 900 * m.lerp([ru, ea + 4], [0, 1])} y={700 + 200 * m.lerp([ru, ea + 4], [0, 1])} s={150} k={m.pop(ru, 12) * (1 - m.lerp([ea + 4, ea + 10], [0, 1]))} t={m.t} />
        <Roller x={120 + 850 * m.lerp([pa, ju + 10], [0, 1])} y={560} s={120} k={m.pop(pa, 12) * (1 - m.lerp([ju + 10, ju + 18], [0, 1]))} color={m.t < de ? FOREST : m.t < ju ? SAND : JUNGLE} />
        {[[260, 1080], [430, 1160], [640, 1100], [820, 1180]].map(([x, y], i) => <Pine key={i} x={x!} y={y!} s={90} k={m.pop(gr + i * 3, 12) * (1 - m.lerp([go, go + 10], [0, 1]))} t={m.t} />)}
        <HerePin x={560} y={1220} k={m.pop(yo, 12)} />
      </svg>
    </Stage>
  );
};
export default Redraw;
