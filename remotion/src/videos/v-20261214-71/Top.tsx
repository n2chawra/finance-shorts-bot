// Top: "सबसे ऊपर एक पल रुकती है, फिर पलटकर गिरने लगती है।"
// The top of the climb: "ऊपर": the bullet coasts up the last metres, its streaks almost gone; "रुकती": it hangs still, a
// faint ring of air round it; "पलटकर": it tips over, tail down; "गिरने": it drops and the camera follows, streaks growing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { AirArrows, AirRing, Bullet, Trail } from "../../three/daylight/baraat";
import { camFlow, k01, Sky } from "./props";
import { BS } from "./Rise";

const Top: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const upw = m.at("ऊपर", 2);
  const stop = m.at("रुकती", 16);
  const flip = m.at("पलटकर", 34);
  const fall = m.at("गिरने", 48);
  const coast = 1 - k01(f, upw, Math.max(10, stop - upw));
  const drop = f > fall ? Math.pow((f - fall) / 30, 2) * 1.2 : 0;
  const y = 0.4 * (1 - coast) - drop;
  // anticipation: it wobbles more and more while it hangs, then tips over with a small overshoot and settles tail-down
  const kt = k01(f, flip, 16);
  const back = 1.6;
  const tilt = Math.PI * (kt <= 0 ? 0 : 1 + (back + 1) * Math.pow(kt - 1, 3) + back * Math.pow(kt - 1, 2));
  const pose = camFlow(f, [
    { at: 0, pos: [1.9, 2.4, 2.3], look: [0, 0.1, 0], fov: 44 },
    { at: stop, pos: [1.0, 1.9, 1.2], look: [0, 0.3, 0], fov: 40 },
    { at: fall, pos: [1.8, 1.6, 2.2], look: [0, -0.6, 0], fov: 46 },
  ], 20);
  return (
    <Sky f={f} pose={pose} alt={170 + y}>
      <group position={[0, y, 0]} rotation-z={tilt + Math.sin(f * 0.45) * 0.1 * k01(f, stop, Math.max(6, flip - stop)) * (f < flip ? 1 : 0)}>
        <Punch f={f} hit={stop} amt={0.1}><group position={[0, -0.4, 0]}><Bullet s={BS} spin={f * 0.3} glow={0.15} /></group></Punch>
      </group>
      <Trail at={[0, y, 0]} dir={f < fall ? [0, 1, 0] : [0, -1, 0]} len={f < stop ? 0.8 * coast : f > fall ? Math.min(2.4, (f - fall) * 0.08) : 0} width={0.06} hot={0.2} />
      <AirArrows at={[0, y - 0.9, 0]} dir={[0, 1, 0]} k={k01(f, fall + 6, 12)} f={f} spread={0.5} s={0.6} />
      <AirRing at={[0, y, 0]} k={k01(f, stop, 30)} r={0.5} axis="y" />
    </Sky>
  );
};
export default Top;
