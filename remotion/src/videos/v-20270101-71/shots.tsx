// Shared views and sets for v-20270101-71. Bridge beats in pamban.tsx's metres: the track along x (the mainland and the
// train's approach at −x, Rameswaram at +x), y up from the sea, the lift span's centre at x = z = 0, towers at x = ±39,
// the camera mostly on the south side (+z). Tower beats in pambantower.tsx's own metres (the tower at x ≈ 0, the span
// toward +x, the columns at z = ±7.5, the near cut face toward +z), set in a sea of their own (TowerSea).
// Frame 0 (the flash) and the loop's last frame: the hook's driver's view (DRIVER).
import React from "react";
import type { V3 } from "../../three/daylight/stage";
import { PambanLift, PambanTower, RiverSurface } from "./props";

export type View = { pos: V3; look: V3; fov: number };

/** above the driver's seat of a train on the approach spans, looking down along the rails at the two towers */
export const DRIVER: View = { pos: [-116, 21, 3], look: [-4, 5, 0], fov: 46 };
/** the flash: over the water south of the channel, looking slightly down at the raised span between the towers */
export const FLASH: View = { pos: [26, 24, 62], look: [0, 12, 0], fov: 50 };
/** the whole lift section across the sea from the south-east, a little above the deck, looking down */
export const WIDE: View = { pos: [70, 34, 120], look: [0, 12, 0], fov: 44 };

/** sea seconds: the story's clock, so the sea runs on across the beats */
export const seaT = (from: number, f: number, fps: number) => (from + f) / fps;

/** the bridge in its sea; `lift` 0..1 of the span's rise, `approach` spans each side */
export const Bridge: React.FC<{ lift: number; t: number; approach?: number; children?: React.ReactNode }> = ({ lift, t, approach = 4, children }) => (
  <group>
    <PambanLift lift={lift} t={t} approach={approach} />
    {children}
  </group>
);

/** the cut-open tower on its pier in the strait (for the inside beats) */
export const TowerSea: React.FC<{ lift: number; t: number; lock?: number; brake?: number; cut?: boolean; children?: React.ReactNode }> = ({ lift, t, lock = 0, brake = 0, cut = true, children }) => (
  <group>
    <PambanTower lift={lift} lock={lock} brake={brake} t={t} cut={cut} />
    <RiverSurface size={[420, 320]} at={[0, 0, 0]} t={t} flow={[0.5, 0.35]} wave={0.28} scale={9} deep="#15566a" shallow="#4fb0aa" foam={0.18} murk={0.04} />
    {children}
  </group>
);

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** the yaw that turns a sign at `at` to face a camera at `cam` */
export const faceCam = (at: V3, cam: V3) => Math.atan2(cam[0] - at[0], cam[2] - at[2]);
export default {};
