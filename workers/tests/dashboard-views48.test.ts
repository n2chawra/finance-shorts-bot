import assert from "node:assert/strict";
import { test } from "node:test";

import { analyticsDayOf, views48Of } from "../../apps/dashboard/src/lib/studio-calc.ts";

// The Analytics page's 48-hour views (auditor 2026-11-09): Analytics lags 2-3 days, so a video two days
// old often has only its publish day. That partial sum was shown as its 48-hour views and benchmarked as a miss.
test("48-hour views wait for the second day", () => {
  assert.equal(views48Of([{ day: "2026-11-05", views: 30 }], "2026-11-05"), null);
  assert.equal(views48Of([], "2026-11-05"), null);
});

test("48-hour views sum the publish day and the next", () => {
  const days = [{ day: "2026-11-05", views: 30 }, { day: "2026-11-06", views: 12 }, { day: "2026-11-07", views: 99 }];
  assert.equal(views48Of(days, "2026-11-05"), 42);
  // a publish day with no row (zero views) still counts once the second day is in
  assert.equal(views48Of([{ day: "2026-11-06", views: 7 }], "2026-11-05"), 7);
  // across a month end
  assert.equal(views48Of([{ day: "2026-10-31", views: 5 }, { day: "2026-11-01", views: 6 }], "2026-10-31"), 11);
});

// auditor 2026-12-09: VideoStat days are YouTube's (Pacific); the window started at the IST publish day, so a
// 03:37 IST Short (14:07 the day before in Pacific time) lost its first ten hours, nearly all its views.
test("48-hour views start at the Pacific publish day", () => {
  assert.equal(analyticsDayOf(new Date("2026-12-03T22:07:00Z")), "2026-12-03");   // 03:37 IST on 4 Dec
  assert.equal(analyticsDayOf(new Date("2026-12-04T15:07:00Z")), "2026-12-04");   // 20:37 IST on 4 Dec
  const days = [{ day: "2026-12-03", views: 1190 }, { day: "2026-12-04", views: 30 }, { day: "2026-12-05", views: 5 }];
  assert.equal(views48Of(days, analyticsDayOf(new Date("2026-12-03T22:07:00Z"))), 1220);
});
