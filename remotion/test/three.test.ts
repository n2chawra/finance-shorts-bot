import { describe, expect, it } from "vitest";
import { cameraPose, moves } from "../src/three/Camera3D";
import { zoomProgress } from "../src/three/ScaleZoom";

describe("cameraPose", () => {
  const keys = [...moves.pushIn(0, 30, [0, 0, 0], [0, 0, 1], 10, 4)];
  it("holds before the first key and after the last", () => {
    expect(cameraPose(keys, -5).pos[2]).toBeCloseTo(10);
    expect(cameraPose(keys, 99).pos[2]).toBeCloseTo(4);
  });
  it("eases between keys and is deterministic", () => {
    const mid = cameraPose(keys, 15).pos[2];
    expect(mid).toBeCloseTo(7);
    expect(cameraPose(keys, 15)).toEqual(cameraPose(keys, 15));
  });
  it("orbits on a circle around the look-at point", () => {
    const o = moves.orbit(0, 60, [1, 0, 1], 5, 2, 0, Math.PI / 2);
    for (const f of [0, 13, 30, 47, 60]) {
      const p = cameraPose(o, f);
      expect(Math.hypot(p.pos[0] - 1, p.pos[2] - 1)).toBeCloseTo(5);
      expect(p.pos[1]).toBeCloseTo(2);
    }
  });
});

describe("zoomProgress", () => {
  it("reaches each level at its frame and holds at the ends", () => {
    const at = [10, 40, 70];
    expect(zoomProgress(at, 0)).toBe(0);
    expect(zoomProgress(at, 40)).toBeCloseTo(1);
    expect(zoomProgress(at, 55)).toBeCloseTo(1.5);
    expect(zoomProgress(at, 200)).toBe(2);
  });
});

import { direct, PARK_AFTER, wordCamera } from "../src/three/Director";

describe("direct (word-timed camera)", () => {
  const ev = { chip: 30, dive: 60, a: 100, b: 110, c: 120 };
  const keys = direct(ev, [
    { at: 0, move: "hold", pos: [0, 2, 9], look: [0, 0, 0] },
    { at: "chip", move: "push", look: [0, 0, 0], dir: [0, 0, 1], to: 4, dur: 20 },
    { at: "dive", move: "dive", look: [0, 0, 0], dir: [0, 0, 1], to: 0.5, dur: 27 },
    { at: ["a", "b", "c"], move: "cuts", poses: [{ pos: [1, 1, 1], look: [0, 0, 0] }, { pos: [2, 2, 2], look: [0, 0, 0] }, { pos: [3, 3, 3], look: [0, 0, 0] }] },
  ]);
  it("holds until the word, then moves", () => {
    expect(cameraPose(keys, 29).pos).toEqual([0, 2, 9]);
    expect(cameraPose(keys, 50).pos[2]).toBeCloseTo(4);
    expect(cameraPose(keys, 87).pos[2]).toBeCloseTo(0.5);
  });
  it("cuts exactly on each listed word", () => {
    expect(cameraPose(keys, 109).pos).toEqual([1, 1, 1]);
    expect(cameraPose(keys, 110).pos).toEqual([2, 2, 2]);
    expect(cameraPose(keys, 120).pos).toEqual([3, 3, 3]);
  });
  it("names a missing word", () => {
    expect(() => direct(ev, [{ at: "nope", move: "cut", pos: [0, 0, 0], look: [0, 0, 1] }])).toThrow(/nope/);
  });
});

describe("direct: no jerk into a move that starts elsewhere", () => {
  const ev = { up: 35, round: 100 };
  const keys = direct(ev, [
    { at: 0, move: "push", look: [0, 0, 0], dir: [0, 0, 1], from: 10, to: 6, dur: 30 },
    { at: "up", move: "crane", look: [0, 1, 0], base: [4, 0, 4], from: 1, to: 5, dur: 30 },
    { at: "round", move: "orbit", center: [0, 0, 0], radius: 6, height: 2, from: 0, to: 1, dur: 30 },
  ]);
  it("cuts to a crane that starts a few frames after the last move ends", () => {
    expect(cameraPose(keys, 33).pos).toEqual([0, 0, 6]);           // holds, no swing across the gap
    expect(keys.find((k) => k.f === 35)!.cut).toBe(true);           // no motion blur on the jump
    expect(cameraPose(keys, 36).pos[0]).toBeCloseTo(4);
  });
  it("keeps the glide when there is time to travel", () => {
    const orbitStart = keys.find((k) => k.f === 100)!;
    expect(orbitStart.cut).toBeFalsy();
  });
});


describe("wordCamera (moves on its word, then parks)", () => {
  const anchors = { box: { look: [0, 0, 0] as [number, number, number], dir: [0, 0, 1] as [number, number, number], d: 10 } };
  const keys = wordCamera({ gears: 60, turn: 150 }, [{ sec: 0, size: "medium" }, { at: "gears", size: "close" }, { at: "turn", size: "medium", move: "orbit" }], anchors);
  it("holds still between words", () => {
    const a = cameraPose(keys, 5), b = cameraPose(keys, 55);
    expect(a.pos).toEqual(b.pos);
    const c = cameraPose(keys, 60 + PARK_AFTER + 2), d = cameraPose(keys, 140);
    expect(c.pos).toEqual(d.pos);
  });
  it("arrives at the new size within PARK_AFTER frames of the word", () => {
    expect(cameraPose(keys, 60 + PARK_AFTER).pos[2]).toBeCloseTo(5);
    expect(cameraPose(keys, 30).pos[2]).toBeCloseTo(10);
  });
  it("an orbit turns a little round the same anchor and parks", () => {
    const p = cameraPose(keys, 150 + PARK_AFTER + 30).pos;
    expect(Math.hypot(p[0], p[2])).toBeCloseTo(10);
    expect(p[0]).not.toBeCloseTo(0);
  });
});
