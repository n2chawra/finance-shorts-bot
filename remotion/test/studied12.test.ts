import { describe, expect, it } from "vitest";
import { failFixState } from "../src/three/studied12Geo";

// Study-rule piece of 2026-12-30: pure functions of the frame.
describe("FailThenFix", () => {
  it("shows the failure before anything is fixed", () => {
    expect(failFixState(9, 10, 40).failing).toBe(false);
    expect(failFixState(30, 10, 40).failing).toBe(true);
    expect(failFixState(30, 10, 40).red).toBeGreaterThan(0);
    expect(failFixState(30, 10, 40).part).toBe(0);
  });
  it("holds the fix back until the failure has played its 2.5 s", () => {
    expect(failFixState(0, 10, 40).fixFrame).toBe(85);
    expect(failFixState(60, 10, 40).seen).toBe(false);
    expect(failFixState(0, 10, 200).fixFrame).toBe(200);
  });
  it("grows the part in, clears the red and flashes green", () => {
    expect(failFixState(97, 10, 40).part).toBeCloseTo(1);
    expect(failFixState(95, 10, 40).red).toBe(0);
    expect(failFixState(95, 10, 40).failing).toBe(false);
    expect(failFixState(98, 10, 40).ok).toBeGreaterThan(0.9);
    expect(failFixState(130, 10, 40).ok).toBe(0);
  });
});
