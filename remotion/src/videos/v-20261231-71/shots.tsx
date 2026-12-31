// Shared views and the set for v-20261231-71, in the bridge's metres (peepapul.tsx: the road along x from the near bank
// at -x; the Ganga flowing toward +z, upstream -z; the water at rest y = 0). Three ways to see the one place:
// "river" (the Ganga whole, the far bank beyond the end row), "section" (the river cut open along the end row's near
// drum, which can be cut open and flooded) and "anchor" (the river cut open just past the last row, down to the deep bed
// where the anchors are dug in). The hook's frame 0 (the flooding drum, from the hole beat) is the loop's last view.
import React, { useMemo } from "react";
import type { SceneProps } from "../../scenes/kit";
import type { V3 } from "../../three/daylight/stage";
import {
  Bodies, CutRiver, cutFace, END, endDeckAt, EndRow, FarBank, PeepaPul, PEEPA, person, PUL, pulWalkY, RiverAnchors, type Body,
} from "./props";

export type View = { pos: V3; look: V3; fov: number };

/** the story's clock in seconds (the river, the walkers and the flags carry on across the beats) */
export const storyT = (p: SceneProps, f: number) => 20 + (p.beat.from + f) / p.fps;

// ---- views ----------------------------------------------------------------------------------------------------------

/** frame 0 and the loop's last frame: close at the cut-open river beside the end row's near drum, low over its
 * flooding downstream half, the deck's corner over it */
export const FLASH: View = { pos: [60.4, 2.8, 6.4], look: [53.9, -0.1, 2.1], fov: 44 };
/** the section, medium: the whole near drum along the current, its waterline on the cut face, the span and crowd on it */
export const SEC_MED: View = { pos: [65, 5.2, 12], look: [54, 0, 0.4], fov: 44 };
/** the section, wide: the end row, the span, the bridge going back toward the near bank */
export const SEC_WIDE: View = { pos: [71, 8, 17], look: [53.5, 0.2, 0], fov: 44 };
/** the deck edge at the far end, medium: the last rows' drums under the railing, pilgrims on the plates */
export const EDGE_MED: View = { pos: [52.5, 3.2, 11.5], look: [46.5, 0.4, 3.5], fov: 44 };

/** the time every heave and walk is drawn at */
export const WL = PEEPA.waterline;

// ---- the place ------------------------------------------------------------------------------------------------------

export type Mode = "river" | "section" | "anchor";
/** the cut plane of the anchor view: just past the last row's near drum */
export const ANCHOR_CUT = PUL.pontoonX[PUL.pontoonX.length - 1]! + 1.6;
export const ANCHOR_BED = -3.4;

/** the bridge and the Ganga, seen as `mode`, with the end row in the given state */
export const Sangam: React.FC<{
  t: number; mode: Mode; load: number; crowd?: number;
  cut?: number; flood?: number; extra?: number; see?: number; gap?: [number, number] | null; endCrowd?: number;
  anchorHit?: number; hit?: number; f?: number; children?: React.ReactNode;
  /** metres (+ up) the end row's drums and span are carried bodily (endPose) */
  heave?: number;
  /** section only: false draws the river's cut face whole in front of the closed near drum instead of the drum's own block
   * of water, so the drum can heave up and down in it */
  ownBlock?: boolean;
}> = ({ t, mode, load, crowd = 0.85, cut = 0, flood = 0, extra = 0, see = 0, gap = null, endCrowd = 0.75, anchorHit, hit, f = 0, children, heave = 0, ownBlock = true }) => (
  <group>
    <PeepaPul t={t} load={load} crowd={crowd} water={mode === "river"} />
    {mode !== "anchor" && (
      <EndRow t={t} load={load} cut={cut} flood={flood} extra={extra} see={see} gap={gap} crowd={endCrowd} block={mode === "section" && ownBlock} ramp={mode === "river"} hit={hit} f={f} heave={heave} />
    )}
    {mode === "river" && <FarBank />}
    {mode === "section" && <CutRiver t={t} x={END.near + cutFace(cut)} bed={-WL} hole={ownBlock ? END.block : null} />}
    {mode === "anchor" && (
      <>
        <CutRiver t={t} x={ANCHOR_CUT} bed={ANCHOR_BED} opacity={0.5} />
        <RiverAnchors bed={ANCHOR_BED} f={f} hit={anchorHit ?? hit} t={t} />
      </>
    )}
    {children}
  </group>
);

/** the walking surface at (x, z): the bridge's plates, the link plate, then the end span's plates */
export function deckY(x: number, z: number, t: number, load: number, flood = 0, extra = 0, heave = 0): number {
  const a = PUL.deck.to - 0.4;
  if (x <= a) return pulWalkY(x, load);
  const e = endDeckAt(Math.max(x, END.x0), z, t, load, flood, extra, heave)[1];
  if (x >= END.x0) return e;
  const u = (x - a) / (END.x0 - a);
  return pulWalkY(a, load) + (e - pulWalkY(a, load)) * u;
}

/** `n` seeded pilgrims for a beat's own walkers (a family, a knot of people) */
export function useGroup(seed: string, n: number, opts: { child?: number[] } = {}): Body[] {
  return useMemo(() => Array.from({ length: n }, (_, i) => person(`${seed}${i}`, [0, 0, 0], 0, { child: opts.child?.includes(i), raise: 0 })), [seed, n]);
}

/** people walking toward +x on the deck at the given places, their legs and arms swinging with `stride` metres walked */
export const Walk: React.FC<{ list: Body[]; at: V3[]; t: number; stride: number[] }> = ({ list, at, t, stride }) => {
  const placed = list.map((b, i) => ({ ...b, p: at[i] ?? b.p }));
  const pose = (b: Body, i: number) => {
    const ph = (stride[i] ?? 0) / 0.36 + b.ph;
    const sw = Math.sin(ph) * (b.h < 0.8 ? 0.28 : 0.34);
    return { legL: sw, legR: -sw, aL: 0.06 - sw * 0.7, aR: 0.06 + sw * 0.7, lean: 0.04 };
  };
  return <Bodies list={placed} t={t} pose={pose} />;
};

// ---- the balance (push and lift) --------------------------------------------------------------------------------------

/** the push beat's medium view, the balance turned square to it */
export const PUSH_MED: View = { pos: [56.2, 3.3, 22.0], look: [53.3, 1.5, 8.6], fov: 46 };
/** the balance's foot on the bed beside the drum's downstream end, its post tall enough to carry the pans clear of the river */
/** how far (metres) the push beat settles the end row bodily below where Peepa's own sink stops; Lift raises it back */
export const PUSH_DEPTH = 0.32;
export const BAL_AT: V3 = [52.6, -1.55, 8.4];
export const BAL_H = 4.8;
/** the beam turned three-quarters to the medium view */
export const BAL_YAW = (() => {
  const fx = PUSH_MED.look[0] - PUSH_MED.pos[0], fz = PUSH_MED.look[2] - PUSH_MED.pos[2];
  // turned 0.65 rad off square, the water's pan toward the camera: the whole beam fits a tall frame from closer
  return Math.atan2(-fx, -fz) - 0.65;
})();
/** steel and water of the same weight: their cubes' sides in metres (tonnes ÷ density) */
export function cubes(w: string | undefined): { steel: number; water: number } {
  const t = parseFloat(String(w ?? "").replace(/[^0-9.]/g, "")) || 1;
  return { steel: Math.cbrt(t / 7.85), water: Math.cbrt(t / 1.0) };
}

/** the drum's weight as the why beat shows it (its params.fig), for the balance's blocks: no figure is drawn from it */
export function drumWeight(p: SceneProps): string | undefined {
  for (const b of p.tl.beats) {
    const w = (b.params as { fig?: { w?: string } }).fig?.w;
    if (w) return w;
  }
  return undefined;
}

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export default {};
