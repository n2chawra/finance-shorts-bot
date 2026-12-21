// Hook: "टाटा स्टील से भी पुराना, एक ब्रांड आपके घर में है।" Frame 0: Jharkhand lit on India's official map, Tata's steel works
// smoking over Jamshedpur and, beside it, a big cloth-covered crate with a '?'. Jharkhand traces and the chimney puffs on
// "टाटा", an arrow shoots back from the chimney to the crate on "पुराना", the crate hops on "ब्रांड" as the camera pushes
// in, and a house outline draws round it on "घर".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign } from "../../flat/life";
import { motion } from "../../flat/kit";
import { Arc, At, C, CITY, Crate, Dust, HouseLine, MapBeat, Sparks, SteelWorks, paramsOf } from "./props";
import { Glow } from "../../flat/kit";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const ta = m.at("tata", 2), pu = m.at("purana", 16), br = m.at("brand", 30), gh = m.at("ghar", 44);
  return (
    <MapBeat p={p} keys={[[0, C.jhClose], ["brand", { c: [87.2, 22.9], ppd: 128 }], ["ghar", C.jhMed]]}
      states={() => ({ Jharkhand: { fill: "#3d8bd9", lift: 0.25 + 0.35 * m.pulse(ta + 8, 14), trace: m.lerp([ta, ta + 22], [0, 1]) } })}>
      {() => (
        <At at={CITY.Jamshedpur!}>{(x, y) => (
          <g>
            <Glow x={x - 230} y={y - 40} r={170 + 60 * m.pulse(ta + 6, 20)} color="#ff9a3c" o={0.35 + 0.35 * m.pulse(ta + 6, 20)} />
            <SteelWorks x={x - 230} y={y + 40} s={1.0} k={1} hit={ta + 2} t={m.t} puff={ta} />
            <Sparks x={x - 240} y={y - 60} at={ta + 2} t={m.t} n={28} spread={260} />
            <Sparks x={x - 110} y={y - 300} at={ta + 8} t={m.t} n={14} spread={160} seed={5} />
            <Sign x={x - 230} y={y + 140} text={labels.tata ?? ""} h={112} pole={60} k={1} hit={ta + 4} out={m.end - 10} />
            <Arc x1={x - 140} y1={y - 320} x2={x + 60} y2={y - 360} k={m.lerp([pu, pu + 14], [0, 1])} bend={-200} color="#ffcd3a" />
            <HouseLine x={x + 200} y={y + 80} w={620} h={560} k={m.lerp([gh, gh + 18], [0, 1])} />
            <Glow x={x + 200} y={y - 160} r={260} color="#ffe27a" o={0.7 * (1 - m.lerp([0, 16], [0, 1]))} />
            <Crate x={x + 200 + Math.sin(m.t * 1.3) * 5 + 8 * Math.sin(m.t * 2.1) * m.pulse(pu + 14, 10) + 10 * Math.sin(m.t * 2.6) * (1 - m.lerp([0, 16], [0, 1]))} y={y + 40 - 80 * m.pulse(br + 7, 8)} s={2.7} k={1} hit={br + 2} punch={0.3} t={m.t} label={labels.q ?? "?"} web={m.lerp([pu + 4, pu + 20], [0, 1])} />
            <Dust x={x + 200} y={y + 40} at={pu + 12} t={m.t} w={560} n={11} />
          </g>
        )}</At>
      )}
    </MapBeat>
  );
};
export default Hook;
