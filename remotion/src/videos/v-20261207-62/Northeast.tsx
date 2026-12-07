// "और पूरब में? मणिपुर, रत्नों की धरती। अरुणाचल, सुबह की रोशनी के पहाड़।" The camera whips east on "पूरब",
// Manipur paints in and jewels sparkle on "रत्नों", Arunachal paints in and
// the dawn sun rises behind it on "सुबह".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FillBeat } from "./Fill";
import { Alive } from "../../flat/kit";
import { At, EAST, F, HOOK, MIDDLE, NE, NORTH, PROMISE } from "./props";


const Northeast: React.FC<SceneProps> = (p) => (
  <FillBeat p={p} before={[...HOOK, ...PROMISE, ...NORTH, ...MIDDLE, ...EAST]} names={NE} events={["manipur", "arunachal"]} writes={["ratnon", "subah"]}
    keys={[["start", F.east], ["purab", F.ne]]} tagAt={{ "Arunachal Pradesh": [94.0, 27.9] }} tagDy={{ Manipur: 90, "Arunachal Pradesh": 110 }}>
    {(m) => {
      const rt = m.at("ratnon", 30), sb = m.at("subah", 70);
      const sun = m.lerp([sb - 4, sb + 20], [0, 1]);
      return (
        <g>
          <At at={[95.2, 29.4]}>{(x, y) => (sun > 0 ? (
            <g data-probe="skip" opacity={sun}>
              <circle cx={x} cy={y - 60 * sun} r={120} fill="#ffd84a" opacity={0.3} />
              <circle cx={x} cy={y - 60 * sun} r={70} fill="#ffc43d" stroke="#1d1a2b" strokeWidth={6} />
            </g>
          ) : null)}</At>
          {[[93.3, 25.3], [93.4, 24.2], [94.4, 24.9]].map((c, i) => (
            <At key={i} at={c as [number, number]}>{(x, y) => {
              const k = m.pop(rt + i * 3, 10);
              return k > 0 ? (
                <Alive x={x} y={y} hit={rt + 14}><g transform={`translate(${x} ${y}) rotate(45) scale(${k})`} data-probe="skip">
                  <rect x={-18} y={-18} width={36} height={36} fill={["#e8453c", "#3d8bd9", "#2fb5a5"][i]} stroke="#1d1a2b" strokeWidth={5} />
                  <rect x={-6} y={-12} width={10} height={10} fill="#ffffff" opacity={0.4 + 0.6 * m.pulse(rt + 10 + i * 5, 8)} />
                </g></Alive>
              ) : null;
            }}</At>
          ))}
        </g>
      );
    }}
  </FillBeat>
);
export default Northeast;
