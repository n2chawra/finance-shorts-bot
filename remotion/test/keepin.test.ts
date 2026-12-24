import { describe, expect, it } from "vitest";
import { KEEP_IN_MARGIN, keepInFor, keepInShift } from "../src/flat/camera";

// 2026-12-24: map names cut at the frame's edge ('NOVA SCOTIA', 'PRUSSIA', 'SOVIET UNION') were the geography
// channel's top render failure (6 Shorts in 3 days). MapLabel and Realm names now slide in just far enough.
describe("map labels keep themselves in the frame", () => {
  it("applies to videos from 25 Dec 2026 only", () => {
    expect(keepInFor("v-20261225-11")).toBe(true);
    expect(keepInFor("L-20261230-01")).toBe(true);
    expect(keepInFor("v-20261224-11")).toBe(false);
    expect(keepInFor("v-directed-netflix")).toBe(false);
  });
  it("leaves a label that fits where it is", () => {
    expect(keepInShift(540, 900, 100, 30, 1080, 1920)).toEqual([0, 0]);
  });
  it("slides a label cut at the left or right edge just inside", () => {
    const [dx] = keepInShift(40, 900, 100, 30, 1080, 1920);
    expect(40 + dx - 100).toBe(KEEP_IN_MARGIN);
    const [dx2] = keepInShift(1060, 900, 100, 30, 1080, 1920);
    expect(1060 + dx2 + 100).toBe(1080 - KEEP_IN_MARGIN);
  });
  it("brings a label cut at the top down", () => {
    const [, dy] = keepInShift(540, 10, 100, 30, 1080, 1920);
    expect(10 + dy - 30).toBe(KEEP_IN_MARGIN);
  });
  it("leaves a label wholly off the frame alone", () => {
    expect(keepInShift(-300, 900, 100, 30, 1080, 1920)).toEqual([0, 0]);
    expect(keepInShift(540, 2100, 100, 30, 1080, 1920)).toEqual([0, 0]);
  });
  it("centres a label wider than the frame", () => {
    const [dx] = keepInShift(300, 900, 600, 30, 1080, 1920);
    expect(300 + dx).toBe(540);
  });
});
