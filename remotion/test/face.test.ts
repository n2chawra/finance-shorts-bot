import { describe, expect, it } from "vitest";
import { bustDots, bustSkin, faceRelief } from "../src/three/Face3D";

// Bust3D (owner, 2026-11-29, on v-20261129-22: "The face animation is very bad"): a face, not an egg with a cone.
describe("the sculpted face", () => {
  it("has a nose in front of its eye sockets and lips", () => {
    expect(faceRelief(0, -0.2)).toBeGreaterThan(0.18); // nose tip
    expect(faceRelief(0.34, 0.11)).toBeLessThan(-0.05); // eye socket
    expect(faceRelief(0, -0.48)).toBeGreaterThan(faceRelief(0.3, -0.48)); // lips stand out from the cheek
  });
  it("puts the nose tip nearest the viewer and the face's edge farthest", () => {
    const tip = bustSkin(0, -0.2)!, cheek = bustSkin(0.55, -0.1)!;
    expect(tip[2]).toBeGreaterThan(cheek[2] + 0.15);
  });
  it("lays dots on the skin, nearest (depth 0) at the nose, same seed same dots", () => {
    const a = bustDots(0.06, "t"), b = bustDots(0.06, "t");
    expect(a.length).toBeGreaterThan(200);
    expect(a).toEqual(b);
    const nearest = a.reduce((m, d) => (d.depth < m.depth ? d : m));
    expect(Math.abs(nearest.p[0])).toBeLessThan(0.08);
    expect(nearest.p[1]).toBeLessThan(0);
    for (const d of a) expect(d.depth).toBeGreaterThanOrEqual(0);
  });
});
