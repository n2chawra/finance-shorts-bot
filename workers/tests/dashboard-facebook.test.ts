import assert from "node:assert/strict";
import test from "node:test";

import * as fb from "../../apps/dashboard/src/lib/facebook.ts";

// The Facebook tab is per channel (auditor 2026-12-16): FacebookPageStat and FacebookStat hold every channel's rows
// (Kaise Chalta Hai and Naksha Bharat each post to their own Page), so the tab must read only the switcher's channel.
test("the Facebook tab's queries name the channel", () => {
  const since = new Date("2026-10-17T00:00:00Z");
  assert.equal(typeof fb.facebookWhere, "function");
  const where = fb.facebookWhere("india-maps", since);
  assert.deepEqual(where.pages, { channelId: "india-maps", at: { gte: since } });
  assert.deepEqual(where.stats, { channelId: "india-maps", at: { gte: since } });
});

test("another channel's Reel readings don't move 'read at' or the daily plays", () => {
  const video = { id: "v-1", title: "A", durationSec: 40, reelId: "r1", postedAt: "2026-12-14T08:00:00Z", manual: false, ytViews: 10 };
  const stat = (videoId: string, at: string, plays: number) =>
    ({ videoId, at: new Date(at), plays, reach: null, avgWatchMs: 10_000, likes: 1, comments: 0, shares: 0, followers: 0 });
  const now = Date.parse("2026-12-15T12:00:00Z");
  const out = fb.buildFacebook(true, [], [video], [
    stat("v-1", "2026-12-14T10:00:00Z", 50),
    stat("v-1", "2026-12-15T10:00:00Z", 80),
    stat("other-channel", "2026-12-10T10:00:00Z", 999),
    stat("other-channel", "2026-12-15T11:30:00Z", 1500),
  ], now);
  assert.equal(out.statsAt, "2026-12-15T10:00:00.000Z");
  assert.deepEqual(out.daily, [{ day: "2026-12-14", plays: 50 }, { day: "2026-12-15", plays: 80 }]);
  assert.equal(out.totals.plays, 80);
  assert.equal(out.reels[0]?.plays, 80);
});
