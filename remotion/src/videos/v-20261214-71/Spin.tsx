// Spin: "पर तिरछी चली गोली घूमती रहती है, नोक आगे, तेज़ रफ़्तार।"
// The same sky: "तिरछी": a slanted arc draws over toward the far rooftops; "घूमती": a second bullet rides it spinning on
// its axis; "नोक": it stays nose-first and the air arrows slide off its point; "तेज़": its trail stretches long and red.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { AirArrows, Bullet, DashedPath, Trail, arcPoints } from "../../three/daylight/baraat";
import type { V3 } from "../../three/daylight/stage";
import { camFlow, k01, Sky } from "./props";
import { BS } from "./Rise";

const ARC = arcPoints([-14, -8, 0], [14, -10, 0], 9, 90);
/** the arc's downward run near the bullet: slope at its end, the way the bullet points */
const DIR: V3 = (() => { const d = [0.55, -0.83, 0]; return d as V3; })();

const Spin: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sl = m.at("तिरछी", 2);
  const sp = m.at("घूमती", 18);
  const nose = m.at("नोक", 36);
  const fast = m.at("तेज़", 50);
  const hot = k01(f, fast, 14);
  const ang = Math.atan2(DIR[1], DIR[0]) - Math.PI / 2; // the bullet's +y along DIR
  const pose = camFlow(f, [
    { at: 0, pos: [0, 16, 22], look: [0, -6, 0], fov: 58 },
    { at: sp, pos: [1.0, 2.0, 1.8], look: [0, -0.1, 0], fov: 42 },
    { at: fast, pos: [0.9, 0.5, 3.1], look: [0.1, -0.2, 0], fov: 44 },
  ], 22);
  const showBullet = f > sp - 4;
  return (
    <Sky f={f} pose={pose} alt={150 - f * (0.2 + 0.25 * hot)} x={f * (0.2 + 0.25 * hot) * (DIR[0] / -DIR[1])}>
      {f < sp + 10 && <DashedPath pts={ARC} k={k01(f, sl, 20)} color="#ffb070" r={0.14} gap={2} />}
      {showBullet && (
        <group rotation-z={ang}>
          <Punch f={f} hit={fast} amt={0.1}><group position={[0, -0.4, 0]}><Bullet s={BS} spin={(f - sp) * 1.4} glow={0.25 + 0.2 * hot} /></group></Punch>
        </group>
      )}
      {showBullet && <Trail at={[0, 0, 0]} dir={DIR} len={0.8 + 3.6 * hot} width={0.07} hot={0.3 + 0.7 * hot} />}
      {showBullet && <AirArrows at={[DIR[0] * 0.5, DIR[1] * 0.5, 0]} dir={[-DIR[0], -DIR[1], 0]} k={k01(f, nose, 10)} slide={1.2} f={f * 1.5} spread={0.2} s={0.6} color="#ffd9a0" />}
    </Sky>
  );
};
export default Spin;
