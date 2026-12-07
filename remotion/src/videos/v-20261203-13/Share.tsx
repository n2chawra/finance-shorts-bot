// "Split between every member of the United Nations, each country gets about {each} people." A dashed line cuts across
// the world map; countries tick on one after another; a row of flag poles springs up under the UN's blue ring; every
// country fills to the same shade; the share sign counts up and little people fill it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { MapRoute } from "../../flat/map";
import { Map, Person, Pole, Sign, WORLD, mix, type Frame } from "./props";

type Params = { fig?: { each?: string } };

const NAMES = ["China", "United States of America", "Brazil", "Russia", "Australia", "Canada", "Indonesia", "Nigeria", "Egypt", "Mexico", "Japan", "Argentina", "Saudi Arabia", "Iran", "Kazakhstan", "Algeria", "Dem. Rep. Congo", "Mongolia", "Peru", "Pakistan"];
const POLES = ["China", "Brazil", "Nigeria", "Japan", "Mexico", "Egypt", "Indonesia"];
const SHARE_F: Frame = { center: [100, 15], scale: 240 };

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const each = (p.beat.params as Params).fig?.each ?? "";
  const sp = m.at("split", 2), ev = m.at("every", 10), me = m.at("member", 20), un = m.at("united", 30), na = m.at("nations", 38), ea = m.at("each", 50), ge = m.at("gets", 62), ab = m.at("about", 70), pe = m.at("people", 100);
  const f = mix(WORLD, SHARE_F, m.lerp([na - 6, na + 24], [0, 1]));
  const colors = Object.fromEntries(NAMES.map((n, i) => [n, { fill: "#f2c26b", k: Math.max(m.lerp([ev + i * 1.5, ev + 6 + i * 1.5], [0, 0.6]), m.lerp([na, na + 14], [0, 1])) }]));
  const ring = m.lerp([un, un + 10], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.lerp([ge, ge + 30], [0, 0.12]) + m.wave(80, 0.006)} cy={960 - m.lerp([ge, ge + 30], [0, 120])}>
        <Map f={f} colors={colors} india="#f2c26b">
          <MapRoute via={[[20, 55], [100, 15], [170, -25]]} k={m.lerp([sp, sp + 16], [0, 1])} color="#ffffff" width={8} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g opacity={ring}>
          <circle cx={540} cy={1180} r={150 + 8 * m.pulse(un + 4, 10)} fill="none" stroke="#4b92db" strokeWidth={14} />
          <circle cx={540} cy={1180} r={115} fill="none" stroke="#4b92db" strokeWidth={6} strokeDasharray="20 14" />
        </g>
        {POLES.map((n, i) => <Pole key={n} x={190 + i * 118} y={1330} flag={n} k={m.pop(me + i * 2, 12)} t={m.t + i * 5} s={0.9} />)}
        <Sign x={540} y={500} label="EACH COUNTRY GETS" value={countText(each, m.lerp([ab, ab + 26], [0, 1]))} k={m.pop(ea, 12)} pulse={m.pulse(ge, 10)} w={560} />
        {Array.from({ length: 9 }).map((_, i) => m.t >= pe + i * 2 ? <Person key={i} x={330 + i * 52} y={620 + Math.sin(m.t / 5 + i) * 3} s={46} c={["#e8453c", "#2f6fb0", "#f2b134"][i % 3]!} /> : null)}
      </svg>
    </Stage>
  );
};
export default Share;
