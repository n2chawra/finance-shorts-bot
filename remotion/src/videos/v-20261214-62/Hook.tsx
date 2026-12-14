// Hook: "साउथ कोरिया छोटा, फिर भी ज़्यादा भीड़ कैसे?" Frame 0: East Asia, India's official outline hovering at true size
// over the mainland, South Korea small to its east, already packed with people dots, the "काल्पनिक" tag on the map.
// "साउथ": Korea's border traces bright, its name tag drops on. "कोरिया": a ring loops round it. "छोटा": India eases in a
// little closer and Korea squashes beside it, the size gap glaring. "भीड़": the camera pushes in to Korea (India's
// north-east edge still in frame) while its crowd packs tighter and jostles. "कैसे?": a question badge pops over Korea.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { CountryDots } from "../../flat/people";
import { GOLD, Hover, Hypo, KOR, KOREA_AT, OnMap, Question, Tag, World, kor, lerpFrame } from "./props";

export const HOOK0 = { center: [111, 32] as [number, number], scale: 1250 };
export const HOOK1 = { center: [124.5, 35.5] as [number, number], scale: 3200 };
export const INDIA_HOVER: [number, number] = [100, 31];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const so = m.at("south", 14), ko = m.at("korea", 23), ch = m.at("chhota", 34), bd = m.at("bheed", 74), ka = m.at("kaise", 80);
  const push = m.lerp([bd - 14, bd + 14], [0, 1]);
  const frame = lerpFrame(HOOK0, HOOK1, push);
  const near = m.lerp([ch - 4, ch + 16], [0, 1], (x) => 1 - Math.pow(1 - x, 3) * Math.cos(x * 3));
  return (
    <Stage p={p} bg="#0f2236" vignette={0.3}>
      <View zoom={1 + m.wave(90, 0.008)}>
        <World frame={frame} t={m.t} india={0} colors={kor({ trace: m.lerp([so, so + 22], [0, 1]), traceColor: GOLD, lift: 0.2 + 0.5 * m.pulse(ch + 6, 10) })}>
          <Hover to={[INDIA_HOVER[0] - 3 + 3 * near, INDIA_HOVER[1]]} up={46 + 6 * Math.sin(m.t / 14)} o={0.9} />
          <CountryDots name={KOR} n={56} k={0.55 + 0.45 * m.lerp([bd - 6, bd + 14], [0, 1])} color={GOLD} r={4 + 3 * push} t={m.t * (1 + 2 * push)} seed="hook" />
          <OnMap at={KOREA_AT}>{(x, y) => (
            <g>
              <Ring x={x} y={y} r={70 + 60 * push} ry={95 + 80 * push} k={m.lerp([ko, ko + 14], [0, 1])} hit={bd} color="#ffffff" width={8} />
              <Alive x={x - 150} y={y - 170} k={m.pop(so, 10)} hit={ch} idle={0.6}><Tag x={x - 150} y={y - 170} k={1} text="साउथ कोरिया" /></Alive>
              <Alive x={x - 20} y={y + 230} k={m.pop(ka, 9)} idle={0.8}><Question x={x - 20} y={y + 230} k={1} t={m.t} /></Alive>
            </g>
          )}</OnMap>
        </World>
      </View>
      <Hypo t={m.t} />
    </Stage>
  );
};

export default Hook;
