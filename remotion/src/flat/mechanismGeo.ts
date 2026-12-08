// The MechanismMacro piece's pose (mechanism.tsx), apart from the kit so tests can import it without fonts.

/** The pose of the mechanism at click progress `k` (0 = rest, 1 = clicked): the rocker arm's angle (degrees),
 * the spring's squeeze (its length as a share of its rest length), and how closed the contacts are. Pure; tested. */
export function mechanismPose(k: number): { angle: number; spring: number; contact: number } {
  const c = Math.min(1, Math.max(0, k));
  const snap = c < 0.7 ? (c / 0.7) * 0.35 : 0.35 + ((c - 0.7) / 0.3) * 0.65;   // slow travel, then the snap
  return { angle: -14 + 28 * snap, spring: 1 - 0.45 * snap, contact: snap > 0.98 ? 1 : 0 };
}
