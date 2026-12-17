// People: "इतनी ज़मीन पर, लोग भारत के आधे भी नहीं, बस {pop_pct}!" People dots pour into the eight countries on "इतनी", the
// camera pulls back on "ज़मीन" to the whole region with the eight traced, India packs dense with dots on "भारत", and the
// board drops with the eight's share of India's people on "बस". Dot counts picture the ratio; the figure is on the board.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { CountryDots } from "../../flat/people";
import { Board, C, Ctry, EIGHT, F, MapView, OnMap, Pill, Rim, lerpFrame, share, type Name } from "./props";

type Params = { fig?: { pct?: string } };
// how the eight's people split between them (rough shares, only to spread the dots; the figure is computed by code)
const SPLIT: Record<Name, number> = { Indonesia: 0.41, Philippines: 0.17, Vietnam: 0.14, Thailand: 0.11, Myanmar: 0.08, Malaysia: 0.05, Cambodia: 0.03, Laos: 0.01 };
const INDIA_DOTS = 160;

const People: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pct = (p.beat.params as Params).fig?.pct ?? "";
  const it = m.at("peo0", 2), za = m.at("peo1", 14), bh = m.at("peo2", 30), bs = m.at("peo3", 52), ad = m.at("peo4", 40);
  const se = Math.round(INDIA_DOTS * share(pct));
  // an eased pull-back to the whole region on "ज़मीन", then a slight push on "बस" that keeps India and the eight in frame
  const frame = lerpFrame(lerpFrame(F.east, F.region, m.lerp([za - 8, za + 30], [0, 1])), { center: [93, 12], scale: 1290 }, m.lerp([bs - 4, bs + 24], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.012)}>
        <MapView frame={frame}>
          {EIGHT.map((n) => <Ctry key={n} name={n} k={0} flagK={0} o={0.85} />)}
          {EIGHT.map((n, i) => (
            <CountryDots key={`d${n}`} name={n} n={Math.max(1, Math.round(se * SPLIT[n]))} k={m.lerp([i * 2, it + 14 + i * 2], [0.35, 1])} color="#ffffff" r={15} t={m.t} seed={n} />
          ))}
          <CountryDots name="India" n={INDIA_DOTS} k={m.lerp([bh - 2, bh + 20], [0, 1])} color="#ffd84a" r={13} t={m.t} seed="india" />
          <Rim k={m.lerp([bh, bh + 20], [0, 1])} color="#ffd84a" />
          {/* "आधे भी नहीं": a ring gathers the eight's thin crowd, the tag rides on it */}
          <OnMap at={[110, 8]}>{(x, y) => (
            <g>
              <Ring x={x} y={y} r={300} ry={430} k={m.lerp([ad - 4, ad + 10], [0, 1])} hit={ad + 4} color="#ffffff" width={10} seed="eight" />
              <Alive x={x} y={y - 450} hit={ad + 6}><Pill x={x} y={y - 450} k={m.pop(ad, 8)} text="आधे भी नहीं" bg="#7a4a2a" size={54} /></Alive>
            </g>
          )}</OnMap>
        </MapView>
        <Pill x={540} y={300} k={1 - m.lerp([bs - 8, bs - 2], [0, 1])} text="पर लोग कितने?" bg="#1f3b57" size={60} />
        <Alive x={540} y={330} hit={bs + 6}><Board x={540} y={330} k={m.pop(bs - 2, 12)} title="भारत के लोगों का" value={pct} bg={C.Myanmar.fill} hit={m.pulse(bs + 6, 10)} /></Alive>
      </View>
    </Stage>
  );
};
export default People;
