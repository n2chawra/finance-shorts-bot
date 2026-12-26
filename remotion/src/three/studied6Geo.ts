// Pure timing for the 2026-12-25 study-rule piece (Studied6.tsx, rule tactile-foley-sync): functions of the frame only,
// so the same script draws the same video and the tests can pin them down.
import { clamp01, type V3 } from "./core";

export type SeatState = {
  /** travel from `from` (0) to the seat (1); slightly under 1 while it rebounds */
  k: number;
  /** frames since contact, or -1 before it */
  since: number;
  /** squash on contact along the travel axis: 1 at rest, under 1 for a few frames after the hit */
  squash: number;
  /** a small decaying jolt of the whole host, in scene units */
  jolt: V3;
  /** the contact ring: radius scale 0..1 and opacity */
  ring: { r: number; alpha: number };
};

/** A part travelling into its seat: it leaves on frame `start` (the word the sound of motion is on: a whoosh) and
 * accelerates into the seat, touching exactly on frame `at` (the word the contact sound is on: a thud, a tick, a pop),
 * then rebounds a little, squashes and the host jolts for `settle` frames. `at <= start` snaps it in on `at`. */
export function seatState(frame: number, start: number, at: number, settle = 10, amp = 0.05): SeatState {
  if (frame < at) {
    const k = at <= start ? 0 : clamp01((frame - start) / (at - start)) ** 2;
    return { k, since: -1, squash: 1, jolt: [0, 0, 0], ring: { r: 0, alpha: 0 } };
  }
  const since = frame - at;
  const decay = Math.max(0, 1 - since / settle);
  const rebound = decay === 0 ? 0 : 0.06 * decay * Math.abs(Math.sin(since * 0.9));
  const jolt: V3 = decay === 0 ? [0, 0, 0] : [0, -amp * decay * Math.cos(since * 2.6), 0];
  const squash = since >= 4 ? 1 : 1 - 0.1 * (1 - since / 4);
  const d = clamp01(since / settle);
  return { k: 1 - rebound, since, squash, jolt, ring: { r: 0.25 + 0.75 * (1 - (1 - d) ** 3), alpha: since >= settle ? 0 : 0.8 * (1 - d) } };
}

/** Where the part is: from `from` to `to` by `k`. */
export function seatPos(from: V3, to: V3, k: number): V3 {
  return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k];
}
