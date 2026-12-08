// "पर भारत का होकर भी, गोवा को स्टेट बनने के लिए {fact4} तक रुकना पड़ा।" Goa beside Maharashtra and Karnataka: Goa
// fades to grey on "भारत"; a केंद्र शासित board drops on it on "गोवा"; an hourglass drops and runs on "स्टेट"; the year
// tag stamps on "तक"; on "रुकना" the sand runs out, the board flies off and Goa paints and lifts as a state.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, Board, F, GOA, GREY, GREEN, Hourglass, MapView, OnMap, SAFF, YearTag, freeStates, lerpFrame } from "./props";

type Params = { fig?: { year?: string } };

const Ruko: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const bh = m.at("bharat", 2), bi = m.at("bhi", 8), li = m.at("lie", 32), pd = m.at("pada", 58), g = m.at("goa", 12), st = m.at("state", 24), tk = m.at("tak", 40), rk = m.at("rukna", 50);
  const frame = lerpFrame(lerpFrame(F.region, F.coast, m.lerp([tk - 2, tk + 14], [0, 0.8])), F.region, m.lerp([rk, rk + 16], [0, 0.6]));
  const grey = m.lerp([bh, bh + 10], [0, 1]);
  const paint = m.lerp([rk + 4, rk + 20], [0, 1]);
  const states: Record<string, StateFx> = {
    ...freeStates(1),
    [GOA]: paint > 0 ? { fill: GREEN, paint, lift: 1 + 0.4 * m.pulse(pd + 4, 10) } : { fill: grey > 0 ? GREY : SAFF, lift: 0.4 },
  };
  const off = m.lerp([rk, rk + 12], [0, 1]);
  return (
    <Stage p={p} bg="#162c44" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(tk + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <StateTag state={GOA} text="गोवा राज्य" at={AT.goa} k={m.pop(rk + 12, 10)} size={56} dy={70} bg={GREEN} />
          <OnMap at={AT.goa}>{(x, y) => (
            <g transform={`translate(${off * 500} ${-off * 400})`} opacity={1 - off}>
              <Board x={x + 20} y={y - 10} k={m.pop(g, 11)} t={m.t} swing={m.pulse(st + 6, 14) + m.pulse(bi + 6, 12)} text="केंद्र शासित" />
            </g>
          )}</OnMap>
        </MapView>
      </View>
      <Hourglass x={250} y={1020 - 30 * m.pulse(li + 6, 8)} k={m.pop(st, 11)} run={m.lerp([st, rk], [0, 1])} t={m.t} s={0.75} />
      <Alive x={620} y={1200} hit={tk + 4}><YearTag x={620} y={1200} k={m.pop(tk, 10)} value={fg?.year ?? ""} fill="#2f6fb0" /></Alive>
    </Stage>
  );
};

export default Ruko;
