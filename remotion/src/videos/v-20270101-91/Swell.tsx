// Swell: "yet frozen water barely swells."
// Still the porch, close on the lifted steps and the walk in front of them. "frozen" the snowy lawn to the right cracks
// along a line and starts to lift like a lid (the reveal, finished in Under) while the steps keep creeping up;
// "swells" the frozen puddle on the walk right under the steps domes up only a hair, its ice creaking, while the step
// above it stands a hand off the walk: the camera settles onto the two together.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, motion } from "../../flat/kit";
import { F, Sled, WinterPorch } from "../../flat/home/frost";
import { Wash } from "../../flat/home/light";
import { HOOK_LIFT, cam, Shot } from "./props";

const Swell: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fr = m.at("frozen", 11), sw = m.at("swells", 51);
  const peel = m.lerp([fr, fr + 30], [0, 0.17]) + 0.01 * Math.sin(f / 6) * (f > fr + 30 ? 1 : 0);
  const bulge = m.pop(sw, 12, 140);
  const lift = HOOK_LIFT + m.lerp([0, m.end], [0, 6]) + 1.2 * Math.sin(f / 5);
  const px = (F.steps.x0 + F.steps.x1) / 2 + 10, py = F.ground + 56;
  const c = cam(m, [{ f: 0, z: 1.7, cx: 900, cy: 1080 }, { f: sw - 22, z: 2.3, cx: 860, cy: 1150 }], 40);
  return (
    <Stage p={p} bg="#cfe0f2">
      <Shot c={{ zoom: c.zoom, cx: c.cx, cy: c.cy }}>
        <WinterPorch t={f} lift={lift} post={30} snow={0.4} lamp={0.4} therm={0.16} peel={peel} mailbox={false}
          ground={{ t: f, freeze: 120, lift }}
          top={<g>
            <Sled x={F.steps.x1 + 128} y={F.ground + 52} s={0.9} />
            {/* the frozen puddle on the walk: a thin sheet of ice that domes up a hair */}
            <Alive x={px} y={py} hit={sw}>
              <ellipse cx={px} cy={py + 4} rx={124} ry={22} fill="#9fb4c8" opacity={0.6} />
              <path d={`M${px - 118},${py} Q${px},${py - 22 - 7 * bulge} ${px + 118},${py} Q${px},${py + 22} ${px - 118},${py} Z`} fill="#dcefff" stroke={INK} strokeWidth={4} />
              <path d={`M${px - 50},${py - 4 - 3 * bulge} Q${px - 10},${py - 12 - 5 * bulge} ${px + 30},${py - 6 - 3 * bulge}`} stroke="#ffffff" strokeWidth={5} fill="none" strokeLinecap="round" />
              {bulge > 0.05 ? <path d={`M${px - 30},${py - 2} L${px - 8},${py - 8 - 4 * bulge} L${px + 14},${py - 3} L${px + 36},${py - 9}`} stroke="#7fb6e0" strokeWidth={3} fill="none" opacity={bulge} /> : null}
            </Alive>
          </g>} />
      </Shot>
      <Wash color="#ffd9b0" o={0.15} from="top" />
    </Stage>
  );
};
export default Swell;
