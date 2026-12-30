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

test("a Reel's caption opens on the searched question, then the title", async () => {
  const { reelCaption } = await import("../lib/facebook.ts");
  assert.equal(reelCaption({ title: "The slammed door", description: "Why do we get hiccups?\nIt is a nerve.\n\n#Shorts #body" }),
    "Why do we get hiccups?\n\nThe slammed door\n\nIt is a nerve.\n\n#body");
  assert.equal(reelCaption({ title: "T", description: "Sources: WHO.\n\n#Shorts #body" }), "T\n\nSources: WHO.\n\n#body");
  assert.equal(reelCaption({ title: "T", description: "" }), "T");
});

test("insights fill the stats, shares out of social actions", async () => {
  const { readInsights, refreshAfterMs } = await import("../lib/facebook.ts");
  const s = { plays: null, reach: null, avgWatchMs: null, totalWatchMs: null, likes: null, comments: null, shares: null, followers: null, followerViews: null, otherViews: null };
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

test("a Facebook-only channel's slot stays open for the spare run", async () => {
  const { FB_ONLY_CATCH_UP_MS } = await import("../lib/facebook.ts");
  const noon = new Date("2026-12-26T06:30:00Z");   // 12:00 IST
  assert.deepEqual(dueSlots(["07:00"], noon), []);
  assert.deepEqual(dueSlots(["07:00"], noon, FB_ONLY_CATCH_UP_MS), ["2026-12-26 07:00"]);
});

test("a Facebook-only Page with two slots never fills last evening's slot with the night's new video", async () => {
  const { catchUpOf } = await import("../lib/facebook.ts");
  const night = new Date("2026-12-27T20:16:00Z");   // 01:46 IST
  assert.deepEqual(dueSlots(["06:00", "21:30"], night, catchUpOf(["06:00", "21:30"], true)), []);
  assert.deepEqual(dueSlots(["07:00", "20:00"], new Date("2026-12-28T18:06:00Z"), catchUpOf(["07:00", "20:00"], true)), []);   // 23:36 IST
  assert.deepEqual(dueSlots(["07:00", "20:00"], new Date("2026-12-28T15:10:00Z"), catchUpOf(["07:00", "20:00"], true)), ["2026-12-28 20:00"]);
  assert.equal(catchUpOf(["07:00"], true) / 3_600_000, 13);
});

test("a Facebook-only caption keeps the disclaimer and drops YouTube links and subscribe lines", async () => {
  const { pageCaption } = await import("../lib/facebook.ts");
  const c = pageCaption({ title: "T", description: `Your heart beats. Subscribe for more!\nhttps://youtu.be/abc\n\nEducational only.\n${"x".repeat(3000)}`, tags: ["Shorts", "body", "youtube shorts"] }, "Educational only.");
  assert.match(c, /^Your heart beats\.\n\nT\n\n/);
  assert.ok(c.endsWith("Educational only.\n\n#body") && c.length <= 2200);
  assert.ok(!/youtu|subscribe|#shorts/i.test(c));
});

test("a token or limit error is the Page's, not the video's", async () => {
  const { isPageFault } = await import("../lib/facebook.ts");
  assert.ok(isPageFault("Error validating access token (code 190)"));
  assert.ok(!isPageFault("video processing failed (code 6000)"));
});

test("a Reel that is out publishes the video and leaves the queue", async () => {
  const { markPublished } = await import("../lib/facebook.ts");
  let sql = "";
  await markPublished({ $executeRaw: async (s: TemplateStringsArray) => { sql = s.join("?"); return 1; }, $transaction: async (all: Promise<unknown>[]) => Promise.all(all) } as never, "v-1", { postId: "p" });
  assert.match(sql, /status = 'published', "queuePosition" = NULL/);
});
