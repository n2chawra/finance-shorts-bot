import { describe, expect, it } from "vitest";
import { cameraPose } from "../src/three/Camera3D";
import {
  arcAlpha, arcPath, detailToContext, elbowPoints, ellipsePoints, engageState, macroPassFrame, macroZoomKeys, outlineState,
  splitOpen, splitPan, veilAlpha,
} from "../src/three/studied7Geo";

// Study-rule pieces of 2026-12-26: pure functions of the frame.
describe("detailToContext", () => {
  const detail = { pos: [0, 0.3, 1] as [number, number, number], look: [0, 0.3, 0] as [number, number, number], fov: 30 };
  const context = { pos: [0, 6, 2] as [number, number, number], look: [0, 0, 0] as [number, number, number], fov: 40 };
  const keys = detailToContext(10, detail, context);
  it("holds the detail with a slow push, then hard-cuts to the high context view about 4.7 s in", () => {
    expect(cameraPose(keys, 10).pos).toEqual([0, 0.3, 1]);
    expect(cameraPose(keys, 150).pos[2]).toBeLessThan(1);
    expect(cameraPose(keys, 150).pos[2]).toBeGreaterThan(0.8);
    expect(cameraPose(keys, 151).pos).toEqual([0, 6, 2]);
    expect(cameraPose(keys, 151).fov).toBe(40);
    expect(cameraPose(keys, 260).pos[1]).toBeLessThan(6);
  });
});

describe("engageState", () => {
  it("slides into mesh on its words and spins only after contact", () => {
    expect(engageState(5, 10, 20).k).toBe(0);
    expect(engageState(15, 10, 20).k).toBeCloseTo(0.25);
    expect(engageState(19, 10, 20).angle).toBe(0);
    const hit = engageState(20, 10, 20);
    expect(hit.k).toBe(1);
    expect(hit.flash).toBe(1);
    expect(engageState(26, 10, 20).flash).toBe(0);
    const a = engageState(40, 10, 20, 0.1).angle, b = engageState(41, 10, 20, 0.1).angle;
    expect(b - a).toBeCloseTo(0.1);   // full speed after spin-up
    expect(engageState(22, 10, 20, 0.1).angle).toBeLessThan(0.1 * 2);
  });
});

describe("dashed outline", () => {
  it("draws from the top round to a full loop", () => {
    expect(ellipsePoints(1, 1, 0)).toEqual([]);
    const half = ellipsePoints(2, 1, 0.5);
    expect(half[0]![0]).toBeCloseTo(0);
    expect(half[0]![1]).toBeCloseTo(1);
    expect(half[half.length - 1]![1]).toBeCloseTo(-1);
    const full = ellipsePoints(2, 1, 1);
    expect(full[full.length - 1]![1]).toBeCloseTo(1);
  });
  it("is drawn in 0.3 s and marches after", () => {
    expect(outlineState(9, 10).alpha).toBe(0);
    expect(outlineState(19, 10).draw).toBe(1);
    expect(outlineState(30, 10).march).toBeGreaterThan(outlineState(20, 10).march);
    expect(outlineState(60, 10, 9, 60).alpha).toBe(0);
  });
});

describe("energy arcs", () => {
  it("strike from the tip along the direction, the same on every render, new every two frames", () => {
    const p = arcPath([0, 0, 0], [0, 1, 0], 1, "s", 10);
    expect(p[0]).toEqual([0, 0, 0]);
    expect(p[p.length - 1]![1]).toBeCloseTo(1);
    expect(arcPath([0, 0, 0], [0, 1, 0], 1, "s", 10)).toEqual(p);
    expect(arcPath([0, 0, 0], [0, 1, 0], 1, "s", 11)).toEqual(p);
    expect(arcPath([0, 0, 0], [0, 1, 0], 1, "s", 12)).not.toEqual(p);
  });
  it("are off before their word and flicker after it", () => {
    expect(arcAlpha(4, 5, "s")).toBe(0);
    const lit = Array.from({ length: 40 }, (_, i) => arcAlpha(10 + i, 5, "s"));
    expect(Math.max(...lit)).toBeGreaterThan(0.7);
    expect(Math.min(...lit)).toBeLessThan(0.3);
  });
});

describe("macro zoom-through", () => {
  it("accelerates to the tissue layer, passes it on its frame and brakes near the target", () => {
    const keys = macroZoomKeys(0, [0, 0, 10], [0, 0, 0], [0, 0, 3], 20);
    expect(macroPassFrame(0, 20)).toBe(15);
    expect(cameraPose(keys, 15).pos).toEqual([0, 0, 3]);
    expect(cameraPose(keys, 20).pos[2]).toBeCloseTo(0.8);
    expect(cameraPose(keys, 20).fov).toBe(22);
    const early = 10 - cameraPose(keys, 4).pos[2], late = cameraPose(keys, 10).pos[2] - cameraPose(keys, 14).pos[2];
    expect(late).toBeGreaterThan(early);
    expect(veilAlpha(15, 15)).toBe(1);
    expect(veilAlpha(25, 15)).toBe(0);
  });
});

describe("split section", () => {
  it("pans both cameras by the same x", () => {
    const p = { pos: [0, 5, 5] as [number, number, number], look: [0, 0, 0] as [number, number, number], fov: 35 };
    const s = splitPan(0, 60, 3, p, { ...p, pos: [0, -2, 6] });
    expect(cameraPose(s.top, 60).pos[0]).toBe(3);
    expect(cameraPose(s.bottom, 60).pos[0]).toBe(3);
    expect(cameraPose(s.top, 30).pos[0]).toBeCloseTo(cameraPose(s.bottom, 30).pos[0]);
    expect(splitOpen(9, 10)).toBe(0);
    expect(splitOpen(22, 10)).toBe(1);
  });
});

describe("HUD leader", () => {
  it("draws point, elbow, panel in order", () => {
    expect(elbowPoints([0, 0, 0], [1, 0, 0], [1, 1, 0], 0)).toEqual([]);
    expect(elbowPoints([0, 0, 0], [1, 0, 0], [1, 1, 0], 0.25)).toEqual([[0, 0, 0], [0.5, 0, 0]]);
    expect(elbowPoints([0, 0, 0], [1, 0, 0], [1, 1, 0], 1)).toEqual([[0, 0, 0], [1, 0, 0], [1, 1, 0]]);
  });
});
