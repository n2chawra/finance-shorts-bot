// Promise: "One is on the other side of the world." The hook's fourth GUINEA sign, the one standing in the empty
// Atlantic with its question mark, takes off on "one" and rides the head of a dotted line east across Africa and the
// Indian Ocean while the camera flies after it in one eased rise and descent (no cut); Papua New Guinea traces round
// in its flag at the far end on "other", and on "world" the camera lands close on it and the sign slams down there.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { ImpactRing, Sign } from "../../flat/life";
import { ATLANTIC_4TH, COAST_WIDE, Dotted, GB, GB_C, GN, GN_C, GQ, GQ_C, Map, On, PACIFIC, PG, PG_C, QMark, SEA, flagFill, fly } from "./props";

const Other: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const on = m.at("one", 9), ot = m.at("other", 31), wo = m.at("world", 53);
  // one flight: up off West Africa, across the world, down onto New Guinea as "world" is said
  const k = m.lerp([on - 2, wo + 6], [0, 1], (x) => x);
  const f = fly(COAST_WIDE, PACIFIC, k, 5.5);
  // the line's head moves with the camera (the same easing), so the flying sign stays near the middle of the frame
  const q = Math.max(0, Math.min(1, (k * 1.08)));
  const line = q * q * q * (q * (q * 6 - 15) + 10);
  const colors = {
    [GN]: flagFill(GN, { trace: 1, lift: 0.3 }),
    [GB]: flagFill(GB, { trace: 1, lift: 0.3 }),
    [GQ]: flagFill(GQ, { trace: 1, lift: 0.3 }),
    [PG]: flagFill(PG, { flag: "Papua New Guinea", k: m.lerp([ot, ot + 10], [0, 1]), trace: m.lerp([ot, ot + 22], [0, 1]), lift: 0.3 * m.lerp([ot, ot + 10], [0, 1]) }),
  };
  // the rider: a small hop up before it leaves (anticipation), a tilt while it flies, upright and slammed down on "world"
  const hop = 26 * m.pulse(on, 5);
  const tilt = 14 * m.lerp([on, on + 8], [0, 1]) * (1 - m.lerp([wo - 8, wo], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1 + m.wave(90, 0.006)}>
        <Map f={f} t={m.t} colors={colors} detail="50m">
          <On at={GB_C} draw={(x, y) => <Sign x={x + 10} y={y} text="GUINEA" h={102} pole={330} k={1} out={on + 4} seed="gb" />} />
          <On at={GN_C} draw={(x, y) => <Sign x={x + 30} y={y} text="GUINEA" h={102} pole={170} k={1} out={on + 6} seed="gn" />} />
          <On at={GQ_C} draw={(x, y) => <Sign x={x - 150} y={y} text="GUINEA" h={102} pole={230} k={1} out={on + 8} seed="gq" />} />
          <On at={PG_C} draw={(x, y) => <ImpactRing x={x - 10} y={y} r={150} p={m.lerp([wo + 2, wo + 16], [0, 1], (v) => v)} color="#ffffff" flat={0.45} width={8} />} />
          <Dotted a={ATLANTIC_4TH} b={PG_C} k={Math.max(0.001, line)} bend={-0.08} width={14} head={(x, y) => (
            <g transform={`translate(0 ${-hop}) rotate(${tilt} ${x} ${y})`}>
              <Sign x={x - 10} y={y} text="GUINEA" h={102} pole={210} k={1} hit={wo + 2} seed="g4" />
              <QMark x={x + 160} y={y - 260} k={1} t={m.t} size={170} />
            </g>
          )} />
        </Map>
      </View>
    </Stage>
  );
};
export default Other;
