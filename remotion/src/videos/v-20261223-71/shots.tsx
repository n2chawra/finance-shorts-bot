// Shared views and pieces for v-20261223-71: the palm-sized copy of the yantra on its pedestal, the garden dial's
// spot, the fine 2-second marks between two minute lines, the equator ring, the sun disc, and the steps view that
// the hook opens on and the loop ends on. Pure functions of their props.
import type { V3 } from "../../three/daylight/stage";
import { SY, edgeAt, eqDown, scaleAt } from "../../three/daylight/samrat";
import { MINI, MS, miniPt, D2S } from "../../three/daylight/jantar";
import { scaleView } from "../../three/daylight/jaipur";
export { MINI, MS, miniPt, D2S };
export { FineLine, MiniYantra, FineMarks, EquatorRing, SunDisc, EdgeBead, Arrive, ArcTrail, DialGaps, Facing, Loupe } from "../../three/daylight/jantar";

/** the brass garden dial's spot on the paving (its base on the paving at y = -0.4) */
export const DIAL: V3 = [8.2, -0.4, 31.5];
/** the steps view: low by the foot of the staircase, looking up it (the hook's first shot after the flash, the loop's last) */
const s0 = edgeAt(3.2), s1 = edgeAt(5.0);
export const STEPS_VIEW = { pos: [5.2, s0[1] + 1.6, s0[2] + 5.4] as V3, look: [0, s1[1] + 0.6, s1[2]] as V3, fov: 46 };
/** two seconds of the shadow on the scale (radians of th) and one minute */
export const D1M = 30 * D2S;
/** the minute line the close-ups use (minute 165 of the six-hour quadrant) */
export const TH_M = 165 * D1M;
/** a shadow box that fits the shot: tight on a close-up, wide on a wide */
export const box = (pose: { pos: V3; look: V3 }) => Math.min(45, Math.max(0.35, Math.hypot(pose.pos[0] - pose.look[0], pose.pos[1] - pose.look[1], pose.pos[2] - pose.look[2]) * 1.0));

/** the shadow box for a close-up of the west scale at th */
export const scaleTop = (th: number): V3 => scaleAt(-1, th, SY.R, 0);
export default {};

/** a grazing view along the west scale: the camera `h` metres off the stone, `back` metres up the arc from th (so it
 * looks down the arc toward the gnomon, the marks receding like the rungs of a ruler), aimed `ahead` metres past th,
 * `side` across the band (-1..1) */
export function grazeView(th: number, h: number, back: number, ahead = 0, side = 0, fov = 40): { pos: V3; look: V3; fov: number } {
  const tc = th - back / SY.R;
  const p = scaleAt(-1, tc, SY.R, side);
  const n: V3 = [Math.cos(tc), -eqDown[1] * Math.sin(tc), -eqDown[2] * Math.sin(tc)];
  return { pos: [p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h], look: scaleAt(-1, th + ahead / SY.R, SY.R, 0), fov };
}

/** the "ruler" view of the west scale at th from `d` metres: the camera stands off along the band, so the cut lines lie
 * level across the frame like the ticks of a ruler and the shadow edge runs along them; `s` shifts it across the band */
export const rulerView = (th: number, d: number, fov = 44, s = 0) => {
  const v = scaleView(th, d, 0.3 * d, 0.75 * d, fov);
  const o = scaleAt(-1, th, SY.R, s), c = scaleAt(-1, th, SY.R, 0);
  const sh: V3 = [o[0] - c[0], o[1] - c[1], o[2] - c[2]];
  return { ...v, pos: [v.pos[0] + sh[0], v.pos[1] + sh[1], v.pos[2] + sh[2]] as V3, look: [v.look[0] + sh[0], v.look[1] + sh[1], v.look[2] + sh[2]] as V3 };
};

/** the sun's hour angle that puts the gnomon's real shadow edge at th on the west scale: the shadow is cast by the
 * wall's west top corner, SY.t off the polar axis, so it falls a little short of thOf(ha) */
export const haFor = (th: number) => Math.atan2(-SY.R * Math.cos(th) + SY.t, SY.R * Math.sin(th));
