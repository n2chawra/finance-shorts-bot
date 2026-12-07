// "And on the far side of the world, Australia rams north into the islands of Southeast Asia." The camera swings east
// round the world; Southeast Asia comes into view and Indonesia lights; Australia glows and moves north, hitting the
// islands with a jolt and dust; ASIA writes on above the new coast.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Flash, Stage, View, motion, rng } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { ASIA, At, Counter, PlateMap, SEA, between } from "./props";

const Australia: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const isl = m.at("islands", 60), jo = m.at("joining", 72), gd = m.at("good", 86), fa = m.at("far", 6), si = m.at("side", 14), wo = m.at("world", 24), au = m.at("australia", 34), ra = m.at("rams", 46), as = m.at("asia", 80);
  const k = m.lerp([au, ra + 8], [0, 1]);
  const r = rng("dust");
  const dust = m.lerp([ra + 6, ra + 30], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.01)} cy={960}>
        <PlateMap cam={between({ center: [60, 5], scale: 520 }, ASIA, m.lerp([fa, wo + 6], [0, 1]))} s={{ na: 1, sa: 1, af: 1, au: k, edge: m.lerp([au, au + 8], [0, 1]) }}
          colors={{ Indonesia: { fill: "#e29c78", k: 1, trace: m.lerp([wo, wo + 20], [0, 1]), lift: 0.6 * m.pulse(isl + 5, 8), traceColor: m.t >= jo ? "#ffd84a" : undefined }, Malaysia: { fill: "#c9c27a", k: m.lerp([si, si + 10], [0, 1]) }, Philippines: { fill: "#a8c48a", k: m.lerp([si, si + 10], [0, 1]) } }}>
          <MapLabel at={[118, -26]} text="AUSTRALIA" size={52} k={m.pop(au)} />
          {m.t >= au ? <At ll={[150, -28]}>{(x, y) => <g opacity={Math.min(1, m.pop(au))}><FlagArt name="Australia" x={x - 75} y={y - 50} w={150} h={100} /></g>}</At> : null}
          <MapLabel at={[108, 14]} text="ASIA" size={56} k={m.pop(as)} />
          {dust > 0 && dust < 1 ? <At ll={[122, -9]}>{(x, y) => <g opacity={1 - dust}>{Array.from({ length: 10 }, (_, i) => <Ball key={i} x={x + (r() - 0.5) * 260 * dust} y={y + (r() - 0.5) * 120 * dust} r={14 + r() * 16} fill="#d9c7a0" />)}</g>}</At> : null}
        </PlateMap>
      </View>
      <Flash k={m.pulse(ra + 8, 5) * 0.2 + m.pulse(gd + 3, 4) * 0.1} />
      <Counter value="ROUGHLY" label="ONE MODEL" />
    </Stage>
  );
};
export default Australia;
