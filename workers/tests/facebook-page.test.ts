import assert from "node:assert/strict";
import { test } from "node:test";

import { dayOf, readAudience, readDays } from "../lib/facebook-page.ts";

const end = (d: number) => `2026-12-${d}T08:00:00+0000`;

test("a value ending at midnight Pacific belongs to the day before, summer or winter", () => {
  assert.equal(dayOf(end(24)), "2026-12-23");
  assert.equal(dayOf("2026-09-28T07:00:00+0000"), "2026-09-27");
});

test("days join every metric, count reactions together, turn ms into minutes and drop the days before the first number", () => {
  const days = readDays([
    { name: "page_media_view", values: [{ value: 0, end_time: end(21) }, { value: 19642, end_time: end(23) }, { value: 28297, end_time: end(24) }] },
    { name: "page_video_view_time", values: [{ value: 375086656, end_time: end(24) }] },
    { name: "page_actions_post_reactions_total", values: [{ value: {}, end_time: end(23) }, { value: { like: 186, love: 1 }, end_time: end(24) }] },
  ], [{ values: [{ value: 87, end_time: end(24), is_from_followers: "1" }, { value: 28210, end_time: end(24), is_from_followers: "0" }] }]);
  assert.deepEqual(days.map((d) => d.day), ["2026-12-22", "2026-12-23"]);
  assert.equal(days[0]!.reactions, 0);
  assert.deepEqual(days[1], { day: "2026-12-23", views: 28297, followerViews: 87, reach: null, watchMin: 6251.4, views30s: null, reactions: 187, follows: null, unfollows: null, visits: null });
});

test("followers by country and city, largest first, next to a week earlier", () => {
  const a = readAudience([{ values: [{ value: { IN: 100, PK: 40 }, end_time: end(17) }, { value: { IN: 165, PK: 42 }, end_time: end(23) }, { value: { PK: 42, IN: 208, QA: 1 }, end_time: end(24) }] }],
    [{ values: [{ value: { "Dubai, United Arab Emirates": 1 }, end_time: end(24) }] }]);
  assert.deepEqual(a!.countries, [{ code: "IN", followers: 208, prev: 100 }, { code: "PK", followers: 42, prev: 40 }, { code: "QA", followers: 1, prev: 0 }]);
  assert.deepEqual(a!.cities, [{ name: "Dubai, United Arab Emirates", followers: 1, prev: null }]);
  assert.equal(readAudience([], [{ values: [{ value: {}, end_time: end(24) }] }]), null);
});
