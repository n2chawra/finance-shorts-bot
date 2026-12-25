import { describe, expect, it } from "vitest";
import { seatPos, seatState } from "../src/three/studied6Geo";

// Study-rule piece tactile-foley-sync (2026-12-25): pure functions of the frame.
describe("seatState", () => {
  it("waits at its start, accelerates into the seat and touches exactly on its contact word", () => {
    expect(seatState(5, 10, 20).k).toBe(0);
    expect(seatState(10, 10, 20).k).toBe(0);
    const mid = seatState(15, 10, 20);
    expect(mid.k).toBeCloseTo(0.25);   // accelerating: under halfway at half the time
    expect(mid.since).toBe(-1);
    const hit = seatState(20, 10, 20);
    expect(hit.since).toBe(0);
    expect(hit.k).toBe(1);
    expect(hit.squash).toBeLessThan(1);
    expect(hit.ring.alpha).toBeGreaterThan(0);
    expect(hit.jolt[1]).toBeLessThan(0);
  });
  it("settles: no jolt, no ring and no squash once the contact is over", () => {
    const late = seatState(40, 10, 20);
    expect(late.k).toBe(1);
    expect(late.squash).toBe(1);
    expect(late.jolt).toEqual([0, 0, 0]);
    expect(late.ring.alpha).toBe(0);
  });
  it("snaps in on its word when it has no travel time", () => {
    expect(seatState(19, 20, 20).k).toBe(0);
    expect(seatState(20, 20, 20).k).toBe(1);
  });
});

describe("seatPos", () => {
  it("goes from its start to its seat", () => {
    expect(seatPos([0, 2, 0], [0, 0, 0], 0)).toEqual([0, 2, 0]);
    expect(seatPos([0, 2, 0], [0, 0, 0], 1)).toEqual([0, 0, 0]);
    expect(seatPos([-2, 0, 0], [0, 0, 0], 0.5)).toEqual([-1, 0, 0]);
  });
});
