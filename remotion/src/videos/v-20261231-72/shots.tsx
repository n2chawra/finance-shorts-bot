// Shared views and sets for v-20261231-72 (sea beats in metres at scale 1: x along the platform's long side, the open sea
// from the west -x where the swell comes from, the shore far to the east +x; y up from the sea surface, the seabed at -75;
// z across, the camera mostly on the south +z side. Bed beats in offshorebed.tsx's metres, turned into its stage units by
// KB/mb). Frame 0 (the rock beat's what-if: the walled platform rolling) and the loop's last frame share FLASH.
import React from "react";
import type { V3 } from "../../three/daylight/stage";
import { Catwalk, Crew, Heel, Jacket, MumbaiHighBed, OffshoreSea, SeabedCut, SolidWall, Topsides, crestAt } from "./props";

export type View = { pos: V3; look: V3; fov: number };

/** frame 0 and the loop's last frame: the platform 3/4 from the south-east, a little above the cellar deck, looking down
 * at its legs in the swell */
export const FLASH: View = { pos: [64, 27, 82], look: [0, 12, 0], fov: 44 };
/** the whole platform alone on the sea, from far south-east and above */
export const WIDE: View = { pos: [150, 62, 178], look: [0, 12, 0], fov: 42 };
/** the hook's end and the wall beat's start: the legs at the waterline from the south-east */
export const LEGS: View = { pos: [56, 13, 64], look: [-4, 3, 2], fov: 44 };

/** sea seconds: the story's clock, so the swell runs on across the beats */
export const seaT = (from: number, f: number, fps: number) => (from + f) / fps;

/** where the breaking crest is (metres along x) at beat frame `f` when it reaches the west legs (x = −21) at frame `hit`,
 * running at `speed` m/s; undefined after `hit` when it `stops` there (it slammed into a wall) */
export const crestFor = (f: number, hit: number | undefined, speed = 9, stops = false, fps = 30): number | undefined =>
  hit === undefined || (stops && f >= hit) ? undefined : -21 + (speed * (f - hit)) / fps;

/** the platform on the sea: `roll`/`shift` the what-if roll, `wall` 0..1 the what-if plating growing (`wallAlpha` its
 * fade), `hit` the beat frame a breaking crest reaches the west legs (none if left out; `speed` m/s, `stops` it dies on
 * a wall there), `cutSea` 0..1 the near water cut away down to the seabed, `sway` the crew (none if left out), `slew`
 * the cranes, `deck` more pieces riding on the platform, `crestH` the breaking crest's height in metres */
export const Platform: React.FC<{
  f: number; t: number; roll?: number; shift?: number; wall?: number; wallAlpha?: number; wave?: number; hit?: number; speed?: number; stops?: boolean;
  cutSea?: number; sway?: number; slew?: [number, number]; deck?: React.ReactNode; crestH?: number; children?: React.ReactNode;
}> = ({ f, t, roll = 0, shift = 0, wall = 0, wallAlpha = 1, wave = 0.85, hit, speed = 9, stops = false, cutSea = 0, sway, slew, deck, crestH, children }) => {
  const crest = crestFor(f, hit, speed, stops);
  return (
  <group>
    <Heel roll={roll} shift={shift}>
      <Jacket />
      <Topsides t={t} slew={slew} />
      <Catwalk />
      {wall > 0.001 && <SolidWall k={wall} alpha={wallAlpha} />}
      {sway !== undefined && <Crew sway={sway} f={f} />}
      {deck}
    </Heel>
    <OffshoreSea t={t} wave={wave} breakAt={crest === undefined ? undefined : crestAt(t, crest)} cutSea={cutSea} crest={crestH} />
    {cutSea > 0.01 && <SeabedCut />}
    {children}
  </group>
  );
};

/** The section under the sea (offshorebed.tsx draws the topsides strip over its legs itself). `wells`: how far wells A,
 * B and E are grown, 0..1. */
export const Bed: React.FC<React.ComponentProps<typeof MumbaiHighBed>> = (props) => <MumbaiHighBed {...props} />;

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** the yaw that turns a sign at `at` to face a camera at `cam` (same units) */
export const faceCam = (at: V3, cam: V3) => Math.atan2(cam[0] - at[0], cam[2] - at[2]);
export default {};
