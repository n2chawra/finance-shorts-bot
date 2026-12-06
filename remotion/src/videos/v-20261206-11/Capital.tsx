// "So why let it go? Russia's capital, Saint Petersburg, sat almost on the other side of the world." The camera
// pulls back from Alaska over the whole north of the globe: on "capital" a palace pin drops far to the west; on
// "Petersburg" its name writes on; on "almost" a route runs from the capital across Siberia; on "other" it keeps
// going past the Urals and the taiga; on "world" it reaches Alaska, which pulses at the far end.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Sign, Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin, MapRoute } from "../../flat/map";
import { AK_MID, On, PETERSBURG, PMap, RU_FILL, SEA, mixF, type LL, ChartGrain } from "./props";

const ROUTE: LL[] = [PETERSBURG, [60, 58], [90, 57], [115, 59], [140, 61], [165, 64], [-175, 65.5], [-163, 64.5], AK_MID];

const Capital: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const q = m.at("go", 8), ca = m.at("capital", 30), pe = m.at("petersburg", 50), al = m.at("almost", 72), ot = m.at("other", 92), wo = m.at("world", 110), sa = m.at("sat", 66), sd = m.at("side", 100);
  const f = mixF({ center: [-175, 64], scale: 1000 }, { center: [119, 56], scale: 290 }, m.lerp([0, pe], [0, 1]));
  const run = m.lerp([al, wo + 6], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <PMap f={f} lon0={119} colors={{ Russia: { fill: RU_FILL, k: 1, flag: "Russia" }, Alaska: { fill: RU_FILL, k: 1, trace: m.lerp([wo, wo + 20], [0, 1]) } }}>
          <MapRoute via={ROUTE} k={run} color={m.pulse(sd, 8) > 0.3 ? "#ffffff" : "#ffd84a"} width={14 + 8 * m.pulse(sd, 8)} dash />
          <MapPin at={PETERSBURG} k={m.pop(ca)} hit={sa} color="#d9452f" r={30} />
          <MapLabel at={[70, 52]} text="ST PETERSBURG" size={48} type={m.lerp([pe, pe + 16], [0, 1])} />
          <MapLabel at={[-170, 70]} text="ALASKA" size={46} k={m.pop(q)} hit={wo} />
          <On at={AK_MID} draw={(x, y) => <Ring x={x} y={y} r={110} k={m.lerp([wo, wo + 14], [0, 1])} hit={wo + 14} />} />
          <On at={[90, 66]} draw={(x, y) => <g opacity={m.lerp([ot, ot + 10], [0, 0.9])}>{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${x - 120 + i * 70} ${y} l 26 -50 l 26 50 z`} fill="#3f7a46" stroke="#1d1a2b" strokeWidth={4} />)}</g>} />
        </PMap>
      </View>
      <ChartGrain />
      <Sign x={540} y={360} text="OTHER SIDE OF THE WORLD" w={760} h={110} size={54} color="#f6e2a8" k={m.pop(ot)} hit={wo} />
    </Stage>
  );
};
export default Capital;
