// "How far would it reach? All the way from the Baltic Sea to the South China Sea." The two flags blend into one
// colour; ONE COUNTRY writes across it; a route line races from Kaliningrad on the Baltic across Asia to Hainan.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { AMap, Line, SEA, WIDE, camMix, pairColors } from "./props";

const ROUTE: [number, number][] = [[20.5, 54.7], [38, 56], [60, 56], [82, 52], [96, 42], [104, 32], [109.7, 20.5]];

const Reach: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fa = m.at("far", 2), re = m.at("reach", 10), wa = m.at("way", 22), ba = m.at("baltic", 34), so = m.at("south", 60), s2 = m.at("sea2", 76);
  const cam = camMix({ center: [60, 54], scale: 520 }, { center: [80, 42], scale: 470 }, m.lerp([wa, so], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <AMap cam={cam} colors={pairColors(m.t >= fa ? 1 : 0, { lift: 0.3 * m.pulse(fa, 16) })}>
          <Line via={ROUTE} k={m.lerp([re, s2], [0, 1])} color="#ffd166" width={14} glow={0.5} />
          <MapPin at={[20.5, 54.7]} k={m.pop(ba - 6)} hit={ba} />
          <MapPin at={[109.7, 20.5]} k={m.pop(s2 - 4)} hit={s2} />
          <MapLabel at={[14, 57.5]} text="BALTIC SEA" size={46} k={m.pop(ba)} />
          <MapLabel at={[114, 16]} text="SOUTH CHINA SEA" size={46} k={m.pop(s2)} />
          <MapLabel at={[90, 60]} text="ONE COUNTRY" size={64} k={m.pop(re)} hit={wa} />
        </AMap>
      </View>
    </Stage>
  );
};
export default Reach;
