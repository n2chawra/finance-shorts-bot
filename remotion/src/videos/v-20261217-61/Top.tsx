// "और लद्दाख का सबसे ऊपरी सिरा? आइसलैंड की राजधानी रेक्याविक से भी ऊपर!" From the pole the camera eases to a frame that
// holds both the moved India's top and Iceland (one move, on "लद्दाख"); the moved India's border lights gold and Ladakh's
// tag drops. "सिरा?": a gold ring loops round the northern tip. "आइसलैंड": Iceland traces gold and fills with its flag, its
// tag drops. "रेक्याविक": Reykjavik's pin drops and its latitude ring runs east across the top of the world to the tip.
// "ऊपर!": the camera leans in a little (Iceland stays in frame), the ring flashes, the moved India hops and a gold arrow springs up from the ring past the tip.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { Alive, Ring } from "../../flat/life";
import { LatRing } from "../../flat/polar";
import { Arctic, F, GOLD, Moved, OnMap, REYK, RUS, TIP, Tag, UpArrow, lerpFrame, moved } from "./props";

const NW = { center: [50.75, 69.38] as [number, number], scale: 1400 };
const TOPCLOSE = { center: [62, 66.5] as [number, number], scale: 1900 };
const smooth = (x: number) => x * x * (3 - 2 * x);

const Top: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ks = m.at("kashmir", 14), si = m.at("sira", 51), ic = m.at("iceland", 65), re = m.at("reyk", 108), up = m.at("upar", 143);
  const frame = lerpFrame(lerpFrame(F.pole, NW, m.lerp([ks - 6, si], [0, 1], smooth)), TOPCLOSE, m.lerp([up - 22, up + 14], [0, 0.35], smooth));
  const tp = moved(TIP);
  const ring = m.lerp([re, up - 10], [0, 0.27], smooth);
  return (
    <Stage p={p} bg="#2a5677" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.025 * m.pulse(up + 10, 10)}>
        <Arctic frame={frame} home={1} colors={{ Russia: { fill: RUS, flag: "Russia", k: 1 }, Iceland: { fill: "#02529c", flag: "Iceland", k: m.lerp([ic, ic + 12], [0, 1]), trace: m.lerp([ic, ic + 22], [0, 1]), traceColor: GOLD } }}>
          <Moved k={1} edge={m.lerp([ks, ks + 14], [0, 1])} lift={0.6 * m.pulse(up + 6, 14)} />
          <LatRing lat={REYK[1]} from={REYK[0]} k={ring} color={GOLD} width={12 + 6 * m.pulse(up + 4, 12)} dash={false} />
          <MapPin at={REYK} k={m.pop(re, 9)} hit={up} color="#e8453c" r={28} />
          <OnMap at={REYK}>{(x, y) => <Alive x={x + 40} y={y + 100} k={m.pop(re + 2, 9)} hit={up} idle={0.6}><Tag x={x + 40} y={y + 100} k={1} text="रेक्याविक" bg={GOLD} size={62} /></Alive>}</OnMap>
          <OnMap at={[-18.8, 64.9]}>{(x, y) => <Ring x={x} y={y} r={90} ry={70} k={m.lerp([ic + 4, ic + 18], [0, 1])} hit={re} color="#ffffff" width={8} />}</OnMap>
          <OnMap at={[-18, 66]}>{(x, y) => <Alive x={x} y={y - 140} k={m.pop(ic + 4, 9)} idle={0.6}><Tag x={x} y={y - 140} k={1} text="आइसलैंड" bg="#ffffff" size={60} /></Alive>}</OnMap>
          <OnMap at={tp}>{(x, y) => (
            <g>
              <Ring x={x} y={y + 10} r={90} k={m.lerp([si, si + 12], [0, 1])} hit={up} color={GOLD} width={10} />
              <Alive x={x + 20} y={y + 190} k={m.pop(ks, 9)} hit={si} idle={0.6}><Tag x={x + 20} y={y + 190} k={1} text="लद्दाख" size={60} /></Alive>
            </g>
          )}</OnMap>
          <OnMap at={[tp[0] - 3.5, REYK[1]]}>{(x, y) => (
            <OnMap at={[tp[0] - 3.5, tp[1] + 4.5]}>{(_x2, y2) => <UpArrow x={x} y0={y} y1={y2} k={m.lerp([up, up + 10], [0, 1], (q) => 1 - (1 - q) ** 3)} t={m.t} />}</OnMap>
          )}</OnMap>
        </Arctic>
      </View>
    </Stage>
  );
};

export default Top;
