// Under: "Under the snow, the cold sinks in night after night, and the step keeps climbing,"
// The same porch. "under" the snowy lawn in front lifts away like a lid on the ground under the porch (the reveal);
// "sinks" the pale frozen layer creeps down through the dirt; "night" the porch light flicks on and off as nights pass
// while the steps above keep climbing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, motion } from "../../flat/kit";
import { WinterPorch } from "../../flat/home/frost";
import { Wash } from "../../flat/home/light";
import { HOOK_LIFT, UNDER_LIFT, cam, Shot } from "./props";

const Under: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const un = m.at("under", 2), si = m.at("sinks", 40), ni = m.at("night", 80), st = m.at("step", 110), cl = m.at("climbing", 120);
  const peel = m.lerp([un, un + 24], [0.17, 1]);
  const freeze = m.lerp([si - 6, st], [120, 220]) + m.lerp([st, st + 12], [0, 50]);
  const lift = m.lerp([0, cl], [HOOK_LIFT, UNDER_LIFT - 8]) + m.lerp([cl, cl + 8], [0, 8]);
  // night after night: the sky darkens and lightens on a slow cycle, the porch light on each night, the frost line a
  // step further down after each one
  const nk = f > ni ? 0.5 - 0.5 * Math.cos(((f - ni) / 22) * Math.PI * 2) : 0;
  const lamp = f > ni ? 0.2 + 0.8 * nk : 0.4;
  const c = cam(m, [{ f: 0, z: 2.2, cx: 860, cy: 1150 }, { f: un + 2, z: 1.4, cx: 790, cy: 1330 }, { f: ni - 4, z: 1.28, cx: 770, cy: 1360 }], 30);
  return (
    <Stage p={p} bg="#cfe0f2">
      <Shot c={{ zoom: c.zoom, cx: c.cx, cy: c.cy }}>
        <Alive x={540} y={1180} idle={0} punch={0} hit={m.at("sinks", 20)}>
        <WinterPorch mailbox={false} t={f} lift={lift} post={30 + m.lerp([0, m.end], [0, 14])} snow={0.3} lamp={lamp} therm={0.15} peel={peel}
          ground={{ t: f, freeze, lens: m.lerp([st, m.end], [0, 0.3]), lift }} />
              </Alive>
      </Shot>
      <Wash color="#ffd9b0" o={0.12 * (1 - nk)} from="top" />
      <rect x={0} y={0} width={1080} height={1920} fill="#0b1838" opacity={0.38 * nk} />
      <Wash color="#1f3366" o={0.3 * nk} from="top" />
    </Stage>
  );
};
export default Under;
