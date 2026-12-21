// Tata: "साकची में टाटा स्टील, {fact3}, आज का जमशेदपुर। तो टाटा सबसे पुराना?" The camera flies north-east, Jharkhand traces
// and thatched huts pop up with a 'साकची' sign on "साकची", the steel works rises with Tata's board on "स्टील,", the huts start
// to stretch up on "आज", shoot up into towers as the sign flips on "जमशेदपुर।", and a gold 'सबसे पुराना?' ribbon drifts down
// to Tata's board on "तो" and hovers there, wobbling, on "पुराना?".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign } from "../../flat/life";
import { Tag } from "../../flat/kit";
import { motion } from "../../flat/kit";
import { At, Board, C, CITY, MapBeat, Sparks, SteelWorks, Village, lit, paramsOf } from "./props";

const Tata: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const sk = m.at("sakchi", 2), jh = sk, st = m.at("steel", 24), aj = m.at("aaj", 60), js = m.at("jamshedpur", 72), to = m.at("to", 96), sb = m.at("sabse", 110);
  const city = 0.35 * m.lerp([aj, aj + 10], [0, 1]) + 0.65 * m.lerp([js - 2, js + 18], [0, 1]);
  const rib = m.lerp([to, to + 16], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, C.east], ["sakchi", { c: [86.0, 22.9], ppd: 120 }, 26], ["steel", { c: [86.3, 23.1], ppd: 118 }], ["jamshedpur", C.jhMed], ["to", { c: [86.6, 23.4], ppd: 110 }]]}
      states={() => ({ Karnataka: lit("Karnataka"), Maharashtra: lit("Maharashtra"), Gujarat: lit("Gujarat"), Rajasthan: lit("Rajasthan"),
        Jharkhand: { fill: "#3d8bd9", lift: 0.2 + 0.4 * m.pulse(jh + 8, 14), trace: m.lerp([jh, jh + 22], [0, 1]) } })}>
      {() => (
        <At at={CITY.Jamshedpur!}>{(x, y) => (
          <g>
            <SteelWorks x={x + 160} y={y + 20} s={1.2 * m.lerp([st - 8, st + 8], [0.01, 1])} k={m.lerp([st - 8, st - 2], [0, 1])} hit={st + 6} t={m.t} puff={st + 6} />
            <Sparks x={x + 40} y={y - 40} at={st + 6} t={m.t} n={22} spread={240} seed={4} />
            <Village x={x - 120} y={y + 60} s={1.3} k={m.pop(sk - 4, 8)} hit={m.t < js ? sk + 2 : js + 2} t={m.t} city={city} />
            <Sign x={x - 140} y={y + 200} text={(m.t < js ? labels.sakchi : labels.jsr) ?? ""} h={112} pole={70} k={m.pop(sk, 8)} hit={m.t < js ? sk + 4 : js} />
            <Board x={x + 160} y={y + 20} name={labels.tata ?? ""} fig={fig.tata} k={m.pop(st + 6, 9)} hit={m.t < to ? st + 14 : sb + 2} dx={60} dy={-560} rollAt={st + 18} rollDur={36} swingAt={st + 8} t={m.t} />
            <Tag x={x + 20} y={y - 1000 + 330 * rib + Math.sin(m.t / 5) * 10 * rib} w={420} h={96} text={labels.q ?? ""} rot={-6 + 6 * Math.sin(m.t / 6)} size={50} bg="#ffcd3a" k={rib} hit={sb} />
          </g>
        )}</At>
      )}
    </MapBeat>
  );
};
export default Tata;
