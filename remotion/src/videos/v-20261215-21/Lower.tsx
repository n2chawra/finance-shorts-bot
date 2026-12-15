// Lower: "Its winch pays out the line, and the droid falls toward your front step."
// Along the line under the drone (medium on "winch"). "winch": the spool under the belly lights; "pays": it spins and
// line runs out; "line": the line glows down its length; "droid" (medium on "mid"): the droid drops past, swinging;
// "falls": it falls fast, the roof rushing up below; "step" (wide on "down"): the doormat lights far below.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { camKeys, clipAt, DRONE, IllTag, k01, pulse, Rig, Street } from "./props";

const Lower: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const winch = m.at("winch", 2);
  const pays = m.at("pays", 10);
  const line = m.at("line", 18);
  const droid = m.at("droid", 30);
  const falls = m.at("falls", 38);
  const step = m.at("step", 56);
  const len = 3.5 + 2 * k01(f, pays, 18) + 3 * k01(f, falls - 4, Math.max(16, step - falls + 12));
  const c = clipAt(len);
  const lenAt = (g: number) => 3.5 + 2 * k01(g, pays, 18) + 3 * k01(g, falls - 4, Math.max(16, step - falls + 12));
  const cMid = clipAt(lenAt(droid + 20));
  const A: Record<string, CamAnchor> = {
    winch: { look: [0, DRONE[1] - 1.6, DRONE[2]], dir: [0.55, 0.7, 1], d: 24 },
    mid: { look: [cMid[0], cMid[1] - 1, cMid[2]], dir: [0.55, 0.6, 1], d: 9 },
    down: { look: [0, 6, 3], dir: [0.75, 0.55, 1], d: 22 },
  };
  return (
    <Freeze frame={f}>
      <Street f={f} lights={0.9} matLit={k01(f, step, 10)} matHit={step} overlay={<IllTag />}>
        <Camera3D keys={camKeys(p, m.at, A)} seed="v1521-lower" />
        <Focus at={[c[0], c[1], c[2]]} range={10} />
        <Rig f={f} len={len} sway={0.25 + 0.3 * k01(f, droid, 10)} winchLit={k01(f, winch, 6) * (1 - k01(f, droid, 12)) + pulse(f, pays + 6, 14)} lineLit={k01(f, line, 10)} droidLit={pulse(f, droid + 4, 14)} hit={[droid, falls]} droneHit={winch} />
      </Street>
    </Freeze>
  );
};
export default Lower;
