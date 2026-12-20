// Hook: "एक ही बारिश, गेट गल गया, आयरन पिलर क्यों नहीं?"
// Frame 0: the Qutub courtyard in monsoon rain, the new gate and the dark pillar side by side; "गेट": close on the gate
// as orange rust spreads over its bars and flakes drop; "आयरन": swing to the dark pillar, rain running and bouncing off
// it; "क्यों": tilt up its whole length to the bell capital, not a spot of orange.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { PillarBounce, PillarStream, RustGate } from "../../three/daylight/pillar";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, FIRST, k01, PL, Qutub } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const gate = m.at("गेट", 30);
  const iron = m.at("आयरन", 62);
  const kyon = m.at("क्यों", 100);
  const pose = camAt(f, [
    FIRST,
    { at: gate - 4, pos: [4.7, 1.5, 3.4], look: [PL.gateX, 1.1, 0.4], fov: 42 },
    { at: iron - 2, pos: [1.3, 2.0, 4.6], look: [0, 2.3, 0], fov: 44 },
    { at: kyon, pos: [1.7, 3.0, 6.2], look: [0, 4.2, 0], fov: 46 },
  ], 18);
  const rust = 0.3 + 0.7 * k01(f, gate, 22);
  return (
    <Qutub ownGate f={f} look={pose.look} cam={pose.pos} rust={rust}>
      <Cam pose={pose} />
      <Punch f={f} hit={gate} at={[PL.gateX, 0, 0.6]} amt={0.05}><RustGate rust={rust} f={f} flakes={Math.max(-1, f - gate + 4)} /></Punch>
      <PillarStream t={f} k={0.7 + 0.3 * k01(f, iron, 12)} />
      <PillarBounce t={f} k={k01(f, iron - 4, 10)} />
    </Qutub>
  );
};
export default Hook;
