// Loop: "Arms on a tower or legs on the rocket: which would you build?"
// Close on the arms holding the booster's top (close on "arms"): "Arms": they light; "tower": the beacon flashes and
// the tower lights; "legs": the camera glides back to the whole hanging booster (medium on "mid") and ghost landing
// legs fold out under its base; "rocket": they fade away; "build": the arms swing open and the booster lifts back up
// above them on its lit engines, as in the first frame.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { ARM_Y, GhostLegs, glideKeys, HANG, IllTag, k01, pulse, Pad } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const arms = m.at("arms", 2);
  const tower = m.at("tower", 10);
  const legs = m.at("legs", 18);
  const rocket = m.at("rocket", 26);
  const build = m.at("build", 40);
  const up = k01(f, build - 6, Math.max(12, m.end - build + 6), (t) => t * t * (3 - 2 * t));
  const y = HANG + 5 * up;
  const unfold = k01(f, legs + 4, 16);
  const A: Record<string, CamAnchor> = {
    arms: { look: [-0.3, ARM_Y + 0.6, 0], dir: [0.85, 0.5, 1], d: 34 },
    mid: { look: [-0.4, 10.8, 0], dir: [1, 0.12, 0.85], d: 40 },
  };
  return (
    <Freeze frame={f}>
      <Pad f={f} at={[0, y, 0]} close={1 - k01(f, build - 8, 16)} engines={f >= build - 10 ? "centre" : "none"} plume={k01(f, build - 10, 12)}
        armLit={0.8 * pulse(f, arms + 4, 14)} hit={[legs, build]} towerHit={tower} overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 40)} seed="v1522-loop" />
        <Focus at={[0, 14, 0]} range={16} />
        <GhostLegs y={y} unfold={unfold} red={0} on={k01(f, legs, 8) * (1 - k01(f, rocket + 6, 12))} />
      </Pad>
    </Freeze>
  );
};
export default Loop;
