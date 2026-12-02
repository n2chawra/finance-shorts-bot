// "English links Britain, America and Australia, a country with a coast on every ocean on Earth." The whole world:
// ENGLISH writes on; Britain, the United States and Australia fill blue with their flags on their words (Ireland and New
// Zealand with them); their coasts trace in gold; waves ripple on every ocean.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { ENGLISH, ENG_C, Map, On, Word, blend, type Frame } from "./props";

const WORLD: Frame = { center: [25, 12], scale: 172 };
const WAVES: [number, number][] = [[-35, 25], [-150, 10], [75, -20], [-30, -50], [160, -45], [-160, 72]];

const English: React.FC<SceneProps> = (p) => {
  const flag = ["United Kingdom", "United States of America", "Australia"];
  const m = motion(p);
  const en = m.at("english", 0), br = m.at("britain", 10), am = m.at("america", 22), au = m.at("australia", 34), co = m.at("coast", 52), oc = m.at("ocean", 66);
  const when: Record<string, number> = { "United Kingdom": br, Ireland: br + 4, "United States of America": am, Australia: au, "New Zealand": au + 4 };
  const colors = Object.fromEntries(ENGLISH.map((n) => {
    const q = m.lerp([when[n]! - 2, when[n]! + 10], [0, 1]);
    return [n, { fill: ENG_C, k: q, outline: blend("#4a3218", ENG_C, q), trace: m.lerp([co, co + 24], [0, 1]), ...(flag.includes(n) ? { flag: n } : {}) }];
  }));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.lerp([oc, m.end], [0, 0.04])}>
        <Map f={WORLD} colors={colors}>
          {WAVES.map((w, i) => <On key={i} at={w} draw={(x, y) => {
            const k = m.lerp([oc + i * 2, oc + i * 2 + 8], [0, 1]);
            const dx = 10 * Math.sin(m.t / 9 + i);
            return k > 0 ? <path d={`M${x - 50 + dx},${y} q25,-18 50,0 q25,-18 50,0`} fill="none" stroke="#ffffff" strokeWidth={7} strokeLinecap="round" opacity={k} /> : null;
          }} />)}
        </Map>
      </View>
      <Word x={540} y={430} text="ENGLISH" k={m.lerp([en, en + 12], [0, 1])} color={ENG_C} size={96} />
    </Stage>
  );
};
export default English;
