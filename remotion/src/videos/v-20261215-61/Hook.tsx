// Hook: "महाराष्ट्र के मुकेश अंबानी, अब भारत में नंबर वन नहीं रहे।" Frame 0: Maharashtra painted on India's official map,
// Ambani's photo on Mumbai wearing a gold crown. Maharashtra traces on "महाराष्ट्र", Ambani punches on "अंबानी", the
// crown wobbles on "नंबर" and is knocked off on "नहीं": it hops, spins up on an arc and hangs over Gujarat (where it lands later).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, Board, C, CITY, Crown, MapBeat, Person, paramsOf } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const mh = m.at("maharashtra", 2), am = m.at("ambani", 14), nb = m.at("number", 34), nh = m.at("nahin", 48);
  const fly = m.lerp([nh + 2, nh + 26], [0, 1]);
  const lift = m.pulse(nh, 5) * 26;   // anticipation: the crown hops up before it is thrown
  return (
    <MapBeat p={p} keys={[[0, C.hook0], ["ambani", C.hookClose], [nb - 12, { c: [74.0, 20.6], ppd: 84 }, 36]]}
      states={() => ({ Maharashtra: { fill: "#f07b3f", lift: 0.25 + 0.35 * m.pulse(mh + 8, 14), trace: m.lerp([mh, mh + 22], [0, 1]) } })}>
      {() => (
        <At at={CITY.Mumbai!}>{(x, y) => (
          <g>
            <Person photo="ambani" x={x} y={y} s={400 - 40 * m.lerp([nh + 4, nh + 16], [0, 1])} k={1} hit={m.t < nh ? am + 4 : nh + 3} t={m.t} dx={40} />
            <Board x={x} y={y} name={labels.ambani ?? ""} k={1} hit={am + 6} dx={60} dy={60} />
            <Crown x={x + 40 - fly * 250} y={y - 400 - lift - fly * 170 - Math.sin(Math.PI * fly) * 300 + m.wave(20, 4) + (fly >= 1 ? m.wave(26, 8) : 0)} s={170 * (1 - 0.3 * fly)}
              rot={-12 * m.pulse(nb + 4, 8) + 12 * m.pulse(nb + 12, 8) + 8 * m.pulse(nh, 5) - fly * 360} k={1} hit={m.t < nh ? nb + 2 : nh + 28} t={m.t} />
          </g>
        )}</At>
      )}
    </MapBeat>
  );
};
export default Hook;
