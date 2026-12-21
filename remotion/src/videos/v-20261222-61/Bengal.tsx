// Bengal (the turn): "बचा बंगाल। कोलकाता का ब्रिटानिया, {fact2}। पर ये भी नहीं।" The camera pans east and
// West Bengal paints on "बंगाल।", Kolkata's pin drops and the '?' crate slides in beside it on "कोलकाता", a biscuit tin lands
// with its lid popping and Britannia's board on "ब्रिटानिया,", the crate rattles and light leaks from under its cloth on "पर",
// and a 'नहीं' stamp slams on the board on "नहीं।".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stamp } from "../../flat/life";
import { Glow, INK, motion } from "../../flat/kit";
import { At, BiscuitTin, Board, C, CITY, Crate, Dust, MapBeat, SteelWorks, lit, paintOn, paramsOf } from "./props";

const Bengal: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const bg = m.at("bengal", 2), kl = m.at("kolkata", 18), bt = m.at("britannia", 30), pr = m.at("par", 66), nh = m.at("nahin2", 80);
  const shake = m.t > pr ? Math.sin(m.t * 1.7) * 9 * Math.min(1, (m.t - pr) / 6) : 0;
  const leak = m.lerp([pr, pr + 10], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, { c: [86.6, 23.0], ppd: 95 }], ["bengal", C.bengal, 26], ["kolkata", C.kolkata], ["nahin2", { c: [88.4, 22.9], ppd: 128 }]]}
      states={() => ({ Jharkhand: lit("Jharkhand"), Karnataka: lit("Karnataka"), Maharashtra: lit("Maharashtra"),
        "West Bengal": paintOn(m, "West Bengal", bg, CITY.Kolkata) })}>
      {() => (
        <g>
        <At at={CITY.Jamshedpur!}>{(x, y) => <SteelWorks x={x} y={y + 40} s={0.75} k={1} t={m.t} />}</At>
        <At at={CITY.Kolkata!}>{(x, y) => (
          <g>
            <Alive x={x} y={y} k={m.pop(kl - 4, 8)} hit={kl + 4} ring="#ffffff" ringR={60}>
              <circle cx={x} cy={y} r={20} fill="#ffcd3a" stroke={INK} strokeWidth={5} />
            </Alive>
            <Glow x={x + 40} y={y - 10} r={60 + 200 * leak} color="#ffe27a" o={0.75 * leak} />
            <g transform={`translate(${shake} ${-26 * m.pulse(pr + 4, 6)})`}>
              <Crate web={1} x={x + 40} y={y + 40 - 700 * Math.pow(1 - m.lerp([kl + 2, kl + 14], [0, 1], (u) => u * u), 1)} s={1.3} k={m.lerp([kl, kl + 4], [0, 1])} hit={pr + 2} punch={0.25} t={m.t} lift={0.06 * leak} />
            </g>
            <Dust x={x + 40} y={y + 40} at={pr + 2} t={m.t} w={300} n={10} />
            <BiscuitTin x={x - 130} y={y - 200} s={1.0} k={m.pop(bt - 6, 8)} hit={bt + 2} out={Math.min(m.end - 12, nh + 14)} t={m.t} pop={bt + 4} />
            <Board x={x - 130} y={y - 200} name={labels.britannia ?? ""} fig={fig.britannia} k={m.pop(bt, 9)} hit={nh + 2} out={Math.min(m.end - 12, nh + 14)} dx={0} dy={-470} rollAt={bt + 12} rollDur={36} swingAt={bt + 2} t={m.t} />
            <Stamp x={x - 130} y={y - 300} text={labels.nahin ?? ""} size={60} k={m.pop(nh - 2, 6)} out={Math.min(m.end - 12, nh + 14)} />
          </g>
        )}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Bengal;
