import assert from "node:assert/strict";
import { test } from "node:test";

import { caption, dueSlots } from "../lib/facebook.ts";

test("a slot is due from its time until 3 hours later", () => {
  const times = ["13:00", "20:30"];
  assert.deepEqual(dueSlots(times, new Date("2026-12-14T07:29:00Z")), []);              // 12:59 IST
  assert.deepEqual(dueSlots(times, new Date("2026-12-14T07:45:00Z")), ["2026-12-14 13:00"]);
  assert.deepEqual(dueSlots(times, new Date("2026-12-14T10:45:00Z")), []);              // 16:15 IST
  assert.deepEqual(dueSlots(times, new Date("2026-12-14T16:00:00Z")), ["2026-12-14 20:30"]); // 21:30 IST
  assert.deepEqual(dueSlots(["23:30"], new Date("2026-12-14T19:00:00Z")), ["2026-12-14 23:30"]); // 00:30 next day
});

test("the caption drops the Shorts tag", () => {
  const c = caption({ title: "T", description: "Body\n\n#Shorts #maps" });
  assert.equal(c, "T\n\nBody\n\n#maps");
});

test("insights fill the stats, shares out of social actions", async () => {
  const { readInsights, refreshAfterMs } = await import("../lib/facebook.ts");
  const s = { plays: null, reach: null, avgWatchMs: null, totalWatchMs: null, likes: null, comments: null, shares: null, followers: null };
  readInsights([
    { name: "blue_reels_play_count", values: [{ value: 120 }] },
    { name: "post_video_avg_time_watched", values: [{ value: 8300 }] },
    { name: "post_video_social_actions", values: [{ value: { SHARE: 3, COMMENT: 1 } }] },
  ], s);
  assert.equal(s.plays, 120);
  assert.equal(s.avgWatchMs, 8300);
  assert.equal(s.shares, 3);
  assert.equal(refreshAfterMs(3_600_000), 7_200_000);
  assert.equal(refreshAfterMs(61 * 86_400_000), null);
});

test("the database is asked by the same rule of when to read again", async () => {
  const { refreshAfterMs, refreshAfterSql } = await import("../lib/facebook.ts");
  const { Prisma } = await import("@prisma/client");
  const q = refreshAfterSql(Prisma.sql`age`), n = q.values as number[], DAY = 86_400_000;
  assert.equal(q.sql, `CASE ${n.filter((_, i) => i % 2 === 0).map(() => "WHEN age < ?::float8 THEN ?::float8").join(" ")} END`);
  const inSql = (age: number) => { for (let i = 0; i < n.length; i += 2) if (age < n[i]!) return n[i + 1]!; return null; };
  for (const age of [-1, 0, 3 * DAY - 1, 3 * DAY, 14 * DAY - 1, 14 * DAY, 60 * DAY - 1, 60 * DAY]) assert.equal(inSql(age), refreshAfterMs(age), `${age / DAY} days`);
  assert.deepEqual([refreshAfterMs(3 * DAY - 1), refreshAfterMs(3 * DAY), refreshAfterMs(14 * DAY), refreshAfterMs(60 * DAY)], [DAY / 12, DAY / 3, DAY, null]);
});
