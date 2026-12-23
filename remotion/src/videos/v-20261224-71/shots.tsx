// Shared views and pieces for v-20261224-71 (metres unless said). The bowl is the hero sector's side (+z, polar pi/2):
// `hero(d, y)` is a point on its spoke, d metres out from the field edge. The hook's wide after its flash is the loop's
// last view; the sector set (Fall, Promise, Pull's close, Outer's close, Legs) is one slice of the same roof up close.
import React from "react";
import type { V3 } from "../../three/daylight/stage";
import { QuestionMark } from "../../three/daylight/freight";
import { MOT, MoteraGrounds, MoteraStadium, MoteraScale, ms } from "../../three/daylight/motera";
import { RoofSector, SectorScale, SEC, innerNode, onRing, sector } from "../../three/daylight/moterabay";
import { BowlCrowd, DTH, KB, SectorBowl, SectorCrowd, SectorField, hero, kickAt } from "../../three/daylight/moteraset";

/** the hook's wide (and the loop's end): high over the far (-z) stands looking across the field at the hero sector */
export const WIDE = { pos: [0, 300, -300] as V3, look: [0, 12, 40] as V3, fov: 48 };
export const wideKey = (at: number, glide?: number) => KB(at, WIDE.pos, WIDE.look, WIDE.fov, glide);
/** the hook's frame 0 (and where the loop pushes in to): above the hero sector, outside, looking down through the
 * clear roof skin along the cables to the inner edge */
export const FLASH = { pos: [16, 74, 132] as V3, look: [0, 30, 90] as V3, fov: 46 };
/** the hook's frame 0 (and the loop's last frame): low over the field under the hero edge, looking up at it against the sky */
export const OPEN = { pos: [6, 11, 46] as V3, look: [0, 37.5, 89] as V3, fov: 48 };
/** the hero inner edge (the inner ring's middle height) and the empty air under it, where a pillar would stand */
export const EDGE = hero(MOT.inner, (MOT.innerTop + MOT.innerBot) / 2);
export const NO_PILLAR = hero(MOT.inner, 29);
/** the sector's inner node at tension t, and the air under it */
export const SEC_EDGE = (t = 1) => innerNode(t);
export const SEC_AIR: V3 = [SEC.inner - 1, 19, 0];
/** neighbour spokes of the sector set */
export const PHIS = (n: number) => Array.from({ length: 2 * n + 1 }, (_, i) => (i - n) * DTH);

/** a question mark (stage units) turned to face the camera at `cam` (stage units) */
export const QAt: React.FC<{ at: V3; cam: V3; k: number; s?: number; t?: number; hit?: number }> = ({ at, cam, k, s = 1, t = 0, hit }) => (
  <group position={at} rotation-y={Math.atan2(cam[0] - at[0], cam[2] - at[2])}><QuestionMark at={[0, 0, 0]} k={k} s={s * (1 + 0.25 * kickAt(t, hit, 12))} t={t} /></group>
);

/** the whole bowl (inside the world): stadium, crowd */
export const Bowl: React.FC<React.ComponentProps<typeof MoteraStadium> & { crowd?: { around?: number; span?: number; wave?: number; waveK?: number; lean?: number } }> = ({ crowd = {}, ...p }) => (
  <MoteraScale>
    {/* the grounds without the car parks: from high up the cars read as dark specks at the frame's edge */}
    <MoteraStadium lights={0.3} grounds={false} {...p} />
    <MoteraGrounds cars={false} />
    <BowlCrowd {...crowd} />
  </MoteraScale>
);

/** the sector set (inside the world): the bowl round it, the field, the sector with `n` neighbours, its crowd */
export const SectorSet: React.FC<React.ComponentProps<typeof RoofSector> & { n?: number; lean?: number; f: number; bowl?: React.ComponentProps<typeof SectorBowl>; children?: React.ReactNode }> = ({ n = 2, lean = 0, f, bowl = {}, children, ...p }) => (
  <SectorScale>
    <SectorBowl {...bowl} />
    <SectorField />
    <RoofSector neighbours={n} lights={false} {...p} />
    <SectorCrowd phis={PHIS(n)} lean={lean} f={f} />
    {children}
  </SectorScale>
);
/** a point in sector metres to stage units; a point of a turned spoke */
export const S = sector;
export const SR = (phi: number, p: V3) => sector(onRing(phi, p));
export const B = ms;
export default {};
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
