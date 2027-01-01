// Set C of v-20270102-111 ("Pick a Lane"): helpers for the wind, twist and home beats. A camera that glides to a key on
// its word and then parks (a slow drift only), the Straits world with its own sun, the figure's sign on the storm shift,
// grit shaken off the grating, and the Mackinaw City lawn (grass in the wind, a park drive). Geometry and light only:
// the figure comes in as a prop from params.fig.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { MackinacBridge, MK_MOOD, MK_SUN, StraitsSky, StraitsWater, type BridgeProps } from "../../three/daylight/mackinac";
export { CamC, ShiftSign, Grit, LawnC, lawnAt, LAWN_X } from "../../three/daylight/mkextra";
import { SEAT_H } from "../../three/daylight/folks";
import { CARPT } from "../../three/daylight/tealcar";

export default {};

import type { Pose } from "../../three/daylight/mkextra";
export type { Pose };
export type CKey = { at: number; pos: V3; look: V3; fov: number; glide?: number };

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mixV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** Each key glides (eased) from wherever the camera is when its word comes, over `glide` frames, then parks; a key with
 * glide 0 is a cut. While parked the camera only drifts (`drift` of the way toward the look point over `len` frames). */
/** `sway` is a handheld sway in metres */
export function camC(f: number, keys: CKey[], drift = 0.015, len = 200, sway = 0.01): Pose {
  const ks = [...keys].sort((a, b) => a.at - b.at);
  const poseAt = (ff: number, n: number): Pose => {
    const k = ks[n]!;
    if (n === 0) return { pos: k.pos, look: k.look, fov: k.fov };
    if (ff < k.at) return poseAt(ff, n - 1);
    const g = k.glide ?? 20;
    if (g <= 0) return { pos: k.pos, look: k.look, fov: k.fov };
    const from = poseAt(k.at, n - 1);
    const t = ease(cl((ff - k.at) / g));
    return { pos: mixV(from.pos, k.pos, t), look: mixV(from.look, k.look, t), fov: from.fov + (k.fov - from.fov) * t };
  };
  const p = poseAt(f, ks.length - 1);
  const d = drift * cl(f / len);
  const s = (j: number) => (Math.sin(f * 0.045 + j * 1.7) + 0.4 * Math.sin(f * 0.11 + j)) * sway;
  return { pos: [p.pos[0] + (p.look[0] - p.pos[0]) * d + s(1), p.pos[1] + (p.look[1] - p.pos[1]) * d + s(2), p.pos[2] + (p.look[2] - p.pos[2]) * d + s(3)], look: p.look, fov: p.fov };
}

/** The Straits round a look point with a chosen sun, mood, rain and haze. `bridge` false draws none. */
export const WorldC: React.FC<{
  t: number; mood: "day" | "late" | "storm"; sun?: V3; look: V3; storm?: number; rain?: number; near?: number;
  fog?: { near: number; far: number }; focus?: V3 | null; shadowBox?: number; shadowAt?: V3; exposure?: number; cover?: number;
  bridge?: BridgeProps | false; overlay?: React.ReactNode; children?: React.ReactNode;
}> = ({ t, mood, sun, look, storm = 0, rain, near = 0.3, fog = { near: 2500, far: 16000 }, focus = null, shadowBox = 12, shadowAt, exposure, cover, bridge = {}, overlay, children }) => {
  const sd = sun ?? MK_SUN[mood];
  return (
    <DayStage sun={sd} fog={fog} fogColor={MK_MOOD[mood].fog} shadowAt={shadowAt ?? look} shadowBox={shadowBox} focus={focus} overlay={overlay} exposure={exposure}>
      <StraitsSky mood={mood} sun={sd} t={t} near={near} rain={rain} cover={cover} />
      <StraitsWater t={t} storm={storm} centre={[look[0], look[2]]} />
      {bridge && <MackinacBridge {...bridge} />}
      {children}
    </DayStage>
  );
};

// ---- people in the car --------------------------------------------------------------------------------------------

/** where to stand a seated figure (its `at`, facing -z: yaw π) in the car's frame for a seat's hip point */
export const seatAt = (seat: V3, seatH = SEAT_H): V3 => [seat[0], seat[1] - seatH, seat[2]];
export const SEAT_D = seatAt(CARPT.seatPassenger);
export const SEAT_R = seatAt(CARPT.seatDriver);
