// "It's the place in the ocean farthest from any land on Earth." The same pin; rings of empty sea ripple out from it
// on "ocean"; on "farthest" the camera pulls back over the whole South Pacific while the rings keep growing; on "land"
// the far coasts light up at the edges; on "Earth" a FARTHEST FROM LAND sign drops beside the pin.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { CLOSE, NIGHT, NMap, NEMO, NemoPin, OCEAN, On, camMix } from "./props";

const Far: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pl = m.at("place", 4), oc = m.at("ocean", 20), fa = m.at("farthest", 40), la = m.at("land", 62), ea = m.at("earth", 85);
  const cam = camMix(CLOSE, OCEAN, m.lerp([0, ea + 10], [0, 1]));
  const lit = m.lerp([la, la + 14], [0, 1]);
  return (
    <Stage p={p} bg={NIGHT} vignette={0.45}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <NMap cam={cam} colors={{ Chile: { fill: "#e0b26a", k: lit, lift: 0.4 * lit }, Peru: { fill: "#e0b26a", k: lit }, "New Zealand": { fill: "#e0b26a", k: lit, lift: 0.4 * lit } }}>
          <On at={NEMO} draw={(x, y) => (
            <g>
              {[0, 1, 2, 3].map((i) => {
                const q = ((m.t + i * 14) % 56) / 56;
                return m.t > pl ? <circle key={i} cx={x} cy={y} r={60 + q * 520} fill="none" stroke="#cfe7ef" strokeWidth={8 * (1 - q) + 2} opacity={0.8 * (1 - q)} /> : null;
              })}
              <NemoPin x={x} y={y} k={1} t={m.t + 4 * m.pulse(pl, 10)} glow={m.pulse(pl, 14)} />
            </g>
          )} />
          <MapLabel at={[-70, -22]} text="SOUTH AMERICA" size={50} k={lit} />
          <MapLabel at={[-122, -70]} text="ANTARCTICA" size={50} k={lit} />
          <MapLabel at={[-123.4, -45.8]} text="POINT NEMO" size={60} k={1 - m.lerp([fa, fa + 10], [0, 1])} />
        </NMap>
      </View>
      <Sign x={540} y={330} text="FARTHEST FROM LAND" w={760} h={110} size={56} color="#f6e2a8" k={m.pop(fa)} hit={ea} />
    </Stage>
  );
};
export default Far;
