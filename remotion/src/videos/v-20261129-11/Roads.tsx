// "Drive out of Liechtenstein, and you cross Austria, then a second border into Italy, before you reach any sea."
// A small car leaves Vaduz, the road drawing east through Austria; a border gate lifts at the Austrian border and a
// second on the Brenner Pass; Italy paints in; the car reaches the beach at Venice as the Adriatic's waves roll in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { Car, CoastGlow, Gate, Map, On, Signpost, Waves, mix, type LL } from "./props";

const ROUTE: LL[] = [[9.52, 47.14], [9.6, 47.24], [10.6, 47.15], [11.39, 47.27], [11.51, 47.0], [11.35, 46.5], [11.1, 46.0], [11.6, 45.55], [12.33, 45.44]];
const START: { center: LL; scale: number } = { center: [10.2, 46.9], scale: 14000 };
const FULL: { center: LL; scale: number } = { center: [10.9, 46.25], scale: 9000 };

const Roads: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const dr = m.at("drive", 2), li = m.at("liechtenstein", 12), au = m.at("austria", 34), se = m.at("second", 52), it = m.at("italy", 68), re = m.at("waves", 86), ad = m.at("adriatic", 100);
  const k = m.lerp([dr, li + 6], [0, 0.08]) + m.lerp([li + 6, au + 4], [0, 0.17]) + m.lerp([au + 4, se + 6], [0, 0.25]) + m.lerp([se + 6, re + 6], [0, 0.5]);
  const f = mix(START, FULL, m.lerp([se - 4, se + 24], [0, 1]) - 0.3 * m.lerp([re + 4, re + 24], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map center={f.center} scale={f.scale} colors={{
          Liechtenstein: { fill: "#ce1126", k: 1, flag: "Liechtenstein", trace: 1 },
          Austria: { fill: "#ed2939", k: m.lerp([au, au + 12], [0.3, 0.9]), trace: m.lerp([au, au + 20], [0, 1]) },
          Italy: { fill: "#009246", k: m.lerp([it, it + 12], [0, 0.6]), paint: m.lerp([it, it + 16], [0, 1]) },
        }}>
          <CoastGlow via={[[12.0, 45.25], [12.33, 45.44], [12.7, 45.6], [13.3, 45.75]]} k={m.lerp([re, re + 14], [0, 1])} t={m.t} />
          <On at={[12.75, 45.2]} draw={(x, y) => <Waves x={x} y={y} t={m.t} n={4} gap={60} k={m.lerp([re, re + 14], [0.3, 1])} />} />
          <MapRoute via={ROUTE} k={k} color="#ffe08a" width={10} mover={(x, y, a) => <Car x={x} y={y - 26} s={70} angle={Math.max(-30, Math.min(30, a))} t={m.t} />} />
          <On at={[9.6, 47.24]} draw={(x, y) => <Gate x={x + 18} y={y - 10} s={80} k={m.lerp([au, au + 10], [0, 1])} />} />
          <On at={[11.51, 47.0]} draw={(x, y) => <Gate x={x + 18} y={y - 10} s={80} k={m.lerp([se + 4, se + 14], [0, 1])} />} />
          <MapLabel at={[9.0, 47.4]} text="VADUZ" size={52} k={1} />
          <MapLabel at={[12.6, 47.75]} text="AUSTRIA" size={56} k={m.pop(au, 12)} />
          <MapLabel at={[13.2, 44.9]} text="ADRIATIC" size={56} k={m.pop(ad, 12)} type={m.lerp([ad, ad + 14], [0, 1])} />
          <On at={[10.4, 45.35]} draw={(x, y) => m.t >= it ? <g opacity={Math.min(1, m.pop(it, 12))}><FlagArt name="Italy" x={x - 66} y={y} w={132} h={88} /><rect x={x - 66} y={y} width={132} height={88} fill="none" stroke="#1d1a2b" strokeWidth={4} /></g> : null} />
          <MapLabel at={[10.4, 45.75]} text="ITALY" size={60} k={m.pop(it + 4, 12)} />
          <On at={[11.51, 47.0]} draw={(x, y) => <Signpost x={x - 60} y={y + 260} w={420} text="SECOND BORDER" size={50} k={m.pop(se, 11)} />} />
          <On at={[12.4, 45.3]} draw={(x, y) => <Signpost x={x - 160} y={y + 230} w={280} text="THE SEA" size={50} k={m.pop(re + 6, 11)} bg="#bfe6f0" />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Roads;
