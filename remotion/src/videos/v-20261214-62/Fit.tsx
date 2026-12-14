// "अगर साउथ कोरिया भारत की जगह आ जाए, तो भारत उससे पूरे {krc_ratio} बड़ा निकले।" It opens where the hook left off, close
// on South Korea packed with people. "साउथ": Korea lifts off its peninsula with its flag and shadow. "जगह": the camera
// pulls back to Asia and Korea flies west on an arc. "आ": it lands on India's official map with a bump and a ring, a
// small patch over the plains, and the camera settles on India. "भारत": India's coast traces bright. "पूरे": copies of
// Korea drop in across India one by one, west to east, each landing with a little squash. "बड़ा": the tally sign
// board counts up with the figure as the copies land, punching on "बड़ा". The number of copies pictures the ratio.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { CoastLine, tilesIn } from "../../flat/india";
import { Lift } from "../../flat/map";
import { CountryDots } from "../../flat/people";
import { GOLD, KBLUE, KOR, OnMap, Sign, Hypo, World, kor, lerpFrame } from "./props";
import { HOOK1 } from "./Hook";

type Params = { fig?: { count?: string } };
const TILES = tilesIn("India", [330, 330], [68, 98], [6, 37]);
const FIRST: [number, number] = [80, 25];
const ASIA = { center: [103, 29] as [number, number], scale: 1050 };
const INDIA = { center: [82, 23] as [number, number], scale: 1750 };

const Fit: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const count = (p.beat.params as Params).fig?.count ?? "";
  const so = m.at("south", 17), ja = m.at("jagah", 61), aa = m.at("aa", 70), bh = m.at("bharat", 93), po = m.at("poore", 123), bd = m.at("bada", 196);
  const out = m.lerp([so - 2, ja + 4], [0, 1]), home = m.lerp([aa - 2, aa + 26], [0, 1]);
  const frame = home > 0 ? lerpFrame(ASIA, INDIA, home) : lerpFrame(HOOK1, ASIA, out);
  const fly = m.lerp([ja - 6, aa], [0, 1], (x) => x * x * (3 - 2 * x));
  const hop = m.lerp([so, so + 10], [0, 1]) * (1 - fly);
  const rest = TILES.filter((c) => Math.hypot(c[0] - FIRST[0], c[1] - FIRST[1]) > 1.2);
  const each = Math.max(1.2, (bd - 8 - po) / Math.max(1, rest.length));
  return (
    <Stage p={p} bg="#0f2236" vignette={0.3}>
      <View zoom={1 + m.wave(90, 0.008)}>
        <World frame={frame} t={m.t} india={1} colors={kor({ k: 1 - 0.6 * m.lerp([so, so + 8], [0, 1]), lift: 0 })}>
          <CoastLine name="India" k={m.lerp([bh, bh + 26], [0, 1])} color={GOLD} />
          <CountryDots name={KOR} n={56} k={1 - m.lerp([so, so + 8], [0, 1])} color={GOLD} r={7} t={m.t} seed="hook" />
          {rest.map((c, i) => {
            const at = po + i * each;
            if (m.t < at) return null;
            const d = m.pop(at, 10, 200);
            const wave = 14 * m.pulse(bd + 2 + (i / rest.length) * 24, 6);
            return (
              <OnMap key={i} at={c}>{(x, y) => (
                <g transform={`translate(${x} ${y - 40 * (1 - Math.min(1, d)) - wave}) scale(${0.6 + 0.4 * d}) translate(${-x} ${-y})`} opacity={Math.min(1, d * 2)}>
                  <Lift name={KOR} to={c} k={1} fill={i % 2 ? KBLUE : "#5a8be6"} />
                </g>
              )}</OnMap>
            );
          })}
          <OnMap at={FIRST}>{(x, y) => (
            <Alive x={x} y={y} hit={aa} ring="#ffffff" ringR={60} idle={0}>
              <g transform={`translate(0 ${-30 * hop - Math.sin(fly * Math.PI) * 120})`}>
                <Lift name={KOR} to={FIRST} k={fly} fill={KBLUE} flag={KOR} flagK={1} />
              </g>
            </Alive>
          )}</OnMap>
        </World>
      </View>
      <Alive x={540} y={330} k={m.pop(po + 8, 10)} hit={bd} idle={0.5}><Sign x={540} y={330} k={1} value={countText(count, m.lerp([po + 8, bd - 6], [0.03, 1]))} unit="बड़ा" fill={KBLUE} /></Alive>
      <Hypo t={m.t} y={180} k={1} />
    </Stage>
  );
};

export default Fit;
