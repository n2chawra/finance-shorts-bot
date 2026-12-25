import assert from "node:assert/strict";
import { test } from "node:test";

import { FB_48H_WINDOW_H, NO_REEL, facebookNumbers, fbFields, type FbReelRow } from "../lib/facebook-export.ts";

// metrics/videos.json carries each video's Facebook Reel numbers (2026-12-23): the Python side has no database
// and topic scoring read YouTube alone, on channels whose Shorts do better as Reels.
const row = (over: Partial<FbReelRow> = {}): FbReelRow => ({
  videoId: "v-20261220-01", at: new Date("2026-12-23T06:10:00Z"), postedAt: new Date("2026-12-20T13:30:00Z"),
  plays: 4200, reach: 3900, shares: 31, likes: 120, comments: 7, followers: 12, avgWatchMs: 8450, plays48h: 3100,
  hold3: 0.6123, hold10: 0.41, endHold: 0.1849, ...over,
});

/** A client that answers $queryRaw with `rows` and keeps what it was asked. */
function fake(rows: FbReelRow[]) {
  const calls: { sql: string; values: unknown[] }[] = [];
  const prisma = { $queryRaw: async (strings: TemplateStringsArray, ...values: unknown[]) => { calls.push({ sql: strings.join("?"), values }); return rows; } };
  return { prisma: prisma as never, calls };
}

test("a Reel's reading becomes the fb keys of its video", () => {
  assert.deepEqual(fbFields(row()), {
    fbPlays: 4200, fbPlays48h: 3100, fbReach: 3900, fbShares: 31, fbLikes: 120, fbComments: 7, fbFollowers: 12, fbAvgWatchMs: 8450,
    fbAt: "2026-12-23T06:10:00.000Z", fbPostedAt: "2026-12-20T13:30:00.000Z",
    fbHold3: 0.612, fbHold10: 0.41, fbEndHold: 0.185,
  });
});

test("a video without a Reel has every fb key, all null", () => {
  assert.deepEqual(fbFields(undefined), NO_REEL);
  assert.deepEqual(Object.keys(NO_REEL).sort(), ["fbAt", "fbAvgWatchMs", "fbComments", "fbEndHold", "fbFollowers", "fbHold10", "fbHold3", "fbLikes", "fbPlays", "fbPlays48h", "fbPostedAt", "fbReach", "fbShares"]);
  assert.ok(Object.values(NO_REEL).every((x) => x === null));
});

test("what Facebook didn't give stays null, and an unknown posting time too", () => {
  const f = fbFields(row({ reach: null, followers: null, avgWatchMs: null, plays48h: null, postedAt: null, hold3: null, hold10: null, endHold: null }));
  assert.equal(f.fbReach, null);
  assert.equal(f.fbFollowers, null);
  assert.equal(f.fbAvgWatchMs, null);
  assert.equal(f.fbPlays48h, null);
  assert.equal(f.fbPostedAt, null);
  assert.deepEqual([f.fbHold3, f.fbHold10, f.fbEndHold], [null, null, null]);
  assert.equal(f.fbPlays, 4200);
});

test("times given as text and counts given as bigint are read the same", () => {
  const f = fbFields(row({ at: "2026-12-23 06:10:00+00", postedAt: "not a date", plays: 4200n as unknown as number }));
  assert.equal(f.fbAt, "2026-12-23T06:10:00.000Z");
  assert.equal(f.fbPostedAt, null);
  assert.equal(f.fbPlays, 4200);
});

test("one statement for the whole channel, keyed by video id", async () => {
  const { prisma, calls } = fake([row(), row({ videoId: "v-20261221-02", plays48h: null })]);
  const now = new Date("2026-12-23T07:00:00Z");
  const got = await facebookNumbers(prisma, "india-maps", now);
  assert.equal(calls.length, 1);
  assert.equal(got.size, 2);
  assert.equal(got.get("v-20261220-01")!.fbPlays48h, 3100);
  assert.equal(got.get("v-20261221-02")!.fbPlays48h, null);
  assert.equal(got.get("v-20261219-09"), undefined);
  const { sql, values } = calls[0]!;
  // the channel, the clock and the window go in as parameters; never a whole row back
  assert.ok(values.includes("india-maps") && values.includes(now) && values.includes(FB_48H_WINDOW_H));
  assert.ok(!/SELECT\s+\*|s\.\*/.test(sql));
  assert.match(sql, /"FacebookStat"/);
  assert.match(sql, /"FacebookRetention"/);
});
