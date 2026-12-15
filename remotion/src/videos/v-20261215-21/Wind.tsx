// Wind: "But wind shoves a hanging line around. So the droid steers itself, with its own small fans."
// In the air in front of the house, the droid on its line (medium on "droid"). "wind": streaks blow in; "shoves": the
// line bows and the droid swings off sideways; "line": the line glows as it bends; "around": it swings back the
// other way; "steers" (close on the fans): a side fan pushes a jet and it turns; "itself": the fin swings and it holds
// straight; "fans" (medium): both fans spin up, lit.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, WindStreaks, type CamAnchor } from "../../three/index";
import { camKeys, clipAt, IllTag, k01, pulse, Rig, Street } from "./props";

const LEN = 8.4;

const Wind: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wind = m.at("wind", 2);
  const shoves = m.at("shoves", 10);
  const line = m.at("line", 20);
  const around = m.at("around", 28);
  const steers = m.at("steers", 44);
  const itself = m.at("itself", 52);
  const fans = m.at("fans", 70);
  // the gust shoves it out (eased out: a shove, then the line's pull slows it), it swings back past the middle, and
  // on "steers" its fan pushes it home and it holds there
  const gust = 1.4 * k01(f, shoves, 16, Easing.out(Easing.cubic)) - 2.1 * k01(f, around, 18) + 0.7 * k01(f, steers, 18, Easing.out(Easing.back(1.4)));
  const off = gust + 0.18 * Math.sin(f / 9) * k01(f, wind, 10) * (1 - k01(f, steers, 14));
  const c = clipAt(LEN, [off, 0, 0]);
  const c0 = clipAt(LEN);
  const A: Record<string, CamAnchor> = {
    droid: { look: [c0[0], c0[1] - 0.9, c0[2]], dir: [0.3, 0.3, 1], d: 10 },
    fans: { look: [c0[0] - 0.35, c0[1] - 0.5, c0[2]], dir: [0.2, 0.15, 1], d: 8.5 },
  };
  const thrust = f >= steers ? -1 * k01(f, steers, 6) * (1 - 0.4 * k01(f, fans + 20, 20)) : 0;
  return (
    <Freeze frame={f}>
      <Street f={f} lights={0.9} overlay={<IllTag />}>
        <Camera3D keys={camKeys(p, m.at, A)} seed="v1521-wind" />
        <Focus at={c} range={5} />
        <WindStreaks at={[c0[0], c0[1] - 1, c0[2] + 0.6]} t={f * 2} k={k01(f, wind, 10)} size={[10, 5, 3]} n={34} seed="gust" />
        <Rig f={f} len={LEN} off={[off, 0, 0]} sway={0} lineLit={k01(f, line, 6) * (1 - k01(f, steers, 12))} droidLit={pulse(f, fans + 4, 16)} hit={[shoves, steers]} fans={0.6 + 1.4 * k01(f, steers, 8)} thrust={thrust} fin={0.6 * k01(f, itself, 10) * Math.sin(f / 7) * (1 - k01(f, fans, 20))} spin={Math.PI / 2} />
      </Street>
    </Freeze>
  );
};
export default Wind;
