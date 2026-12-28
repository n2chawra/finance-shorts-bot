// Question: "Three giants. Surely one beats Russia's land, or India's crowd?" The whole world with the three merged
// blocks: on "Three" they pulse in turn; on "giants" a crown pops on each; on "Russia's" Russia lights grey with a LAND
// sign and the camera moves to it, resting on "land"; on "India's" India lights with a PEOPLE sign; on "crowd" a crowd
// of tiny people fills India.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Sign } from "../../flat/life";
import { AR, BLOCK_COL, CrownSign, Crowd, INDIA, Map, On, PT, SEA, SP, WORLD, block, mixF, type LL } from "./props";

const MIDS: [LL, string][] = [[[-62, -12], BLOCK_COL.spanish!], [[20, 22], BLOCK_COL.arabic!], [[-45, -8], BLOCK_COL.portuguese!]];

const Question: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const th = m.at("three", 2), gi = m.at("giants", 12), ru = m.at("russias", 26), la = m.at("land", 34), ind = m.at("indias", 44), cr = m.at("crowd", 52);
  const f = mixF(mixF(WORLD, { center: [70, 45], scale: 300 }, m.lerp([ru - 2, la + 6], [0, 1])), { center: [78, 25], scale: 520 }, m.lerp([ind - 2, ind + 12], [0, 1]));
  const colors = {
    ...block(SP, BLOCK_COL.spanish!, m.t, {}, true, { lift: 0.3 * m.pulse(th + 2, 10) }),
    ...block(AR, BLOCK_COL.arabic!, m.t, {}, true, { lift: 0.3 * m.pulse(th + 6, 10) }),
    ...block(PT, BLOCK_COL.portuguese!, m.t, {}, true, { lift: 0.3 * m.pulse(th + 10, 10) }),
    Russia: { fill: "#c9c9d6", k: m.lerp([ru, ru + 8], [0, 1]), trace: m.lerp([ru, ru + 14], [0, 1]), traceColor: "#ffffff", flag: "Russia" },
    India: { fill: INDIA, flag: "India", k: m.lerp([ind, ind + 8], [0, 1]), trace: m.lerp([ind, ind + 14], [0, 1]), traceColor: "#ffffff" },
  };
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.012)}>
        <Map f={f} colors={colors}>
          {MIDS.map(([at, c], i) => (
            <On key={i} at={at} draw={(x, y) => {
              const k = m.pop(gi + i * 3);
              return k > 0 ? <path transform={`translate(${x} ${y - 60 - (1 - Math.min(1, k)) * 80}) scale(${1.5 * (0.8 + 0.2 * k)})`} d="M-50,20 l15,-50 l20,30 l15,-45 l15,45 l20,-30 l15,50 z" fill="#ffd84a" stroke={INK} strokeWidth={5} /> : null;
            }} />
          ))}
          <MapLabel at={[95, 56]} text="RUSSIA" size={60} hit={ru} k={m.lerp([ru, ru + 6], [0, 1])} />
          <On at={[60, 58]} draw={(x, y) => <Sign x={x} y={y} text="LAND" w={260} h={110} size={66} pole={120} k={m.lerp([la - 2, la + 6], [0, 1])} hit={la} seed="land" />} />
          <MapLabel at={[79, 23]} text="INDIA" size={60} hit={ind} k={m.lerp([ind, ind + 6], [0, 1])} />
          <On at={[92, 8]} draw={(x, y) => <Sign x={x} y={y + 160} text="PEOPLE" w={300} h={110} size={66} pole={120} k={m.lerp([ind + 2, ind + 10], [0, 1])} hit={cr} seed="ppl" />} />
          <On at={[73, 30]} draw={(x, y) => <Crowd x={x - 40} y={y - 40} w={340} h={380} n={150} k={m.lerp([cr, cr + 18], [0, 1])} color={INDIA} t={m.t} />} />
        </Map>
      </View>
      <CrownSign t={m.t} hit={gi} k={1 - m.lerp([ru - 6, ru + 4], [0, 1])} />
    </Stage>
  );
};
export default Question;
