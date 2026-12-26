// Founding day: back on the seven emirates. On "founding" a treaty scroll unrolls over the Gulf with a pen ready; on
// "only" the count sign drops and punches to the number who signed (params.fig); on "signed" six emirates paint in the
// new UAE flag one after another, Abu Dhabi first, while Ras al-Khaimah in the north stays grey and its chair by the
// scroll stays empty.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, motion } from "../../flat/kit";
import { CountPop } from "../../flat/countpop";
import { Chair, NameTag, Scroll, TONE, TOWN, type Emirate } from "./props";
import { Emirates, GulfScene, On, ease, figOf, geoOf, type EmSpec } from "./Gulf";

const SIGNERS: Emirate[] = ["abudhabi", "dubai", "sharjah", "ajman", "uaq", "fujairah"];

const Six: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const geo = geoOf(p);
  const fig = figOf(p);
  const fo = m.at("founding", 4), on = m.at("only", 18), sg = m.at("signed", 34);
  const spec: Partial<Record<Emirate, EmSpec>> = {};
  SIGNERS.forEach((e, i) => {
    const f = sg + i * 3;
    spec[e] = { fill: TONE[e], k: 1, flag: m.lerp([f, f + 9], [0, 1]), hit: f + 8 };
  });
  spec.rak = { fill: TONE.rak, k: 1, dark: m.t >= on + 4 ? 1 : 0, hit: on + 4 };
  const W = p.tl.width;
  const pen = m.lerp([sg, sg + 22], [0, 1]);
  return (
    <GulfScene p={p} colors={{ "United Arab Emirates": { fill: "#e8d4a2", k: 1 } }}
      screen={
        <g>
          <Scroll x={W / 2} y={330} s={1.25} k={ease(m.lerp([fo, fo + 14], [0, 1]))} w={640} />
          {/* one signature on the scroll for each emirate as it paints into the flag; Ras al-Khaimah's line stays empty */}
          {SIGNERS.map((e, i) => {
            const u = m.lerp([sg + i * 3, sg + i * 3 + 8], [0, 1]);
            const sx = W / 2 - 330 + i * 110, sy = 360;
            return u > 0 ? <path key={e} d={`M${sx},${sy} q14,-34 28,0 t28,0 t28,0`} fill="none" stroke="#1d2a6b" strokeWidth={6} strokeLinecap="round"
              strokeDasharray="200" strokeDashoffset={200 * (1 - u)} /> : null;
          })}
          {m.t >= fo + 10 ? <path d={`M${W / 2 - 300 + 620 * pen},${350 + Math.sin(m.t / 2) * 6} l40,-70 l14,8 l-40,70 Z`} fill="#1d2a6b" stroke={INK} strokeWidth={4} /> : null}
          <CountPop x={W / 2} y={620} size={150} values={[fig.count ?? ""]} hits={[on]} label="EMIRATES SIGNED" color="#ffd84a" />
        </g>
      }>
      <Emirates geo={geo} spec={spec} />
      <On ll={TOWN.rak} draw={(x, y) => (
        <g>
          <Chair x={x + 70} y={y + 20} color="#77736c" k={m.pop(on + 4)} card="" flip={1} t={m.t} />
          <NameTag x={x - 200} y={y + 130} text="RAS AL-KHAIMAH" size={48} bg="#d8d2c4" k={m.pop(on + 8)} hit={sg + 10} />
        </g>
      )} />
    </GulfScene>
  );
};
export default Six;
