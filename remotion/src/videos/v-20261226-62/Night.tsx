// Night: "गेट खुला {fact5} में, बस दिन में। {fact6} से, चौबीसों घंटे।" At street height on the strip's road. The gate
// swings open on "गेट" with the first year on a board; on "दिन" the sun arcs over and the gate drops shut at dusk; on
// "चौबीसों" the sky turns to night, the lamps come on, the gate lifts and stays open under the second year while a cart
// rolls through.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Board, Street, Walker } from "./props";

type Params = { fig?: { y1?: string; y2?: string } };

const Night: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const ga = m.at("n0", 2), me = m.at("n0b", 20), di = m.at("n1", 30), se = m.at("n1b", 52), ch = m.at("n2", 60), gh = m.at("n3", 76);
  // "दिन में": the sun crosses, and at dusk the gate drops shut; "से": night; "चौबीसों": the gate lifts and stays up
  const sun = m.lerp([0, di + 26], [0.05, 1], (x) => x);
  const dusk = m.lerp([di + 8, di + 24], [0, 0.4]);
  const night = Math.max(dusk, m.lerp([se - 4, se + 14], [0.4, 1]) * (m.t >= se - 4 ? 1 : 0));
  const open = m.lerp([ga, ga + 14], [0, 1]) * (1 - m.lerp([di + 16, di + 28], [0, 1])) + m.lerp([ch, ch + 14], [0, 1]);
  const cart = m.lerp([gh - 4, m.end], [0, 1], (x) => x);
  return (
    <Stage p={p} bg="#9fd2f0" vignette={0.25}>
      <View zoom={1.16 - 0.08 * m.lerp([0, ga + 16], [0, 1]) + 0.06 * m.lerp([ch - 6, gh + 10], [0, 1])} cy={1020}>
        <Street t={m.t} open={Math.min(1, open)} night={night}>
          {night < 1 ? <circle cx={200 + 680 * sun} cy={740 - 230 * Math.sin(sun * Math.PI)} r={66} fill="#ffd84a" stroke="#1c1a17" strokeWidth={5} opacity={1 - m.lerp([se - 4, se + 8], [0, 1])} /> : null}
          {night > 0.4 ? <circle cx={300} cy={600 - 40 * m.lerp([se, m.end], [0, 1])} r={52} fill="#f4efe0" opacity={m.lerp([se, se + 12], [0, 1])} /> : null}
          {cart > 0 ? (
            <g transform={`translate(${540} ${1560 - cart * 640}) scale(${1.7 - 1.1 * cart})`}>
              <ellipse cx={0} cy={18} rx={90} ry={14} fill="#1c1a17" opacity={0.3} />
              <rect x={-80} y={-90} width={160} height={70} rx={8} fill="#b3743a" stroke="#1c1a17" strokeWidth={5} />
              <rect x={-60} y={-130} width={120} height={44} fill="#e0c080" stroke="#1c1a17" strokeWidth={4} />
              <circle cx={78} cy={-60} r={10} fill="#ffe9a0" />
              <circle cx={78} cy={-60} r={34} fill="#ffe9a0" opacity={0.35} />
              {[-46, 46].map((wx) => (
                <g key={wx} transform={`translate(${wx} -6) rotate(${m.t * 14})`}>
                  <circle r={24} fill="#1c1a17" /><line x1={-18} y1={0} x2={18} y2={0} stroke="#8a8f98" strokeWidth={4} /><line x1={0} y1={-18} x2={0} y2={18} stroke="#8a8f98" strokeWidth={4} />
                </g>
              ))}
            </g>
          ) : null}
          <Walker x={m.lerp([0, m.end], [360, 420], (x) => x)} y={1720 - m.lerp([0, m.end], [0, 120], (x) => x)} t={m.t} s={1.9} c="#2f5fb3" />
        </Street>
        <Board x={540} y={330} k={m.pop(me, 11) * (1 - m.lerp([ch - 4, ch + 4], [0, 1]))} label="बस दिन में" value={fig.y1 ?? ""} hit={di} w={520} />
        <Board x={540} y={330} k={m.pop(ch + 2, 11)} label="चौबीसों घंटे" value={fig.y2 ?? ""} bg="#2f8f5f" hit={ch + 10} w={520} />
      </View>
    </Stage>
  );
};
export default Night;
