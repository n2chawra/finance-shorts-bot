import { describe, expect, it } from "vitest";
import { chamberParticles, problemFixState, stackOffset } from "../src/three/studiedGeo";
import { mechanismPose } from "../src/flat/mechanismGeo";

// Study-rule pieces (owner-approved build, 2026-12-08): poses are pure functions of the frame.
describe("stackOffset", () => {
  it("hovers each layer higher than the one below until its word, then lands in place", () => {
    expect(stackOffset(0, 0, 30, 0.7)).toBeCloseTo(0.7);
    expect(stackOffset(2, 0, 30, 0.7)).toBeCloseTo(2.1);
    expect(stackOffset(2, 36, 30, 0.7)).toBeLessThan(2.1);
    expect(stackOffset(2, 60, 30, 0.7)).toBeCloseTo(0);
  });
});

describe("chamberParticles", () => {
  it("keeps every particle inside the cavity and is deterministic", () => {
    const size: [number, number, number] = [3, 0.5, 2];
    const a = chamberParticles(40, 120, size, 0.6);
    expect(a).toEqual(chamberParticles(40, 120, size, 0.6));
    expect(a.liquid.length + a.vapour.length).toBe(120);
    for (const p of [...a.liquid, ...a.vapour]) {
      expect(Math.abs(p[0])).toBeLessThanOrEqual(1.5);
      expect(Math.abs(p[1])).toBeLessThanOrEqual(0.25);
      expect(Math.abs(p[2])).toBeLessThanOrEqual(1);
    }
  });
  it("moves the particles round the loop over time", () => {
    const size: [number, number, number] = [3, 0.5, 2];
    expect(chamberParticles(0, 50, size, 0.6)).not.toEqual(chamberParticles(30, 50, size, 0.6));
  });
});

describe("problemFixState", () => {
  it("is calm before the failure, shakes red while failing and ends on the fixed model", () => {
    expect(problemFixState(0, 10, 40)).toEqual({ shake: 0, red: 0, morph: 0, pop: 0 });
    const failing = problemFixState(20, 10, 40);
    expect(failing.red).toBe(1);
    expect(Math.abs(failing.shake)).toBeGreaterThan(0);
    expect(problemFixState(40 + 18, 10, 40).morph).toBeCloseTo(1);
    expect(problemFixState(120, 10, 40)).toEqual({ shake: 0, red: 0, morph: 1, pop: 0 });
  });
});

describe("mechanismPose", () => {
  it("rotates the arm, squeezes the spring and closes the contact only at the end of the click", () => {
    const rest = mechanismPose(0), mid = mechanismPose(0.5), done = mechanismPose(1);
    expect(rest.angle).toBeLessThan(mid.angle);
    expect(mid.angle).toBeLessThan(done.angle);
    expect(done.spring).toBeLessThan(rest.spring);
    expect(rest.contact).toBe(0);
    expect(mid.contact).toBe(0);
    expect(done.contact).toBe(1);
  });
});
