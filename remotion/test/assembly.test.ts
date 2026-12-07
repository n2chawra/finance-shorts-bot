import { describe, expect, it } from "vitest";
import { explodedOffset, flyInPose, heapPoses } from "../src/three/Assembly";
import { cueLevel, elastic } from "../src/three/Metaphor";

// Study-rule pieces (2026-12-04): poses are pure functions of the frame.
describe("explodedOffset", () => {
  it("moves a part straight out along its main axis, linearly", () => {
    expect(explodedOffset([0.2, -1, 0.1], 2, 0.5)).toEqual([0, -1, 0]);
    expect(explodedOffset([0.2, -1, 0.1], 2, 1)).toEqual([0, -2, 0]);
    const r = explodedOffset([3, 4, 0], 5, 1, true);
    expect(r[0]).toBeCloseTo(3);
    expect(r[1]).toBeCloseTo(4);
  });
});

describe("flyInPose", () => {
  it("starts away, lands in place and pops once", () => {
    expect(flyInPose(0, 10, 8, [0, 5, 0]).seen).toBe(false);
    expect(flyInPose(10, 10, 8, [0, 5, 0]).off[1]).toBeCloseTo(5);
    const landed = flyInPose(18, 10, 8, [0, 5, 0]);
    expect(landed.off[1]).toBeCloseTo(0);
    expect(flyInPose(22, 10, 8, [0, 5, 0]).pop).toBeGreaterThan(0.5);
    expect(flyInPose(40, 10, 8, [0, 5, 0]).pop).toBe(0);
  });
});

describe("heapPoses", () => {
  const tower = Array.from({ length: 8 }, (_, i) => ({ at: [0, 0.25 + i * 0.5, 0] as [number, number, number], size: [0.5, 0.5, 0.5] as [number, number, number] }));
  const o = { start: 0, fps: 30, floor: 0 };
  it("holds before the collapse and is the same for the same frame", () => {
    expect(heapPoses(tower, 0, o).map((p) => p.pos)).toEqual(tower.map((p) => p.at));
    expect(heapPoses(tower, 37, o)).toEqual(heapPoses(tower, 37, o));
  });
  it("settles every piece on or above the floor, lying flat", () => {
    for (const p of heapPoses(tower, 400, o)) {
      expect(p.pos[1]).toBeGreaterThanOrEqual(0.2);
      expect(p.pos[1]).toBeLessThan(4);
      expect(Math.abs(Math.sin(p.rot[0] * 2)) + Math.abs(Math.sin(p.rot[2] * 2))).toBeCloseTo(0);
    }
    expect(Math.max(...heapPoses(tower, 400, o).map((p) => p.pos[1]))).toBeLessThan(3.5);
  });
});

describe("cues and springs", () => {
  it("eases the level to each cue in turn", () => {
    const c = [{ f: 10, k: 1 }, { f: 40, k: 0.3 }];
    expect(cueLevel(c, 0)).toBe(0);
    expect(cueLevel(c, 30)).toBeCloseTo(1);
    expect(cueLevel(c, 60)).toBeCloseTo(0.3);
  });
  it("bounces and dies away", () => {
    expect(elastic(5, 10, 30)).toBe(0);
    expect(elastic(10, 10, 30)).toBe(1);
    expect(Math.abs(elastic(100, 10, 30))).toBeLessThan(0.01);
  });
});
