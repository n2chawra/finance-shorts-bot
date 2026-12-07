// "And Africa? It sits right on the equator, where the map barely stretches anything, so it's drawn close to its true
// size." Africa traces and fills; the yellow equator runs through Congo on "equator"; the grid around Africa shows
// near-square cells on "map"; a STRETCH gauge on the equator shows a sliver on "barely"; the cells glow green on "drawn";
// a TRUE SIZE tick stamps on Africa on "true".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Stage, Tag, Txt, View, motion } from "../../flat/kit";
import { Graticule } from "../../flat/map";
import { AFRICA, At, GeoMap, SEA, africa, between } from "./props";

const Equator: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const af = m.at("africa", 2), eq = m.at("equator", 24), mp = m.at("map", 40), ba = m.at("barely", 56), dr = m.at("drawn", 80), tr = m.at("true", 96);
  const cam = between({ center: [18, 4], scale: 520 }, { center: [20, 0], scale: 640 }, m.lerp([ba - 6, ba + 18], [0, 1]));
  const g = m.lerp([ba, ba + 14], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.01)} cy={960}>
        <GeoMap cam={m.t < ba - 6 ? between(AFRICA, { center: [18, 4], scale: 520 }, m.lerp([0, 20], [0, 1])) : cam} colors={africa(m.lerp([af, af + 12], [0.4, 1]), m.lerp([af, af + 24], [0, 1]), undefined, 1)}>
          <Graticule step={10} k={m.lerp([mp, mp + 14], [0.25, 1])} color={m.t > dr ? "#7dff9a" : "#ffffff"} width={m.t > dr ? 5 : 3} equator={m.lerp([eq, eq + 12], [0, 1])} />
          <At ll={[-12, 3]}>{(x, y) => g > 0 ? (
            <g opacity={g}>
              <Block x={x - 130} y={y - 260} w={260} h={190} fill="#f4e6c4" />
              <Txt x={x} y={y - 196} size={46} fill="#1d1a2b">STRETCH</Txt>
              <rect x={x - 100} y={y - 160} width={200} height={50} fill="#ffffff" stroke="#1d1a2b" strokeWidth={4} />
              <rect x={x - 100} y={y - 160} width={14 * g} height={50} fill="#d9483b" />
            </g>
          ) : null}</At>
          <At ll={[22, 14]}>{(x, y) => <Tag x={x - 190} y={y - 60} w={380} h={110} text="TRUE SIZE ✓" size={60} bg="#7dd67a" rot={-6} k={m.pop(tr)} />}</At>
        </GeoMap>
      </View>
    </Stage>
  );
};
export default Equator;
