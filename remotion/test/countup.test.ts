import { describe, expect, it } from "vitest";
import { landPunch, rollK, rollText as countText } from "../src/flat/countupGeo";

// Study-rule piece `rapid-number-countup` (2026-12-17): pure functions of the frame.
describe("rollK", () => {
  it("is 0 before the start and exactly 1 on the landing word", () => {
    expect(rollK(5, 10, 34)).toBe(0);
    expect(rollK(10, 10, 34)).toBe(0);
    expect(rollK(34, 10, 34)).toBe(1);
    expect(rollK(60, 10, 34)).toBe(1);
  });
  it("runs fast first and slows into the landing", () => {
    const a = rollK(16, 10, 34), b = rollK(22, 10, 34), c = rollK(28, 10, 34);
    expect(a).toBeGreaterThan(0.5);
    expect(b - a).toBeLessThan(a);
    expect(c - b).toBeLessThan(b - a);
    expect(c).toBeLessThan(1);
  });
});

describe("landPunch", () => {
  it("punches on the landing word and settles", () => {
    expect(landPunch(33, 34)).toBe(1);
    expect(landPunch(34, 34)).toBeCloseTo(1.15);
    expect(landPunch(38, 34)).toBeGreaterThan(1);
    expect(landPunch(42, 34)).toBe(1);
  });
});

describe("the rolled figure", () => {
  it("keeps the unit and grouping and lands on params.fig unchanged", () => {
    expect(countText("4,000 km", rollK(34, 10, 34))).toBe("4,000 km");
    expect(countText("4,000 km", rollK(10, 10, 34))).toBe("0 km");
    expect(countText("330 million", 0.5)).toBe("165 million");
  });
});
