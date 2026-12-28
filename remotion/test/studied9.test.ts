import { describe, expect, it } from "vitest";
import { swapState } from "../src/three/studied8Geo";

// Study-rule piece of 2026-12-28 (Studied11.tsx): a pure function of the frame.
describe("ShellSwap", () => {
  it("swaps the variant at the peak of the white flash", () => {
    expect(swapState(9, 10)).toEqual({ to: false, white: 0, spark: 0 });
    expect(swapState(13, 10).to).toBe(false);
    expect(swapState(14, 10).to).toBe(true);
    expect(swapState(14, 10).white).toBeCloseTo(1);
    expect(swapState(12, 10).white).toBeCloseTo(0.5);
    expect(swapState(19, 10).white).toBe(0);
  });
  it("lets the sparks fly for twice the flash and stays on the new variant", () => {
    expect(swapState(18, 10).spark).toBeCloseTo(0.5);
    expect(swapState(26, 10).spark).toBe(1);
    expect(swapState(200, 10).to).toBe(true);
  });
});
