// Payoff: "यानी ये गाँव का हैंडपंप ही है, बस दानव जितना बड़ा और मोटर वाला।"
// The field at dawn: "गाँव": a village hand pump on the field's edge pumps in the same rhythm; "हैंडपंप": close on its
// handle going down as the big head goes down; "दानव": the camera pulls back past the hand pump to the giant behind it, then trucks along
// the front (the giant always in frame); "मोटर": the motor and
// counterweights turn as the view lands where the video opens.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { HandPump } from "../../three/daylight/models";
import { FIRST, Field, SPEED, camFlow, k01 } from "./props";
import { TH0 } from "./Hook";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = Math.max(m.end, 90);
  const village = m.at("गाँव", 8);
  const hand = m.at("हैंडपंप", 30);
  const giant = m.at("दानव", 60);
  // the crank lands on the hook's first angle at the last frame, so the loop is seamless
  const th = TH0 + SPEED * (f - end);
  // the hand pump's handle goes down as the big head goes down (same rhythm)
  const handA = 0.06 - 0.3 * Math.sin(th);
  const pose = camFlow(f, [
    { at: 0, pos: [14.5, 1.9, 13], look: [9.5, 1.1, 6], fov: 44 },
    { at: hand, pos: [11.8, 1.6, 9.6], look: [9.6, 1.0, 6], fov: 40 },
    // "दानव": pull back past the hand pump so the giant stands behind it (both in frame, never empty ground) ...
    { at: giant, pos: [14, 3.2, 19], look: [2.5, 3.6, 0], fov: 46 },
    // ... then truck along the front, the giant always in frame, to the hook's first view
    { at: Math.max(giant + 26, end - 30), pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov ?? 44 },
  ], 30, 0.1);
  return (
    <Field f={f} pose={pose} th={th} hit={giant} at={[4, 2, 3]}>
      <group position={[9.5, 0, 6]} rotation-y={-0.6} scale={1 + 0.05 * k01(f, village, 6) * (1 - k01(f, village + 6, 10))}>
        <HandPump a={handA} f={f} />
      </group>
    </Field>
  );
};
export default Payoff;
