// Hook: "शादी में ऊपर चलाई गोली, वापस कहाँ गिरती है?"
// The baraat lane at night: "शादी": the band plays and the relatives dance under the fairy lights while the camera
// slides in on the man at the back with his arm raised; "गोली": a flash pops from his hand and a bright red streak climbs
// along its arc, slowing as it goes, a dashed line drawing behind it; then the camera tilts up after it; "गिरती": the
// camera pulls back wide and the streak tips over the top and falls down the far side toward the rooftops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { AirRing, DashedPath, LANE, MuzzleFlash, Trail, arcPoints } from "../../three/daylight/baraat";
import { Person } from "../../three/daylight/models";
import { camFlow, FIRST, k01, Lane } from "./props";
import type { V3 } from "../../three/daylight/stage";

export const MUZZLE: V3 = [LANE.shooter[0] + 0.1, 2.35, LANE.shooter[2]];
export const UP_ARC = arcPoints(MUZZLE, [-3.6, 6.9, -6.6], 15, 90);
export const APEX = UP_ARC.reduce((best, p, i) => (p[1] > UP_ARC[best]![1] ? i : best), 0);

/** the man at the back with his arm raised (no weapon detail; only the flash shows) */
export const Shooter: React.FC = () => (
  <Person feet={LANE.shooter} yaw={Math.PI * 0.6} shirt="#f2f2ea" lean={0.02}
    hands={[[MUZZLE[0] - 0.02, MUZZLE[1] - 0.08, MUZZLE[2]], [LANE.shooter[0] + 0.2, 1.0, LANE.shooter[2] + 0.3]]} />
);

const easeOut = (t: number) => 1 - Math.pow(1 - t, 2.4);
const easeIn = (t: number) => Math.pow(t, 1.8);

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wed = m.at("शादी", 2);
  const shot = m.at("गोली", 58);
  const fall = m.at("गिरती", 94);
  // the head runs up the arc (slowing into the top), then from "गिरती" down the far side (speeding up)
  const upK = easeOut(k01(f, shot, Math.max(20, fall - shot)));
  const dnK = easeIn(k01(f, fall, Math.max(20, m.end - fall - 2)));
  const idx = f < fall ? upK * APEX : APEX + dnK * (UP_ARC.length - 1 - APEX);
  const i0 = Math.min(UP_ARC.length - 2, Math.floor(idx));
  const fr = idx - i0;
  const a = UP_ARC[i0]!, b = UP_ARC[i0 + 1]!;
  const head: V3 = [a[0] + (b[0] - a[0]) * fr, a[1] + (b[1] - a[1]) * fr, a[2] + (b[2] - a[2]) * fr];
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(...d) || 1;
  const dir: V3 = [d[0] / L, d[1] / L, d[2] / L];
  // fast near the gun and on the way down: a long hot trail; short and cooler at the top
  const speed = f < fall ? 1 - upK : 0.25 + 0.75 * dnK;
  const pose = camFlow(f, [
    { ...FIRST, at: 0 },
    { at: wed + 10, pos: [6.8, 2.1, 6.6], look: [MUZZLE[0] - 0.4, 2.5, MUZZLE[2]], fov: 46 },
    { at: shot + 8, pos: [7.4, 1.6, 7.8], look: [0.8, 13.5, -3.4], fov: 54 },
    { at: fall, pos: [11.5, 4.0, 17.5], look: [-1.2, 11.5, -4.4], fov: 60 },
  ], 34);
  return (
    <Lane f={f} pose={pose} dance={k01(f, wed - 6, 10)} toss={f > shot ? Math.exp(-(f - shot) / 10) : 0}>
      <Punch f={f} hit={shot} at={MUZZLE} amt={0.08}><Shooter /></Punch>
      <MuzzleFlash at={MUZZLE} k={f - shot} s={3} />
      {f >= shot && <AirRing at={MUZZLE} k={k01(f, shot, 18)} r={0.35} axis="z" color="#fff0c8" />}
      {f >= shot && <DashedPath pts={UP_ARC} k={idx / (UP_ARC.length - 1)} color="#ffe08a" r={0.13} gap={3} />}
      {f >= shot && <Trail at={head} dir={dir} len={1.2 + 4.5 * speed} width={0.17} hot={0.35 + 0.65 * speed} o={1} />}
    </Lane>
  );
};
export default Hook;
