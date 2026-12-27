import { describe, expect, it } from "vitest";
import { cameraPose } from "../src/three/Camera3D";
import {
  accentMix, arrowDraw, barrierPhase, blackoutState, buildStep, chainAt, chainOrbitKeys, cloneState, dayAlpha, drillState, failFlipState,
  flowParam, gridSlots, gridState, housingAlpha, insetState, mythState, punchScale, radialSlots, scaleDownKeys, sketchMix, sloshAngle,
  slowTime, sprocketOffset, topDownKeys, xrayState,
} from "../src/three/studied8Geo";

// Study-rule pieces of 2026-12-27: pure functions of the frame.
describe("How Tech pieces", () => {
  it("flips the vehicle over on its word and shakes when it lands", () => {
    expect(failFlipState(9, 10).pitch).toBe(0);
    expect(failFlipState(34, 10).pitch).toBeCloseTo(Math.PI);
    expect(failFlipState(22, 10).lift).toBeGreaterThan(0.5);
    expect(failFlipState(34, 10).lift).toBeCloseTo(0);
    expect(failFlipState(14, 10).red).toBe(1);
    expect(Math.abs(failFlipState(35, 10).shake)).toBeGreaterThan(0);
    expect(failFlipState(30, 10, 24, "roll").pitch).toBe(0);
    expect(failFlipState(30, 10, 24, "roll").roll).toBeGreaterThan(1);
  });
  it("drops each part in on its word, failing red before it and flashing green after", () => {
    expect(buildStep(19, 20).seen).toBe(false);
    expect(buildStep(32, 20).k).toBeCloseTo(1);
    expect(buildStep(10, 20, 5).fail).toBe(1);
    expect(buildStep(4, 20, 5).fail).toBe(0);
    expect(buildStep(32, 20, 5).ok).toBe(1);
    expect(buildStep(50, 20, 5).ok).toBe(0);
    expect(buildStep(32, 20).ok).toBe(0);
  });
  it("scales the render inset in and out", () => {
    expect(insetState(9, 10)).toBe(0);
    expect(insetState(18, 10)).toBeCloseTo(1);
    expect(insetState(70, 10, 60)).toBe(0);
    expect(insetState(62, 10, 60)).toBeGreaterThan(0);
  });
  it("clears the housing and films it from straight above", () => {
    expect(housingAlpha(0, 10)).toBe(1);
    expect(housingAlpha(30, 10)).toBeCloseTo(0.18);
    const k = topDownKeys(0, [1, 0, 2], 6);
    const p = cameraPose(k, 0);
    expect(p.pos[0]).toBe(1);
    expect(p.pos[1]).toBe(6);
    expect(Math.abs(p.pos[2] - 2)).toBeLessThan(0.3);
    expect(cameraPose(k, 120).pos[1]).toBeLessThan(6);
  });
  it("holds the new part red, then blends it back", () => {
    expect(accentMix(5, 10)).toBe(-1);
    expect(accentMix(10, 10)).toBe(1);
    expect(accentMix(55, 10)).toBe(1);
    expect(accentMix(65, 10)).toBeCloseTo(0.5);
    expect(accentMix(80, 10)).toBe(0);
  });
  it("slows the mechanism to 0.4x and orbits 45 degrees", () => {
    expect(slowTime(10, 20)).toBe(10);
    expect(slowTime(30, 20)).toBeCloseTo(24);
    const k = chainOrbitKeys(0, 90, [0, 0, 0], 4, 1, 0, 45);
    const a = cameraPose(k, 0).pos, b = cameraPose(k, 90).pos;
    const ang = (p: number[]) => Math.atan2(p[0]!, p[2]!) * 180 / Math.PI;
    expect(ang(a)).toBeCloseTo(0);
    expect(ang(b)).toBeCloseTo(45, 0);
    expect(Math.hypot(b[0], b[2])).toBeCloseTo(4);
    expect(chainAt(0, 10, 5).seg).toBe(-1);
    expect(chainAt(14, 10, 5)).toEqual({ seg: 0, k: 0.5, done: false });
    expect(chainAt(60, 10, 5).done).toBe(true);
  });
  it("fans copies out along the arc one after another", () => {
    const s = radialSlots(5, 2, -60, 60);
    expect(s).toHaveLength(5);
    expect(s[2]!.at[0]).toBeCloseTo(0);
    expect(s[2]!.at[2]).toBeCloseTo(2);
    expect(Math.hypot(s[0]!.at[0], s[0]!.at[2])).toBeCloseTo(2);
    expect(cloneState(0, 10, 0).seen).toBe(true);
    expect(cloneState(12, 10, 1).seen).toBe(true);
    expect(cloneState(12, 10, 2).seen).toBe(false);
    expect(cloneState(30, 10, 2).k).toBeCloseTo(1);
  });
});

describe("Kaise Chalta Hai pieces", () => {
  it("crosses the myth and ticks the fact on their words", () => {
    expect(mythState(5, 10, 30).cross).toBe(0);
    expect(mythState(18, 10, 30).cross).toBeCloseTo(1);
    expect(mythState(25, 10, 30).tick).toBe(0);
    expect(mythState(40, 10, 30).tick).toBeCloseTo(1);
    expect(drillState(24, 10).down).toBeCloseTo(1);
    expect(drillState(30, 10).judder).not.toBe(0);
  });
  it("cuts closer at every stop", () => {
    const keys = scaleDownKeys([{ t: 0, look: [0, 0, 0], dist: 20 }, { t: 40, look: [1, 0, 0], dist: 6 }, { t: 80, look: [1, 0.2, 0], dist: 9 }]);
    const d = (f: number) => { const p = cameraPose(keys, f); return Math.hypot(p.pos[0] - p.look[0], p.pos[1] - p.look[1], p.pos[2] - p.look[2]); };
    expect(d(0)).toBeCloseTo(20);
    expect(d(39)).toBeLessThan(20);
    expect(d(40)).toBeCloseTo(6);
    expect(d(80)).toBeCloseTo(3.6);   // a stop not closer than the last is clamped to 60% of it
  });
  it("punches the zoom and runs the sprockets", () => {
    expect(punchScale(9, 10)).toBe(1);
    expect(punchScale(15, 10)).toBeCloseTo(1.16);
    expect(punchScale(40, 10)).toBeCloseTo(1.08);
    expect(sprocketOffset(0, 96)).toBe(0);
    expect(sprocketOffset(40, 96)).toBe(24);
  });
  it("lays a centred grid and lifts only the winner", () => {
    const g = gridSlots(6, 3, 1);
    expect(g[0]).toEqual([-1, 0.5, 0]);
    expect(g[5]).toEqual([1, -0.5, 0]);
    expect(gridState(60, 0, 2, 2, 40).win).toBeCloseTo(1);
    expect(gridState(60, 0, 1, 2, 40).win).toBe(0);
    expect(gridState(60, 0, 1, 2, 40).dim).toBeCloseTo(0.6);
    expect(gridState(30, 0, 1, 2, 40).dim).toBe(0);
  });
  it("walks the stages step, fail, fix", () => {
    const st = [{ step: 0, fail: 20, fix: 40 }, { step: 60, fail: 80, fix: 100 }];
    expect(barrierPhase(-1, st).phase).toBe("before");
    expect(barrierPhase(10, st)).toEqual({ i: 0, phase: "step", since: 10 });
    expect(barrierPhase(25, st).phase).toBe("fail");
    expect(barrierPhase(50, st).phase).toBe("fix");
    expect(barrierPhase(85, st)).toEqual({ i: 1, phase: "fail", since: 5 });
  });
  it("sloshes forward on the stop and rings down", () => {
    expect(sloshAngle(9, 10)).toBe(0);
    expect(sloshAngle(16, 10)).toBeGreaterThan(0.25);
    expect(Math.abs(sloshAngle(200, 10))).toBeLessThan(0.1);
    expect(Math.min(...Array.from({ length: 40 }, (_, i) => sloshAngle(20 + i, 10)))).toBeLessThan(0);   // it swings back
  });
});

describe("Body Opened Up pieces", () => {
  it("streams particles along the path in 3 s, evenly spaced, cycling", () => {
    expect(flowParam(5, 10, 0, 10)).toBe(-1);
    expect(flowParam(55, 10, 0, 10)).toBeCloseTo(0.5);
    expect(flowParam(50, 10, 5, 10)).toBe(-1);
    expect(flowParam(100, 10, 0, 10)).toBeCloseTo(0);
    expect(flowParam(110, 10, 5, 10)).toBeCloseTo(0.6111, 3);
  });
  it("snaps to line art in 3 frames and back", () => {
    expect(sketchMix(9, 10)).toBe(0);
    expect(sketchMix(13, 10)).toBe(1);
    expect(sketchMix(41, 10, 40)).toBeCloseTo(2 / 3);
    expect(sketchMix(50, 10, 40)).toBe(0);
  });
  it("fades the skin while the bone scales up", () => {
    expect(xrayState(0, 10).skin).toBe(1);
    expect(xrayState(0, 10).scale).toBeCloseTo(0.9);
    expect(xrayState(40, 10).skin).toBeCloseTo(0);
    expect(xrayState(40, 10).scale).toBeCloseTo(1);
    expect(xrayState(40, 10).glow).toBeCloseTo(1);
  });
  it("shows the day marker in full on the cut for 1.2 s at 80%", () => {
    expect(dayAlpha(9, 10)).toBe(0);
    expect(dayAlpha(10, 10)).toBe(0.8);
    expect(dayAlpha(45, 10)).toBe(0.8);
    expect(dayAlpha(50, 10)).toBe(0);
  });
  it("draws the arrow left to right, then the head", () => {
    expect(arrowDraw(5, 10).shaft).toBe(0);
    expect(arrowDraw(15, 10).head).toBe(0);
    expect(arrowDraw(20, 10).shaft).toBeCloseTo(1);
    expect(arrowDraw(30, 10).head).toBeCloseTo(1);
  });
  it("closes the vignette in 15 frames and wakes in 4", () => {
    expect(blackoutState(0, 10).hole).toBe(120);
    expect(blackoutState(25, 10).hole).toBeCloseTo(8);
    expect(blackoutState(25, 10).blur).toBeCloseTo(10);
    expect(blackoutState(34, 10, 15, 30).hole).toBe(120);
  });
});
