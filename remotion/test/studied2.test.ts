import { describe, expect, it } from "vitest";
import { accentK, countState, ductPoints, glideY, xrayOpacity } from "../src/three/studied2Geo";

// Study-rule pieces (2026-12-09): pure functions of the frame.
describe("accentK", () => {
  it("fades in over 0.3 s from its word and back out from end", () => {
    expect(accentK(9, 10)).toBe(0);
    expect(accentK(14.5, 10)).toBeCloseTo(0.5);
    expect(accentK(19, 10)).toBe(1);
    expect(accentK(40, 10, 9, 30)).toBe(0);
  });
});

describe("ductPoints", () => {
  const path: [number, number, number][] = [[0, 0, 0], [0, 1, 0], [1, 1, 0]];
  it("keeps every particle on the duct and is deterministic", () => {
    const a = ductPoints(25, path, 20, 0.8);
    expect(a).toEqual(ductPoints(25, path, 20, 0.8));
    expect(a).toHaveLength(20);
    for (const p of a) {
      const onFirst = Math.abs(p[0]) < 1e-9 && p[1] >= -1e-9 && p[1] <= 1 + 1e-9;
      const onSecond = Math.abs(p[1] - 1) < 1e-9 && p[0] >= -1e-9 && p[0] <= 1 + 1e-9;
      expect(onFirst || onSecond).toBe(true);
    }
  });
  it("moves the particles along over time", () => {
    expect(ductPoints(0, path, 5, 0.8)).not.toEqual(ductPoints(15, path, 5, 0.8));
    expect(ductPoints(0, [[0, 0, 0]], 5, 1)).toEqual([]);
  });
});

describe("countState", () => {
  it("steps the count on each spoken word and punches to 1.2x, settling back", () => {
    expect(countState(5, [10, 30])).toEqual({ shown: 0, scale: 1 });
    expect(countState(10, [10, 30])).toEqual({ shown: 1, scale: 1.2 });
    expect(countState(20, [10, 30]).scale).toBe(1);
    expect(countState(31, [10, 30]).shown).toBe(2);
  });
});

describe("glideY", () => {
  it("moves linearly over 1.5 s", () => {
    expect(glideY(0, 0, 3)).toBe(0);
    expect(glideY(22.5, 0, 3)).toBeCloseTo(1.5);
    expect(glideY(90, 0, 3)).toBe(3);
  });
});

describe("xrayOpacity", () => {
  it("dissolves the shell from solid to 15% over 0.5 s from its word, and back from end", () => {
    expect(xrayOpacity(9, 10)).toBe(1);
    expect(xrayOpacity(25, 10)).toBeCloseTo(0.15);
    expect(xrayOpacity(17.5, 10)).toBeCloseTo(0.575);
    expect(xrayOpacity(60, 10, 15, 0.15, 40)).toBe(1);
  });
});
