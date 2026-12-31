import { describe, expect, it } from "vitest";
import { bend, DECK_JERSEY } from "../src/three/Crew";

// Crew piece of 2026-12-31 (Why Planes Do That): limbs keep their lengths whatever the pose asks.
const dist = (a: number[], b: number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
describe("Crew limbs", () => {
  it("keeps upper and lower lengths when the tip is in reach", () => {
    const root = [0, 0.95, 0.1] as [number, number, number];
    const tip = [0.2, 0.08, 0.12] as [number, number, number];
    const knee = bend(root, tip, 0.45, 0.45, [1, 0, 0]);
    expect(dist(root, knee)).toBeCloseTo(0.45, 3);
    expect(dist(knee, tip)).toBeCloseTo(0.45, 3);
    expect(knee[0]).toBeGreaterThan(0.1); // knees bend forward
  });
  it("stays finite when the tip is out of reach or on the root", () => {
    for (const tip of [[3, 3, 3], [0, 0.95, 0.1]] as [number, number, number][]) {
      const m = bend([0, 0.95, 0.1], tip, 0.3, 0.28, [-1, 0, 0]);
      expect(m.every(Number.isFinite)).toBe(true);
    }
  });
  it("has the seven flight-deck jersey colours", () => {
    expect(Object.keys(DECK_JERSEY).sort()).toEqual(["blue", "brown", "green", "purple", "red", "white", "yellow"]);
  });
});
