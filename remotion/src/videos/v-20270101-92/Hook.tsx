// Hook: "Water is running down this bedroom wall,"
// Frame 0 is already happening: the sunny upstairs bedroom, sun pouring through the window onto the bed, a dark wet
// streak running down the wall from the ceiling corner with beads of water sliding in it and drips off the sill onto
// the floorboards, while a woman walks toward it. "running" the streak spreads wider and lower; "wall" she presses her
// hand to the wet paint and water runs over her fingers. The camera pushes in to her hand (Dry carries on from there).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, motion } from "../../flat/kit";
import { Actor, actorHand } from "../../flat/home/acting";
import { Drops } from "../../flat/home/effects";
import { I, IceRoom } from "../../flat/home/icedam";
import { Wash } from "../../flat/home/light";
import { HOOK_END, WOMAN, cam, womanLook, Shot } from "./props";


const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ru = m.at("running", 33), wa = m.at("wall", 73);
  const streak = m.lerp([0, ru + 20], [0.72, 1]);
  const walkX = m.lerp([0, wa - 10], [-150, 0]);
  const reaching = f >= wa - 12;
  const touch = m.lerp([wa - 12, wa + 2], [0, 1]);
  const actor = { x: WOMAN.x + walkX, y: WOMAN.y, s: WOMAN.s, t: f };
  const [hx, hy] = actorHand({ ...actor, pose: "reach", p: 1 });
  const c = cam(m, [{ f: 0, z: 1.3, cx: 700, cy: 1130 }, { f: ru, z: 1.42, cx: 720, cy: 1120 }, { f: wa - 24, z: HOOK_END.z, cx: HOOK_END.cx, cy: HOOK_END.cy }], 30);
  return (
    <Stage p={p} bg="#efe3cf">
      <Shot c={c}>
        <IceRoom t={f} streak={streak} puddle={m.lerp([0, m.end], [0.3, 0.5])} icicles={1} dam={0.6}
          over={<g>
            <Actor {...actor} pose={reaching ? "reach" : "walk"} p={reaching ? touch : (f / 22) % 1} face="worried" look={[1, -0.3]} {...womanLook} />
            {touch > 0.85 ? <Alive x={hx} y={hy} hit={wa} idle={0} punch={0.1}><g data-probe="skip">
              <path d={`M${hx + 6},${hy - 30} Q${hx + 14},${hy} ${hx + 4},${hy + 26}`} stroke="#3fa9f5" strokeWidth={9} fill="none" strokeLinecap="round" />
              <Drops x={hx + 4} y0={hy + 26} y1={I.floor + 70} t={f - wa} period={14} r={9} ring={40} />
              <Drops x={hx - 14} y0={hy + 30} y1={I.floor + 70} t={f - wa + 7} period={17} r={7} ring={30} />
            </g></Alive> : null}
          </g>} />
      </Shot>
      <Wash color="#fff4c8" o={0.12} from="top" />
    </Stage>
  );
};
export default Hook;
