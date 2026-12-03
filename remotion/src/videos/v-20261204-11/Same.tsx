// "Greenland is one icy island, and Africa is a whole continent, so why do they look the same?" The hook's map pushed in
// on Greenland: ice cracks spread on "icy", an ISLAND sign plants on "island"; the camera tilts down to Africa, its
// countries light up one by one on "continent" with a CONTINENT sign; on "same" two equal brackets flash beside both.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion, rng } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { AFRICA_NAMES, At, GL_FILL, GOLD, GeoMap, SEA, Sign, WORLD, between, type Cam } from "./props";

const TOP: Cam = { center: [-36, 66], scale: 520 };
const LOW: Cam = { center: [12, 18], scale: 470 };

const Same: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const gl = m.at("greenland", 2), ic = m.at("icy", 14), is = m.at("island", 24), af = m.at("africa", 40), co = m.at("continent", 54), wh = m.at("whole", 48), lk = m.at("look", 72), sa = m.at("same", 80);
  const cam = m.t < af ? between(WORLD, TOP, m.lerp([0, gl + 16], [0.35, 1])) : m.t < lk ? between(TOP, LOW, m.lerp([af, af + 22], [0, 1])) : between(LOW, WORLD, m.lerp([lk - 2, sa + 16], [0, 1]));
  const colors: Record<string, { fill: string; k: number; trace?: number; flag?: string; traceColor?: string }> = { Greenland: { fill: GL_FILL, k: 1, trace: 1, flag: "Greenland" } };
  AFRICA_NAMES.forEach((n, i) => { colors[n] = { fill: ["#e59a3c", "#cf7a3a", "#e8b04a", "#d98a4a", "#c96a3a"][i % 5]!, k: m.lerp([co + i * 0.7, co + i * 0.7 + 6], [0.5, 1]), trace: m.lerp([wh, wh + 20], [0, 1]) }; });
  const r = rng("ice");
  const cracks = Array.from({ length: 9 }, () => [-48 + r() * 18, 64 + r() * 16] as [number, number]);
  const br = m.pop(sa);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.01)} cy={960}>
        <GeoMap cam={cam} colors={colors}>
          {cracks.map((c, i) => <At key={i} ll={c}>{(x, y) => { const k = m.lerp([ic + i * 2, ic + i * 2 + 10], [0, 1]); return k > 0 ? <g opacity={k}><path d={`M ${x - 30 * k} ${y} l ${18 * k} ${-12 * k} l ${14 * k} ${16 * k} l ${20 * k} ${-10 * k}`} fill="none" stroke="#9ccfe6" strokeWidth={5} strokeLinecap="round" /><circle cx={x} cy={y} r={6 * k} fill="#ffffff" /></g> : null; }}</At>)}
          <At ll={[-40, 70]}>{(x, y) => <Sign x={x} y={y} text="ISLAND" label="ONE" k={m.pop(is)} w={330} />}</At>
          <At ll={[22, 8]}>{(x, y) => <Sign x={x} y={y} text="CONTINENT" label="A WHOLE" k={m.pop(co + 8)} w={440} size={58} />}</At>
          <MapLabel at={[18, -4]} text="AFRICA" size={54} k={m.pop(af + 2)} />
          {br > 0 ? (
            <>
              <At ll={[-12, 83]}>{(x, y) => <At ll={[-12, 60]}>{(_, y2) => <path d={`M ${x} ${y} h 24 V ${y2} h -24`} fill="none" stroke={GOLD} strokeWidth={10} opacity={br} />}</At>}</At>
              <At ll={[54, 37]}>{(x, y) => <At ll={[54, -35]}>{(_, y2) => <path d={`M ${x - 24} ${y} h 24 V ${y2} h -24`} fill="none" stroke={GOLD} strokeWidth={10} opacity={br} />}</At>}</At>
            </>
          ) : null}
        </GeoMap>
      </View>
    </Stage>
  );
};
export default Same;
