// Plough: "और पटरी की बर्फ़, एक अलग स्नो-क्लियरिंग ट्रेन हटाती है।"
// Cut up the line: "पटरी": the rails buried under deep snow; "बर्फ़": a fresh flurry blows over them; "अलग": a yellow
// snow-clearing machine comes up the line, its V-plough in front; "हटाती": the plough throws the snow off both
// sides in two white sprays, bare rails behind it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { VBX } from "../../three/daylight/vandebharat";
import { SnowCover, Snowfall, SnowPlough, SnowSpray } from "../../three/daylight/kashmir";
import { Cam, ride, World } from "./props";

const LOOK_X = 330;

const Plough: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rails = m.at("पटरी", 6);
  const flurry = m.at("बर्फ़", 20);
  const other = m.at("अलग", 36);
  const clears = m.at("हटाती", 66);
  const z = VBX.vbZ;
  // the machine: far down the line at first, at the look point on "हटाती"
  const head = LOOK_X - 14 + 0.16 * (f - clears);
  const pose = ride(f, [
    { at: 0, pos: [26, 5.0, 10], look: [3, 1.0, z], fov: 42 },
    { at: rails, pos: [21, 3.4, 8], look: [3, 0.9, z], fov: 42 },
    { at: other, pos: [11, 3.4, 8], look: [-3, 2.0, z], fov: 42 },
    { at: clears, pos: [6.5, 2.1, 5.6], look: [-1.5, 1.2, z], fov: 42 },
  ], head, 18);
  const tip: [number, number, number] = [head - 1.4, 0.5, z];
  return (
    <World f={f} look={pose.look} cam={pose.pos} flakes={1100}>
      <Cam pose={pose} />
      <SnowCover x0={head} x1={LOOK_X + 160} />
      <SnowCover x0={head - 400} x1={head} d={0.06} />
      <Punch f={f} hit={clears} at={[head, 0, z]} amt={0.04}><SnowPlough head={head} roll={head} t={f} /></Punch>
      {f >= flurry && <Snowfall c={pose.look} t={f - flurry} n={900} box={[30, 14, 24]} size={0.04} speed={0.12} seed="flurry" cam={pose.pos} />}
      {[-1, 1].map((s) => (
        <SnowSpray key={s} from={[tip[0], tip[1], z + s * 1.7]} dir={[0.35, 1.0, s * 1.3]} t={f} on={[other - 10, 999]} spread={0.45} speed={0.2} size={0.11} seed={`pl${s}`} />
      ))}
    </World>
  );
};
export default Plough;
