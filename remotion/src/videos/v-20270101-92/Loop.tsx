// Loop: "And the next sunny day, water runs down the bedroom wall again."
// The bedroom, dry and fresh after the repair: "sunny" the sun comes up through the window and pours across the bed;
// "runs" a new dark streak starts from the ceiling corner and creeps down; "wall" the camera settles on the wall as the
// woman walks back in, exactly the first frame of the video.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, motion } from "../../flat/kit";
import { Actor } from "../../flat/home/acting";
import { I, IceRoom } from "../../flat/home/icedam";
import { Wash } from "../../flat/home/light";
import { Shot, WOMAN, cam, womanLook } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const su = m.at("sunny", 18), ru = m.at("runs", 51), wa = m.at("wall", 84);
  // ends on Hook's first frame: streak 0.72, the camera at its start, the woman 150 px short of the wall, walking
  const streak = m.lerp([ru - 4, m.end], [0, 0.72]);
  const walkX = m.lerp([wa - 30, m.end], [-520, -150], (x) => x);
  const c = cam(m, [{ f: 0, z: 1.05, cx: 560, cy: 1000 }, { f: wa - 26, z: 1.3, cx: 700, cy: 1130 }], 30);
  return (
    <Stage p={p} bg="#efe3cf">
      <Shot c={c}>
        <IceRoom t={f} sun={m.lerp([su - 6, su + 14], [0.15, 1])} streak={streak} puddle={m.lerp([ru, m.end], [0, 0.3])} icicles={1} dam={0.6}
          over={f >= wa - 30 ? <Actor x={WOMAN.x + walkX} y={WOMAN.y} s={WOMAN.s} pose="walk" p={(f / 22) % 1} t={f} face="worried" look={[1, -0.3]} {...womanLook} /> : null} />
        <Alive x={I.win.x + I.win.w * 0.7} y={I.win.y + 80} hit={su} idle={0} punch={0.3}>
          <Glow x={I.win.x + I.win.w * 0.7} y={I.win.y + 80} r={110} color="#fffbe0" o={m.lerp([su - 6, su + 10], [0.1, 0.9])} />
        </Alive>
      </Shot>
      <Wash color="#fff4c8" o={0.12} from="top" />
    </Stage>
  );
};
export default Loop;
