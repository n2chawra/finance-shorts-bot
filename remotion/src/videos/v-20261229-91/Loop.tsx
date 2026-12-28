// Loop: "Knock once, and listen."
// From the whole cut-open house the camera glides into the living-room wall as a fist rises; "listen" it raps once, the
// ring spreads and the drywall's top begins to lift, exactly where the opening frame starts.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { Gauge, Knock, KnockRings, Room, Wall, cam, rapK } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const kn = m.at("knock", 2), li = m.at("listen", 18);
  const c = cam(m, [{ f: 0, z: 0.88, cx: 560, cy: 760 }, { f: kn, z: 1.06, cx: 580, cy: 820 }], 40);
  const enter = m.lerp([0, kn + 10], [0, 1]);
  const k = enter * rapK(f, [li]);
  return (
    <Stage p={p} bg="#e8eef2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Room t={f} />
        <Wall t={f} drywall={1 - 0.1 * m.lerp([li, m.end], [0, 1])} rack={2 * Math.sin(f / 9)} />
        <Alive x={720} y={860} hit={li}><KnockRings x={720} y={860} t={f} f0={li} /></Alive>
        <g transform={`translate(${400 * (1 - enter)} ${120 * (1 - enter)})`}><Knock x={720} y={860} k={k} /></g>
        <Gauge k={0.04 * Math.sin(f / 11)} />
      </View>
    </Stage>
  );
};
export default Loop;
