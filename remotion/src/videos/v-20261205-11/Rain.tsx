// "Out here it almost never rains, so nothing grows and no one can farm. So where is everyone?" Close on the Western
// Desert: the sun blazes up; a cloud drifts over and dries away with no rain; a sprout pokes up and withers; an old
// plough sinks in the sand and a red cross stamps over it; a question mark drops on the empty sand.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Glow, Limb, Stamp, Stage, View, motion } from "../../flat/kit";
import { StormCloud, Sprout } from "../../flat/nature";
import { Dunes, EG_FILL, Map, On, QMark, Sea, SEA, mixF } from "./props";

const Rain: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ou = m.at("out", 2), ra = m.at("rains", 20), gr = m.at("grows", 50), fa = m.at("farm", 80), ev = m.at("everyone", 110);
  const f = mixF({ center: [27.6, 26.6], scale: 9000 }, { center: [28.2, 26.4], scale: 7600 }, m.lerp([fa, fa + 24], [0, 1]));
  const wither = m.lerp([gr + 18, gr + 40], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.01)}>
        <Map f={f} colors={{ Egypt: { fill: EG_FILL, k: 1 } }}>
          <Sea />
          <Dunes t={m.t} />
          <On at={[28.4, 28.6]} draw={(x, y) => {
            const k = m.pop(ou);
            return k > 0 ? <g transform={`translate(${x},${y + (1 - Math.min(1, k)) * 120})`}>
              <Glow x={0} y={0} r={200 + 20 * Math.sin(m.t / 6)} color="#ffcf4a" o={0.6} />
              <Ball x={0} y={0} r={80} fill="#ffcf4a" />
            </g> : null;
          }} />
          <On at={[26.8, 28.0]} draw={(x, y) => <g opacity={1 - m.lerp([ra + 26, ra + 46], [0, 1])}><StormCloud x={x + m.lerp([ra - 10, ra + 40], [-200, 60])} y={y} w={340} t={m.t} k={m.pop(ra - 4)} rain={0} /></g>} />
          <On at={[27.6, 26.6]} draw={(x, y) => <g transform={`translate(${x},${y})`} opacity={1 - 0.4 * wither}>
            <g style={{ filter: wither > 0 ? `sepia(${wither}) saturate(${1 - wither * 0.6})` : undefined }}>
              <Sprout x={0} y={0} h={170 * (1 - 0.5 * wither)} k={m.lerp([gr - 6, gr + 12], [0, 1])} t={m.t} color={wither > 0.5 ? "#9a7a3a" : undefined} />
            </g>
          </g>} />
          <On at={[28.9, 25.9]} draw={(x, y) => {
            const k = m.pop(fa - 4);
            return k > 0 ? <g transform={`translate(${x},${y + (1 - Math.min(1, k)) * -80})`}>
              <Limb a={[-90, -10]} b={[60, -60]} w={14} color="#7a4a2a" sw={4} />
              <path d="M40,-70 L110,-20 L80,10 L30,-40 Z" fill="#8a8f99" stroke="#1d1a2b" strokeWidth={5} />
              <Stamp x={10} y={-40} text="X" size={110} k={m.pop(fa + 8)} rot={0} hit={ev} />
            </g> : null;
          }} />
          <On at={[27.2, 25.3]} draw={(x, y) => <QMark x={x} y={y - 60} size={110} k={m.pop(ev)} t={m.t} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Rain;
