import { describe, expect, it } from "vitest";
import { cameraPose } from "../src/three/Camera3D";
import { depthZoom, dimensionState, dropY, escalation, greenK, sectionBlocks, threatPan, threatState } from "../src/three/studied3Geo";

// Study-rule pieces (2026-12-11): pure functions of the frame.
describe("greenK", () => {
  it("tints for 1.5 s from its word, then lets go", () => {
    expect(greenK(9, 10)).toBe(0);
    expect(greenK(16, 10)).toBe(1);
    expect(greenK(40, 10)).toBe(1);
    expect(greenK(55, 10)).toBe(0);
    expect(greenK(52, 10)).toBeCloseTo(0.5);
  });
});

describe("dropY", () => {
  it("hangs unseen, falls on its word, bounces once and rests", () => {
    expect(dropY(5, 10, 3)).toEqual({ y: 3, shown: false, landed: 0 });
    const mid = dropY(16, 10, 3);
    expect(mid.shown).toBe(true);
    expect(mid.y).toBeGreaterThan(0);
    expect(mid.y).toBeLessThan(3);
    expect(dropY(26, 10, 3).y).toBeGreaterThan(0);
    expect(dropY(40, 10, 3).y).toBe(0);
  });
});

describe("threatState", () => {
  it("travels to impact, then flashes and goes", () => {
    expect(threatState(5, 10).on).toBe(false);
    expect(threatState(20, 10).on).toBe(true);
    expect(threatState(34, 10)).toEqual({ t: 1, flash: 1, on: false });
    expect(threatState(46, 10).flash).toBe(0);
  });
});

describe("escalation", () => {
  it("alternates threat and upgrade every 3 s", () => {
    expect(escalation(0, 2)).toEqual([{ at: 0, fixAt: 90 }, { at: 180, fixAt: 270 }]);
    expect(escalation(0, 0)).toEqual([]);
  });
});

describe("dimensionState", () => {
  it("draws from the middle, pops the arrows past full and settles", () => {
    expect(dimensionState(10, 10).draw).toBe(0);
    expect(dimensionState(18, 10).draw).toBe(1);
    expect(dimensionState(19, 10).pop).toBeCloseTo(1.25);
    expect(dimensionState(24, 10).pop).toBe(1);
    expect(dimensionState(40, 10, 30).alpha).toBe(0);
  });
});

describe("sectionBlocks", () => {
  it("fills the ground with no pit and carves the pit out of the cut face", () => {
    const solid = sectionBlocks(8, 3, [1, 4]);
    expect(solid).toHaveLength(2);
    const vol = (bs: ReturnType<typeof sectionBlocks>) => bs.reduce((a, b) => a + b.size[0] * b.size[1] * b.size[2], 0);
    expect(vol(solid)).toBeCloseTo(8 * 4 * 3);
    const dug = sectionBlocks(8, 3, [1, 4], [-2, 2, -0.5, -2.5], 1);
    expect(vol(dug)).toBeCloseTo(8 * 4 * 3 - 4 * 2 * 1);
    for (const b of dug) expect(b.pos[2] + b.size[2] / 2).toBeLessThanOrEqual(1e-9);
  });
});

describe("depthZoom", () => {
  it("parks on each stop and glides to the next on its word", () => {
    const keys = depthZoom([{ f: 0, look: [0, 0, 0], d: 10 }, { f: 30, look: [0, -3, 0], d: 4 }], [0, 0, 1]);
    expect(cameraPose(keys, 29).pos).toEqual([0, 0, 10]);
    const end = cameraPose(keys, 60);
    expect(end.look).toEqual([0, -3, 0]);
    expect(end.pos[2]).toBeCloseTo(4);
  });
});

describe("threatPan", () => {
  it("pans up to the threat, then back down to the response", () => {
    const keys = threatPan(20, 60, [0, -3, 0], [0, 4, 0], 10, [0, 0, 1]);
    expect(cameraPose(keys, 10).look).toEqual([0, -3, 0]);
    expect(cameraPose(keys, 50).look).toEqual([0, 4, 0]);
    expect(cameraPose(keys, 90).look).toEqual([0, -3, 0]);
    expect(cameraPose(keys, 50).pos[1]).toBeCloseTo(4);
  });
});
