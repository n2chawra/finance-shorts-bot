// Shared sets for v-20261214-72 (how a Tejas pilot's zero-zero seat throws him clear): the desert airbase with the jet
// on its runway (Base), the same base seen from the climbing seat (the sky beats pass `sky`), and the desert beside the
// runway where the seat and the pilot come down. Each set is its own DayStage frozen on the story frame.
import React from "react";
import { Freeze } from "remotion";
import { Cam, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { Airbase, DESERT_FOG, DESERT_FOG_COLOR, DESERT_SUN, JET } from "../../three/daylight/ejection";

export { Cam, k01 };
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };

const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp3 = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];

export function camFlow(f: number, keys: CamKey[], glide = 24, drift = 0.2): Pose {
  const at = (n: number, upto: number): Pose => {
    const k = keys[upto]!;
    if (upto === 0) return { pos: k.pos, look: k.look, fov: k.fov ?? 40 };
    const from = at(k.at, upto - 1);
    const t = easeIO(Math.min(1, Math.max(0, (n - k.at) / glide)));
    return { pos: lerp3(from.pos, k.pos, t), look: lerp3(from.look, k.look, t), fov: from.fov + ((k.fov ?? 40) - from.fov) * t };
  };
  let i = 0;
  while (i < keys.length - 1 && f >= keys[i + 1]!.at) i++;
  const p = at(f, i);
  const d = (j: number) => (Math.sin(f * 0.035 + j * 1.7) * 0.03 + Math.sin(f * 0.071 + j) * 0.012) * drift * 4;
  return { pos: [p.pos[0] + d(1), p.pos[1] + d(2) * 0.6, p.pos[2] + d(3)], look: p.look, fov: p.fov };
}

/** the jet stands on the runway's near edge line, nose toward +x */
export const JET_AT: V3 = [0, 0, 9];
/** a point in the jet's frame, in the world */
export const jw = (p: V3): V3 => [p[0] + JET_AT[0], p[1] + JET_AT[1], p[2] + JET_AT[2]];
/** the seat pan's place in the cockpit (jet frame) */
export const SEAT0: V3 = [JET.cockpit, JET.hip - 0.18, 0];

/** the hook's first view: low along the runway toward the jet side-on (the payoff ends here) */
export const FIRST: CamKey = { at: 0, pos: [17, 8.5, 21], look: [1.2, 1.3, 9], fov: 44 };

export const Base: React.FC<{ f: number; pose: Pose; focus?: V3 | null; at?: V3; overlay?: React.ReactNode; children?: React.ReactNode }> = ({ f, pose, focus = null, at = JET_AT, overlay, children }) => (
  <Freeze frame={f}>
    <DayStage sun={DESERT_SUN} fog={DESERT_FOG} fogColor={DESERT_FOG_COLOR} shadowBox={14} shadowAt={at} focus={focus} exposure={1.3} grade="day" overlay={overlay}>
      <Cam pose={pose} />
      <Airbase f={f} />
      {children}
    </DayStage>
  </Freeze>
);

export { k01 as k };
export default {};
