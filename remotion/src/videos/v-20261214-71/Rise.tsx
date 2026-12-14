// Rise: "गोली ऊपर चढ़ती है, पर हर पल धीमी होती जाती है।"
// High over the town: "गोली": close on the copper bullet racing up, air peeling off its nose; "चढ़ती": the camera rides
// up beside it past a thin cloud, the town's lights shrinking below; "धीमी": its air streaks shorten and its trail
// drains from red to blue.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { AirArrows, AirRing, Bullet, Trail } from "../../three/daylight/baraat";
import { camFlow, k01, Sky } from "./props";

export const BS = 26; // the bullet drawn big (not to scale)

const Rise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const g = m.at("गोली", 2);
  const climb = m.at("चढ़ती", 14);
  const slow = m.at("धीमी", 40);
  const sl = k01(f, slow, 24);
  // altitude: fast off the gun, then slower and slower (speed 0.35 + 2.6·e^(-f/30) m a frame), so the first cloud
  // layer rushes past on "चढ़ती" and the next one creeps closer as it slows
  const alt = 40 + 0.35 * f + 78 * (1 - Math.exp(-f / 30));
  const speed = 0.35 + 2.6 * Math.exp(-f / 30);
  const pose = camFlow(f, [
    { at: 0, pos: [0.9, 1.9, 1.2], look: [0, 0.3, 0], fov: 40 },
    { at: g, pos: [0.8, 1.8, 1.1], look: [0, 0.35, 0], fov: 40 },
    { at: climb, pos: [1.9, 2.6, 2.2], look: [0, 0.2, 0], fov: 46 },
    { at: slow, pos: [1.6, 2.4, 1.9], look: [0, 0.1, 0], fov: 46 },
  ], 22);
  return (
    <Sky f={f} pose={pose} alt={alt}>
      <Punch f={f} hit={slow} amt={0.12}><Bullet s={BS} spin={f * 0.9} glow={0.2} /></Punch>
      <Trail at={[0, 0, 0]} dir={[0, 1, 0]} len={3.2 - 2.4 * sl} width={0.07} hot={1 - sl} />
      {/* shock rings peel off the nose while it is fast, fewer and fainter as it slows */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const born = g + i * (6 + i * 4);
        const k = k01(f, born, 14);
        return f >= born && speed > 0.7 ? <AirRing key={i} at={[0, 0.82 - k * 0.5, 0]} k={k} r={0.16} axis="y" color="#e6f2ff" /> : null;
      })}
      <AirArrows at={[0, 0.85, 0]} dir={[0, -1, 0]} k={1 - sl * 0.8} slide={1} f={f * (1.6 - sl)} spread={0.35} s={0.7} />
    </Sky>
  );
};
export default Rise;
