import { describe, expect, it } from "vitest";
import { snapped } from "../src/three/Proc";

describe("mat() parameter snapping (tech-long-3d-material-leak)", () => {
  it("keeps typed constants exactly", () => {
    expect(snapped({ emissiveIntensity: 2.2, roughness: 0.55, opacity: 1, side: 2 })).toEqual({ emissiveIntensity: 2.2, roughness: 0.55, opacity: 1, side: 2 });
  });
  it("snaps per-frame values so a whole animation reuses a few materials", () => {
    const keys = new Set<string>();
    for (let f = 0; f < 3000; f++) keys.add(JSON.stringify(snapped({ opacity: 0.5 + 0.2 * Math.sin(f / 37), emissive: "#ff0000" })));
    expect(keys.size).toBeLessThanOrEqual(41);
  });
  it("leaves non-numbers and no extra alone", () => {
    expect(snapped(undefined)).toBeUndefined();
    expect(snapped({ emissive: "#38e1ff", transparent: true })).toEqual({ emissive: "#38e1ff", transparent: true });
  });
});
