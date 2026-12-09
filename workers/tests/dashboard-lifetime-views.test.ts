import assert from "node:assert/strict";
import { test } from "node:test";

import { averageViews, lifetimeViews, totals } from "../../apps/dashboard/src/lib/totals.ts";

// The Templates page's average views (store.db.ts listTemplates) used its own inline rule until 2026-12-10
// (backlog dd-q05); it now reads each video's views by the rule every other page uses, totals().
const at = new Date("2026-12-09T12:00:00Z");
const row = (stats: number[], liveViews: number | null, liveAt: Date | null) => ({ stats: stats.map((views) => ({ views })), liveViews, liveAt });
const full = (views: number) => ({ views, likes: 0, comments: 0, subsGained: 0, avgViewPct: 0 });

/** The rule listTemplates used before the refactor, kept here to show the two agree on every state live-stats writes. */
function oldAverage(uploads: ReturnType<typeof row>[]): number | null {
  const views = uploads.filter((u) => u.stats.length || u.liveAt).map((u) => u.liveViews ?? u.stats.reduce((a, s) => a + s.views, 0));
  return views.length ? Math.round(views.reduce((a, b) => a + b, 0) / views.length) : null;
}

test("a video's views: the live counter when it has one, else its Analytics rows, else none", () => {
  assert.equal(lifetimeViews([{ views: 100 }], { liveViews: 40, liveAt: at }), 40);
  assert.equal(lifetimeViews([{ views: 100 }, { views: 20 }], { liveViews: null, liveAt: null }), 120);
  assert.equal(lifetimeViews([], { liveViews: 7, liveAt: at }), 7);
  assert.equal(lifetimeViews([], null), null);
});

test("lifetimeViews is the views totals() shows", () => {
  const cases: [number[], number | null, Date | null][] = [[[100], 40, at], [[100, 20], null, null], [[], 7, at], [[5], 0, at]];
  for (const [s, v, a] of cases) {
    const live = { liveViews: v, liveLikes: v, liveComments: v, liveAt: a };
    assert.equal(lifetimeViews(s.map((views) => ({ views })), live), totals(s.map(full), live)!.views);
  }
});

test("average views over videos with views; none counted without rows or counters", () => {
  assert.equal(averageViews([row([100], 300, at), row([50, 50], null, null), row([], null, null), null]), 200);
  assert.equal(averageViews([row([], null, null), undefined]), null);
  assert.equal(averageViews([]), null);
});

test("same averages as the old inline rule for every state live-stats writes (both counters set, or neither)", () => {
  const groups = [
    [row([100], 300, at), row([50, 50], null, null), row([], null, null)],
    [row([], 12, at), row([3], 0, at)],
    [row([], null, null)],
    [row([1, 2, 3], null, null), row([10], 11, at), row([], 1_000, at)],
  ];
  for (const g of groups) assert.equal(averageViews(g), oldAverage(g));
});
