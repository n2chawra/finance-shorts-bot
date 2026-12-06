// "It covered {fact4} square miles, and Russia gave up every single one." Alaska close in the Russian flag: on
// "covered" its border glows and a land counter drops into its middle; on "miles" the counter rolls up; on "gave" the
// flag on Alaska fades away to bare land; on "single" pins hop down the coast.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Display, SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { ALASKA_F, KODIAK, PMap, RU_FILL, SEA, SITKA, STMICHAEL, UNALASKA, mixF, ChartGrain } from "./props";

type Params = { fig?: { area?: string } };

const Size: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const area = (p.beat.params as Params).fig?.area ?? "";
  const co = m.at("covered", 4), va = m.at("vast", 14), mi = m.at("miles", 60), ga = m.at("gave", 80), ru = m.at("russia", 70), si = m.at("one", 100);
  const f = mixF(ALASKA_F, { center: [-150, 61], scale: 2700 }, m.lerp([ga, m.end], [0, 1]));
  const gone = m.lerp([ga, ga + 24], [0, 1]);
  const pins = [STMICHAEL, UNALASKA, KODIAK, SITKA];
  const extra: [number, number][] = [[-156.8, 71.3], [-145, 70.1], [-174.2, 52.2], [-178, 51.8]];
  return (
    <>
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <PMap f={f} colors={{ Alaska: { fill: gone > 0.5 ? "#e8d4a2" : RU_FILL, k: 1, trace: m.lerp([co, co + 24], [0, 1]), flag: gone < 0.5 ? "Russia" : undefined, lift: 1 - gone + 0.4 * m.pulse(ru + 4, 10) } }}>
          {pins.map((at, i) => <MapPin key={i} at={at} k={m.pop(si + i * 5)} hit={si + i * 5 + 8} />)}
          {extra.map((at, i) => <MapPin key={`x${i}`} at={at} k={m.pop(60 + (i >> 1) * 27 + (i & 1) * 5)} r={18} color="#ffd84a" />)}
          <MapLabel at={[-150, 66.3]} text="ALASKA" size={56} k={1} hit={co} />
        </PMap>
      </View>
      <ChartGrain />
      <Display x={190} y={420} w={700} h={230} label="SQUARE MILES" value={countText(area, m.lerp([va, mi], [0, 1]))} k={m.pop(co + 2)} hit={mi} />
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Size;
