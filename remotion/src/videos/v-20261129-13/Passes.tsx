// "So how do you reach Italy from the north now? The high passes and long tunnels lose their purpose: the road runs
// straight." The camera rises over the flat land between Milan and Munich; pins drop on both; the winding pass roads glow;
// the tunnel mouths flash; the pass markers grey out; a straight road draws north and a car runs up it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin, MapRoute } from "../../flat/map";
import { Alps, Car, Map, On, mix, type Frame } from "./props";

const A: Frame = { center: [10.4, 46.8], scale: 5000 };
const B: Frame = { center: [10.4, 46.8], scale: 6200 };
const MILAN: [number, number] = [9.19, 45.46];
const MUNICH: [number, number] = [11.58, 48.14];
const PASSES: [number, number][][] = [
  [[8.95, 45.9], [8.7, 46.3], [8.57, 46.56], [8.6, 46.9], [8.4, 47.2]],
  [[11.3, 46.5], [11.45, 46.8], [11.51, 47.0], [11.4, 47.27]],
  [[8.2, 46.0], [8.03, 46.25], [7.95, 46.35]],
];
const MOUTHS: [number, number][] = [[8.6, 46.35], [8.65, 46.85], [11.5, 46.8]];

const Passes: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ho = m.at("how", 2), re = m.at("reach", 12), itl = m.at("italy", 22), nor = m.at("north", 32), mi = m.at("milan", 130), mu = m.at("munich", 140), pa = m.at("passes", 60), tu = m.at("tunnels", 76), pu = m.at("purpose", 92), st = m.at("straight", 116);
  const f = mix(A, B, m.lerp([ho, re + 20], [0, 1]) - 0.5 * m.lerp([st - 6, st + 16], [0, 1]));
  const grey = m.lerp([pu, pu + 12], [0, 1]);
  const road = m.lerp([st, mu + 4], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ Italy: { fill: "#009246", k: m.lerp([itl, itl + 10], [0.15, 0.55]) }, Germany: { fill: "#dd0000", k: 0.2 } }}>
          <Alps flat={1} />
          {PASSES.map((v, i) => <MapRoute key={i} via={v} k={m.lerp([pa + i * 4, pa + i * 4 + 14], [0, 1])} color={grey > 0.5 ? "#9a958a" : "#ffb703"} width={9} />)}
          {MOUTHS.map((c, i) => (
            <On key={i} at={c} draw={(x, y) => (m.t >= tu + i * 3 ? (
              <g opacity={1 - 0.6 * grey}>
                <Block x={x - 30} y={y - 26} w={60} h={40} fill="#6f6a60" r={20} sw={4} />
                <rect x={x - 18} y={y - 14} width={36} height={28} rx={14} fill={m.pulse(tu + i * 3 + 4, 6) > 0 ? "#ffe08a" : "#1d1a2b"} />
              </g>
            ) : null)} />
          ))}
          <MapRoute via={[MILAN, MUNICH]} k={road} color="#ffffff" width={14} dash={false} mover={(x, y) => (road > 0.05 ? <Car x={x} y={y - 24} s={70} angle={-60} /> : null)} />
          <MapPin at={MILAN} k={m.pop(Math.min(re, mi), 12)} r={30} />
          <MapRoute via={[[10.4, 46.2], [10.4, 47.6]]} k={m.lerp([nor, nor + 12], [0, 1]) * (1 - m.lerp([pa, pa + 8], [0, 1]))} color="#ffe08a" width={14} />
          <MapPin at={MUNICH} k={m.pop(Math.min(re + 6, mu), 12) * (1 + 0.3 * m.pulse(mu + 4, 8))} r={30} />
          <MapLabel at={[9.19, 45.05]} text="MILAN" size={54} k={m.pop(re + 2, 12)} type={m.lerp([re + 2, re + 12], [0, 1])} />
          <MapLabel at={[11.58, 48.5]} text="MUNICH" size={54} k={m.pop(re + 8, 12)} type={m.lerp([re + 8, re + 18], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Passes;
