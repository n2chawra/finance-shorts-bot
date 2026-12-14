// "पर लोग? भारत में साउथ कोरिया से सिर्फ़ {pop_ratio} ज़्यादा लोग हैं।" India back home and South Korea in its place, both
// whole in frame. "लोग?": the first people pop in. "भारत": India's crowd pours in from Delhi and spreads over the map,
// its name tag drops on. "साउथ": a ring loops round Korea, its few people pop in, its tag drops on. "सिर्फ़": the ratio
// board stamps on between them and the camera eases in a little. "count"/"ज़्यादा": the figure rolls up while India's
// crowd swells. Dot counts picture the ratio (283 : 10).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { CountryDots } from "../../flat/people";
import { GOLD, KBLUE, KOR, KOREA_AT, OnMap, Sign, Tag, World, kor } from "./props";

type Params = { fig?: { ratio?: string } };
const FRAME = { center: [101, 25] as [number, number], scale: 1000 };
const DELHI: [number, number] = [77.2, 28.6];

const People: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ratio = (p.beat.params as Params).fig?.ratio ?? "";
  const lo = m.at("log", 17), bh = m.at("bharat", 33), so = m.at("south", 47), si = m.at("sirf", 72), zy = m.at("zyada", 143), ct = m.at("count", 90);
  const swell = m.pulse(zy + 4, 14);
  return (
    <Stage p={p} bg="#0f2236" vignette={0.3}>
      <View zoom={m.lerp([si - 4, si + 18], [1.0, 1.06]) + m.wave(90, 0.008)} cy={m.lerp([si - 4, si + 18], [960, 1000])}>
        <World frame={FRAME} t={m.t} colors={kor({ lift: 0.15, trace: m.lerp([so, so + 14], [0, 1]), traceColor: GOLD })}>
          <CountryDots name="India" n={283} k={m.lerp([lo, bh + 30], [0, 1])} from={DELHI} color={GOLD} r={4.5 + 1.5 * swell} t={m.t * (1 + swell)} seed="in" />
          <CountryDots name={KOR} n={10} k={m.lerp([so, so + 14], [0, 1])} color="#ffffff" r={4.5} t={m.t} seed="kr" />
          <OnMap at={[79, 22]}>{(x, y) => <Alive x={x} y={y + 40} k={m.pop(bh, 10)} hit={zy} idle={0.6}><Tag x={x} y={y + 40} k={1} text="भारत" bg={GOLD} /></Alive>}</OnMap>
          <OnMap at={KOREA_AT}>{(x, y) => (
            <g>
              <Ring x={x} y={y} r={48} ry={64} k={m.lerp([so, so + 12], [0, 1])} color="#ffffff" width={7} />
              <Alive x={x - 140} y={y + 130} k={m.pop(so + 4, 10)} idle={0.6}><Tag x={x - 140} y={y + 130} k={1} text="साउथ कोरिया" bg="#ffffff" /></Alive>
            </g>
          )}</OnMap>
        </World>
      </View>
      <Alive x={540} y={330} k={m.pop(si, 10)} hit={zy} idle={0.5}><Sign x={540} y={330} k={1} value={countText(ratio, m.lerp([si, ct + 45], [0.05, 1]))} unit="ज़्यादा लोग" fill={KBLUE} /></Alive>
    </Stage>
  );
};

export default People;
