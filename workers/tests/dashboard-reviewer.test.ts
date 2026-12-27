import assert from "node:assert/strict";
import test from "node:test";

import * as rv from "../../apps/dashboard/src/lib/reviewer.ts";

const topic = (feedId: string, score: number, verdict: string | null, videoId: string | null = `v-${feedId}`) =>
  ({ feedId, title: feedId, score, why: "w", day: "2026-12-26", videoId, verdict, plays: null, was: null });
const report = (log: ReturnType<typeof topic>[], over: object = {}) =>
  rv.reviewerOf({ writtenAt: "x", phase: "steady", judged: 20, passed: 5, reviewer: { choice: 3, open: [], log }, ...over })!;
const many = (n: number, score: number, verdict: string, tag: string) => Array.from({ length: n }, (_, i) => topic(`${tag}${i}`, score, verdict));

test("reviewerOf: null without a reviewer block, as on a channel with no Reel judge", () => {
  assert.equal(rv.reviewerOf(undefined), null);
  assert.equal(rv.reviewerOf({ writtenAt: "x", judged: 1, passed: 0, reviewer: null }), null);
});

test("outcome: only judged Reels count, and few of them is too early", () => {
  const o = rv.outcome(report([topic("a", 9, "breakout"), topic("b", 7, "stuck"), topic("c", 5, "waiting"), topic("d", 8, null, null)]));
  assert.deepEqual(o.bands.map((b) => [b.made, b.judged, b.passed]), [[2, 2, 1], [1, 0, 0], [0, 0, 0]]);
  assert.deepEqual([o.before, o.verdict], [{ judged: 18, passed: 4 }, "early"]);
});

test("outcome: says works or no better once there are enough", () => {
  assert.equal(rv.outcome(report(many(8, 8, "moving", "h"), { judged: 20, passed: 10 })).verdict, "works");
  assert.equal(rv.outcome(report(many(8, 8, "stuck", "h"), { judged: 20, passed: 4 })).verdict, "no better");
});

test("swapped and isLate", () => {
  const open = [[1, 5], [2, 1], [3, 2], [4, 3], [null, null]].map(([place, placeWithout], i) => ({ feedId: `t${i}`, title: "t", lane: "new", place, placeWithout }));
  const s = rv.swapped(rv.reviewerOf({ writtenAt: "x", judged: 0, passed: 0, reviewer: { choice: 3, open, log: [] } })!);
  assert.deepEqual([s.inn.map((t) => t.feedId), s.out.map((t) => t.feedId)], [["t0"], ["t3"]]);
  assert.deepEqual([rv.isLate("2026-12-25", "2026-12-27"), rv.isLate("2026-12-24", "2026-12-27"), rv.isLate(null, "2026-12-27")], [false, true, true]);
});
