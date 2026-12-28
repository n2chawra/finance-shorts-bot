// Loop: "So flip it once more."
// Wide on the ranch house and its pole at night, the lamp on: "flip" the camera glides from the pole into the bedroom as
// the lamp clicks off; "more" the bedroom's cut-open cable fills the frame again, the ringed electron rocking, as the
// hook opens.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, INK, Stage, View, motion } from "../../flat/kit";
import { Bedroom, LAMP, LineWorld, RING, SWITCH, cabDot, cam } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fl = m.at("flip", 2), mo = m.at("more", 18);
  const c1 = cam(m, [{ f: 0, z: 0.92, cx: 520, cy: 900 }, { f: fl, z: 1.3, cx: LAMP[0] - 120, cy: LAMP[1] + 200 }], 30);
  const [rx, ry] = cabDot(RING);
  const c2 = { zoom: 1.32, cx: rx + 90, cy: ry + 10 };
  return (
    <Stage p={p} bg="#1b2340">
      {f < mo ? (
        <View zoom={c1.zoom} cx={c1.cx} cy={c1.cy}>
          <LineWorld t={f} live={1} hum={1} drop={0.5} panel={1} fan={1} circuit={1 - m.lerp([fl + 4, mo], [0, 1])} lamp={1 - m.lerp([fl + 2, fl + 6], [0, 1])} sw={1 - m.lerp([fl, fl + 3], [0, 1])} />
          <Alive x={SWITCH[0]} y={SWITCH[1]} hit={fl} ring="#ffffff" ringR={60}><circle cx={SWITCH[0]} cy={SWITCH[1]} r={48} fill="none" stroke={INK} strokeWidth={0} /></Alive>
        </View>
      ) : (
        <View zoom={c2.zoom} cx={c2.cx} cy={c2.cy}>
          <Bedroom t={f} amp={7}><circle cx={rx} cy={ry} r={44} fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.85} /></Bedroom>
        </View>
      )}
      <Flash k={m.pulse(mo, 4) * 0.5} />
    </Stage>
  );
};
export default Loop;
