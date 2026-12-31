// Loop: "And tonight, the ice starts lifting this porch again."
// The porch at dusk, snow falling. "tonight" the porch light comes on; "lifting" the bottom step creaks up off the walk
// again; "porch" the camera settles on the porch and its step as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, motion } from "../../flat/kit";
import { WinterPorch } from "../../flat/home/frost";
import { Wash } from "../../flat/home/light";
import { cam, Shot } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const to = m.at("tonight", 6), li = m.at("lifting", 30), po = m.at("porch", 50);
  const dusk = m.lerp([0, to + 20], [0.15, 1]);
  const c = cam(m, [{ f: 0, z: 1.3, cx: 760, cy: 1060 }, { f: li - 6, z: 1.8, cx: 840, cy: 1100 }, { f: po - 2, z: 2.4, cx: 870, cy: 1130 }], 30);
  return (
    <Stage p={p} bg="#cfe0f2">
      <Shot c={{ zoom: c.zoom, cx: c.cx, cy: c.cy }}>
        <Alive x={845} y={1180} idle={0} punch={0} hit={li}>
        <WinterPorch mailbox={false} t={f} lift={m.pop(li, 9, 160) * 10 + 1.5 * m.pulse(li - 2, 3) * Math.sin(f * 2.4)} post={10} snow={0.9} lamp={m.pop(to, 10, 200)} therm={0.2} />
              </Alive>
      </Shot>
      <rect x={0} y={0} width={1080} height={1920} fill="#1a2550" opacity={0.3 * dusk} />
      <Wash color="#ff9e6e" o={0.18 * dusk} from="top" />
    </Stage>
  );
};
export default Loop;
