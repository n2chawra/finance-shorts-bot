// Tumble: "सीधी ऊपर चली गोली लुढ़कती आती है, हवा उसे रोकती है।"
// The sky again: "सीधी": a vertical dashed path draws from the town up into the sky; "लुढ़कती": the bullet falls down it
// end over end; "हवा": blue air arrows push up on its broad side; "रोकती": its fall steadies and its trail stays short.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { AirArrows, AirRing, Bullet, DashedPath, Trail } from "../../three/daylight/baraat";
import type { V3 } from "../../three/daylight/stage";
import { camFlow, k01, Sky } from "./props";
import { BS } from "./Rise";

const PATH: V3[] = Array.from({ length: 50 }, (_, i) => [0, 6 - i * 0.5, 0] as V3);

const Tumble: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const str = m.at("सीधी", 2);
  const tum = m.at("लुढ़कती", 16);
  const air = m.at("हवा", 36);
  const stop = m.at("रोकती", 50);
  const steady = k01(f, stop, 18);
  // it falls faster and faster until the air pushing on its broad side holds it to a slow, steady drop
  const fallen = 150 - (f < tum ? 0 : Math.min(f - tum, 26) ** 2 * 0.012 + Math.max(0, f - tum - 26) * (0.62 - 0.32 * k01(f, air, 24)));
  const pose = camFlow(f, [
    { at: 0, pos: [2.4, 3.0, 3.6], look: [0, 0.1, 0], fov: 48 },
    { at: tum, pos: [1.4, 1.9, 1.8], look: [0, -0.1, 0], fov: 42 },
    { at: stop, pos: [2.0, 2.6, 2.6], look: [0, -0.2, 0], fov: 46 },
  ], 20);
  return (
    <Sky f={f} pose={pose} alt={fallen}>
      <DashedPath pts={PATH} k={k01(f, str, 18)} color="#9fd8ff" r={0.05} gap={2} />
      <group rotation-z={f > tum ? 0.02 * tum + (f - tum) * (0.22 - 0.1 * steady) : 0.02 * f} rotation-x={0.3}>
        <Punch f={f} hit={air} amt={0.1}><group position={[0, -0.4, 0]}><Bullet s={BS} spin={f * 0.1} /></group></Punch>
      </group>
      <Trail at={[0, 0.2, 0]} dir={[0, -1, 0]} len={0.9 - 0.4 * steady} width={0.06} hot={0} />
      {[0, 1, 2, 3].map((i) => { const b = air + i * 9; return f >= b ? <AirRing key={i} at={[0, -0.05, 0]} k={k01(f, b, 16)} r={0.22} axis="y" color="#bfe4ff" /> : null; })}
      <AirArrows at={[0, -0.2, 0]} dir={[0, 1, 0]} k={k01(f, air, 10)} f={f} spread={0.9} s={0.9} />
    </Sky>
  );
};
export default Tumble;
