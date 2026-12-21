import { describe, expect, it } from "vitest";
import { explodeK, explodeSlot, failureState, fragmentAt, insideParticles, lidAngle } from "../src/three/studied5Geo";

// Study-rule pieces (2026-12-21): pure functions of the frame.
describe("explodeK", () => {
  it("slides out over half a second from its word and folds back", () => {
    expect(explodeK(9, 10)).toBe(0);
    expect(explodeK(25, 10)).toBe(1);
    expect(explodeK(17, 10)).toBeGreaterThan(0.5);
    expect(explodeK(60, 10, 15, 40)).toBe(0);
  });
});

describe("explodeSlot", () => {
  it("spreads the parts evenly about the middle along one axis", () => {
    expect(explodeSlot(0, 3, 1, "y")).toEqual([0, -1, 0]);
    expect(explodeSlot(1, 3, 1, "y")[1]).toBeCloseTo(0);
    expect(explodeSlot(2, 3, 1, "x")).toEqual([1, 0, 0]);
    expect(explodeSlot(0, 1, 2, "z")).toEqual([0, 0, 2]);
  });
});

describe("failureState", () => {
  it("lands the striker on the word, then shakes, flashes and clears the dust", () => {
    expect(failureState(0, 20).strike).toBe(0);
    expect(failureState(15, 20).since).toBe(-1);
    const hit = failureState(20, 20);
    expect(hit.strike).toBe(1);
    expect(hit.flash).toBe(1);
    expect(failureState(30, 20).dust.alpha).toBeGreaterThan(0);
    const late = failureState(90, 20);
    expect(late.dust.alpha).toBe(0);
    expect(late.shake).toEqual([0, 0, 0]);
  });
});

describe("fragmentAt", () => {
  it("flies with gravity and stops on the floor", () => {
    expect(fragmentAt(0, [0.05, 0.05, 0]).pos).toEqual([0, 0, 0]);
    const rest = fragmentAt(500, [0.05, 0.05, 0], 0.012, -1);
    expect(rest.pos[1]).toBeCloseTo(-1);
    expect(fragmentAt(600, [0.05, 0.05, 0], 0.012, -1)).toEqual(rest);
  });
});

describe("lidAngle", () => {
  it("opens on the word, snaps past open, and settles", () => {
    expect(lidAngle(9, 10)).toBe(0);
    const peak = Math.max(...[14, 16, 18, 20].map((f) => lidAngle(f, 10, 1.9, 12)));
    expect(peak).toBeGreaterThan(1.9);
    expect(lidAngle(40, 10, 1.9, 12)).toBeCloseTo(1.9);
  });
});

describe("insideParticles", () => {
  it("is deterministic, stays inside the box and moves", () => {
    const a = insideParticles(10, 20, [2, 1, 1.4]);
    expect(a).toEqual(insideParticles(10, 20, [2, 1, 1.4]));
    expect(a.every(([x, y, z]) => Math.abs(x) <= 1 && Math.abs(y) <= 0.5 && Math.abs(z) <= 0.7)).toBe(true);
    expect(insideParticles(30, 20, [2, 1, 1.4])).not.toEqual(a);
  });
});
