// Crowd (payoff): "यानी भारत में, अर्जेंटीना से {ppl_ratio} लोग।" India packed with its crowd beside Argentina and its
// handful of people. India's crowd swells and pulses on "भारत"; from "अर्जेंटीना" small copies of Argentina fly out of it on
// arcs and land inside India one after another, faster and faster (as many copies as the ratio from params.fig rounds
// to: a picture of "this many Argentinas", never a typed count), until India is full of them; the ratio slams onto a
// board on "लोग" as the camera settles on India.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { CountryDots, dotsIn } from "../../flat/people";
import { Lift } from "../../flat/map";
import { indiaOutline } from "../../flat/india";
import { Argentina, Board, F, IndiaView, OnMap, Rim, SIDE, SKY, lerpFrame } from "./props";
import { ArgPeople } from "./People";

type Params = { fig?: { ratio?: string } };

const Crowd: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ratio = (p.beat.params as Params).fig?.ratio ?? "";
  const bh = m.at("r0", 16), ar = m.at("r1", 45), rf = m.at("rf", 68), rm = m.at("rm", 107), lo = m.at("r2", 131);
  const n = Math.max(1, Math.min(60, Math.round(parseFloat(ratio.replace(/[^0-9.]/g, "")) || 1)));
  const spots = dotsIn(indiaOutline(), n, "argcopies");
  // the first half lands by "rf"'s neighbourhood, the rest by "rm": copies leave faster and faster
  const start = (i: number) => (i < n / 2 ? ar + (rf - ar + 10) * (i / (n / 2)) : rf + 10 + (rm - rf - 4) * ((i - n / 2) / (n / 2)));
  const frame = lerpFrame(F.side, F.india, m.lerp([rm, lo + 10], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.01) + 0.04 * m.pulse(lo + 2, 8)}>
        <IndiaView frame={frame} t={m.t}>
          <Rim k={1} o={0.6 + 0.4 * m.pulse(bh + 4, 12)} />
          <CountryDots name="India" n={260} k={1} color="#f2a33a" r={7 + 1.6 * m.pulse(bh + 4, 12)} t={m.t} seed="land" />
          <Argentina lat={SIDE[1]} lon={SIDE[0]} lift={0.15 + 0.4 * m.pulse(ar + 2, 10)} o={0.92 * (1 - m.lerp([rm, lo], [0, 0.6]))} hit={ar} />
          <ArgPeople n={8} k={1} t={m.t} />
          {spots.map((to, i) => {
            const q = m.lerp([start(i), start(i) + 14], [0, 1]);
            if (q <= 0) return null;
            const ll: [number, number] = [SIDE[0] + (to[0] - SIDE[0]) * q, SIDE[1] + (to[1] - SIDE[1]) * q + Math.sin(q * Math.PI) * 6];
            const s = 0.2 + 0.1 * Math.sin(q * Math.PI) + 0.04 * m.pulse(start(i) + 15, 4);
            return (
              <OnMap key={i} at={ll}>{(x, y) => (
                <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
                  <Lift name="Argentina" to={ll} k={1} fill={SKY} sx={1.08} />
                </g>
              )}</OnMap>
            );
          })}
        </IndiaView>
        <Board x={540} y={330} k={m.pop(lo - 2, 12)} label="भारत में अर्जेंटीना जितने लोग" value={ratio} w={760} hit={lo + 4} />
      </View>
    </Stage>
  );
};
export default Crowd;
