import assert from "node:assert/strict";
import { test } from "node:test";

import { firstViews } from "../lib/agents-sync.ts";

// metrics/videos.json views48h/views7d (auditor 2026-12-09): VideoStat days are YouTube's report days (Pacific time),
// but the window started at the IST publish day. How Tech's v-20261203-24 went out at 03:37 IST on 4 Dec, 14:07 on
// 3 Dec in Pacific time: nearly all its views fell on 3 Dec, which the window skipped (35 at 48 h for 1,226 live).
const at = new Date("2026-12-03T22:07:00Z");
const map = (rows: [string, number][]) => new Map(rows.map(([d, views]) => [d, { views }]));

test("48-hour views start at the Pacific publish day", () => {
  const byDay = map([["2026-12-03", 1190], ["2026-12-04", 30], ["2026-12-05", 5]]);
  assert.equal(firstViews(byDay, at).views48h, 1220);
});

test("48-hour views wait for the second Pacific day", () => {
  assert.equal(firstViews(map([["2026-12-03", 1190]]), at).views48h, null);
});

test("an evening IST Short has the same Pacific and IST day and is unchanged", () => {
  // 20:37 IST on 4 Dec = 07:07 PST on 4 Dec
  const evening = new Date("2026-12-04T15:07:00Z");
  assert.equal(firstViews(map([["2026-12-04", 900], ["2026-12-05", 300], ["2026-12-06", 9]]), evening).views48h, 1200);
});

test("the first week counts seven Pacific days once the seventh is in", () => {
  const rows: [string, number][] = ["2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08"].map((d) => [d, 10]);
  assert.equal(firstViews(map(rows), at).views7d, null);
  assert.equal(firstViews(map([...rows, ["2026-12-09", 10], ["2026-12-10", 99]]), at).views7d, 70);
});
