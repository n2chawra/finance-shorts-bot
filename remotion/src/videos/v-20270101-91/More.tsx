// More: "So what's pushing it this much?"
// The front walk at grey dawn, walls closed again. "pushing" a woman in a parka sets a level on the lifted step and its
// bubble slides off to one side; "much" she lays her mitten in the gap under the step and it fits with room to spare.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, motion } from "../../flat/kit";
import { Actor } from "../../flat/home/acting";
import { F, WinterPorch } from "../../flat/home/frost";
import { Wash } from "../../flat/home/light";
import { cam, Shot } from "./props";

const LIFT = 92;
const More: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pu = m.at("pushing", 6), mu = m.at("much", 34);
  const reach = m.lerp([pu - 4, pu + 10], [0, 1]);
  const bubble = m.lerp([pu + 4, pu + 18], [0, 1]);
  const mitt = m.lerp([mu - 2, mu + 14], [0, 1]);
  const x0 = F.steps.x0 + 90, y0 = F.steps.tread2 - LIFT - 18;
  const c = cam(m, [{ f: 0, z: 1.55, cx: 930, cy: 1060 }, { f: mu - 6, z: 2.2, cx: 880, cy: 1120 }], 24);
  return (
    <Stage p={p} bg="#cfe0f2">
      <Shot c={{ zoom: c.zoom, cx: c.cx, cy: c.cy }}>
        <WinterPorch mailbox={false} t={f} lift={LIFT} tilt={-1.2} post={52} lamp={0.8} therm={0.1}
          top={<g>
            <Actor x={1060} y={F.ground + 60} s={150} pose={mitt > 0 ? "crouch" : "reach"} p={Math.max(reach, mitt)} t={f} dir={-1} face="worried" top="#2f7f6a" pants="#3a3550" hair="beanie" hairColor="#c84a3a" />
            <Alive x={x0 + 60} y={y0} hit={pu}>
              <g transform={`translate(${(1 - reach) * 60} ${-(1 - reach) * 40}) rotate(${-1.2 - 8 * (1 - reach)} ${x0} ${y0})`} opacity={Math.min(1, reach * 3)}>
                <rect x={x0} y={y0 - 26} width={160} height={26} rx={6} fill="#f2c230" stroke={INK} strokeWidth={5} />
                <rect x={x0 + 60} y={y0 - 22} width={40} height={18} rx={9} fill="#bff0a8" stroke={INK} strokeWidth={3} />
                <circle cx={x0 + 80 + 16 * bubble} cy={y0 - 13} r={6} fill="#ffffff" />
              </g>
            </Alive>
            <Alive x={F.steps.x1 - 40} y={F.ground - LIFT / 2} hit={mu}>
              <g opacity={mitt} transform={`translate(${F.steps.x1 + 40 - 120 * mitt} ${F.ground - LIFT / 2})`}>
                <path d="M-40,-18 Q-46,-30 -30,-30 L20,-30 Q40,-30 40,-10 L40,14 Q40,26 26,26 L-30,26 Q-46,26 -40,10 Z" fill="#c84a3a" stroke={INK} strokeWidth={5} />
                <path d="M-30,-30 Q-52,-50 -40,-60 Q-26,-62 -20,-30" fill="#c84a3a" stroke={INK} strokeWidth={5} />
              </g>
            </Alive>
          </g>} />
      </Shot>
      <Wash color="#9fb2d6" o={0.25} from="top" />
    </Stage>
  );
};
export default More;
