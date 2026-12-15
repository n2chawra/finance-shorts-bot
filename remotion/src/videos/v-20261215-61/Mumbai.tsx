// Mumbai: "अंबानी परिवार, {fact2}। हुरुन की नई लिस्ट में, नंबर दो पर।" Ambani's figure board drops on "अंबानी", the Hurun
// list unrolls on "हुरुन", the camera eases out on "लिस्ट", on "दो" his head flies onto the list's second row and "नंबर दो" stamps there.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { PhotoHead } from "../../studio/photo";
import { At, Board, C, CITY, MapBeat, Person, Scroll, lit, paramsOf } from "./props";

const Mumbai: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const a = m.at("ambani2", 2), h = m.at("hurun", 40), l = m.at("list", 60), two = m.at("two", 80);
  return (
    <MapBeat p={p} source keys={[[0, C.maha], ["ambani2", C.mumbaiClose], ["list", C.mahaWide]]}
      states={() => ({ Maharashtra: { ...lit("Maharashtra"), lift: 0.15 + 0.3 * m.pulse(two + 6, 12) } })}
>
      {() => (
        <At at={CITY.Mumbai!}>{(x, y) => (
          <g>
            <Person photo="ambani" x={x} y={y} s={400} k={1} hit={two + 4} t={m.t} dx={40} />
            <Board x={x} y={y} name={labels.ambani ?? ""} fig={fig.ambani} k={m.pop(a - 2, 9)} figK={m.lerp([a + 42, a + 48], [0, 1])} hit={a + 10} dx={60} dy={60}
              rollAt={a + 42} rollDur={66} coins swingAt={a + 4} t={m.t} />
            <Scroll x={760} y={330} title={labels.list ?? ""} k={m.lerp([h, h + 18], [0, 1])} hit={l + 4} mark={two >= m.t ? -1 : 1} />
            <Stamp x={820} y={505} text={labels.two ?? ""} size={54} rot={-8} k={m.pop(two + 8, 9)} hit={two + 16} />
            {m.t >= two - 2 ? (() => {
              const u = m.lerp([two - 2, two + 10], [0, 1]);
              const hx = x + 40 + (614 - x - 40) * u, hy = y - 260 + (500 - (y - 260)) * u - Math.sin(Math.PI * u) * 160;
              return <g transform={`translate(${hx} ${hy}) scale(${0.9 - 0.25 * u})`}><PhotoHead name="ambani" r={44} /></g>;
            })() : null}
          </g>
        )}</At>
      )}
    </MapBeat>
  );
};
export default Mumbai;
