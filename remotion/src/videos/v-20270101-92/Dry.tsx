// Dry: "and it hasn't rained all week."
// Close on her wet hand, she turns ("it") and the camera goes with her look to the window: "rained" a dry blue sky over
// the snowy yard, the sun glinting, the icicles on the window dripping in the sun; "week" the camera pulls back to the
// whole room as the ceiling over the wet corner starts to turn clear like glass (the reveal, finished in Attic).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, motion } from "../../flat/kit";
import { Actor } from "../../flat/home/acting";
import { I, IceRoom } from "../../flat/home/icedam";
import { Wash } from "../../flat/home/light";
import { HOOK_END, WOMAN, cam, womanLook, Shot } from "./props";

const Dry: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const it = m.at("it", 4), ra = m.at("rained", 18), we = m.at("week", 40);
  const clear = m.lerp([we - 2, m.end], [0, 0.4]);
  const turn = m.lerp([it, it + 10], [0, 1]);
  const c = cam(m, [{ f: 0, z: HOOK_END.z, cx: HOOK_END.cx, cy: HOOK_END.cy }, { f: it, z: 2.3, cx: I.win.x + I.win.w / 2 + 60, cy: I.win.y + I.win.h / 2 + 70 }, { f: we - 4, z: 1.08, cx: 600, cy: 960 }], 16);
  const glint = 0.5 + 0.5 * Math.sin(f / 5);
  return (
    <Stage p={p} bg="#efe3cf">
      <Shot c={c}>
        <IceRoom t={f} clear={clear} streak={1} puddle={0.5} icicles={1} dam={0.6} sun={m.lerp([ra - 4, ra + 8], [0.8, 1])}
          over={<g>
            <Alive x={I.win.x + I.win.w * 0.78} y={I.win.y + 70} hit={ra} idle={0} punch={0.3}><Glow x={I.win.x + I.win.w * 0.78} y={I.win.y + 70} r={90 + 20 * glint} color="#fffbe0" o={m.lerp([ra - 4, ra + 6], [0.3, 0.95])} /></Alive>
            <Actor x={WOMAN.x} y={WOMAN.y} s={WOMAN.s} pose="reach" p={1 - turn * 0.75} t={f} face="worried" look={[1 - 2 * turn, -0.6 * turn - 0.2]} {...womanLook} />
          </g>} />
      </Shot>
      <Wash color="#fff4c8" o={0.14} from="top" />
    </Stage>
  );
};
export default Dry;
