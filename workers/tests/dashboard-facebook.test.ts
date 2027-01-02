import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

import { monthlyViews } from "../../apps/dashboard/src/components/facebook/range.ts";
import * as fb from "../../apps/dashboard/src/lib/facebook.ts";

const NOW = Date.parse("2026-12-23T12:00:00Z"); // 17:30 IST
const HOUR = 3_600_000;
const ago = (hours: number) => new Date(NOW - hours * HOUR).toISOString();
let made = 0;
const reel = (over: Partial<fb.FbReelIn> = {}): fb.FbReelIn => {
  const id = `v-${++made}`;
  return { id, title: id, reelId: `r-${id}`, postedAt: ago(72), manual: false, format: "short", story: "a_story", durationSec: 40, plays: 250, plays24: null, plays48: null,
    reach: null, avgWatchSec: 10, likes: 5, comments: 0, shares: 0, follows: 0, ytViews: null, readAt: ago(1), retention: null, followerViews: null, otherViews: null, ...over };
};
const page = { name: "P", link: null, times: ["19:00"], followers: 10 };
const input = (over: Partial<fb.FbIn> = {}): fb.FbIn => ({ hasPage: true, page, days: { plays: [], followers: [] }, reels: [], social: fb.NO_SOCIAL, ...over });
const finish = (over: Partial<fb.FbReelIn> = {}) => fb.finishReel(reel(over), {}, NOW);
/** `values` as whole days, oldest first, ending yesterday; then today with `today` plays. */
const series = (values: number[], today = 0, followers = (i: number): number | null => i) =>
  [...values, today].map((plays, i) => ({ day: new Date(Date.parse("2026-11-01T00:00:00Z") + i * 24 * HOUR).toISOString().slice(0, 10), plays, followers: followers(i) }));

// The Facebook tab is per channel (auditor 2026-12-16): FacebookPageStat and FacebookStat hold every channel's rows (each
// channel posts to its own Page), so every query behind the tab must name the channel. The queries run on the unscoped
// client and need a database, so their source is read here.
test("every query behind one channel's Facebook tab names the channel", () => {
  const src = readFileSync(path.resolve(import.meta.dirname, "../../apps/dashboard/src/lib/facebook.db.ts"), "utf8");
  let seen = 0;
  for (const name of ["socialOf", "reelsOf", "daysOf", "storyNamesOf", "judgeOf", "facebookOf"]) {
    const start = src.indexOf(`async function ${name}(channel: string`);
    assert.ok(start >= 0, `${name} takes the channel`);
    const queries = src.slice(start, src.indexOf("\n}\n", start)).split("await prisma.").flatMap((x) => x.split(/\bprisma\./)).slice(1);
    // the image posts' readings are picked by the ids of the channel's own posts
    for (const q of queries.filter((x) => !x.includes('FROM "SocialStat"'))) {
      seen++;
      assert.match(q, /\$\{channel\}|channelId: channel|, channel\)/, `${name}: ${q.slice(0, 80)}`);
    }
  }
  assert.ok(seen >= 6, `only ${seen} queries found`);
});

test("reelJudgeOf: reads the judge's file, null when it is missing or broken", () => {
  const file = {
    writtenAt: "2026-12-25T06:00:00Z", phase: "explore", judged: 0, passed: 0, hitRate: null, week: { judged: 0, passed: 0 }, prevWeek: { judged: 0, passed: 0 }, reels: [],
    kinds: [{ id: "k", name: "K", status: "new", judged: 0, passed: 0, best: null, restUntil: null, why: "" }],
    lanes: { window: 14, target: { proven: 8, relative: 4, new: 2 }, made: { proven: 0, relative: 0, new: 0 }, due: "new" },
    next: [{ feedId: "f", title: "T", kind: "k", kindName: "K", lane: "new", score: 1.5, why: "w" }],
    changes: [{ at: "2026-12-25", kind: "k", name: "K", from: null, to: "new", why: "w" }], predictions: { measured: 0, right: 0 },
  };
  const j = fb.reelJudgeOf(file);
  assert.deepEqual([j?.judged, j?.kinds.length, j?.next[0]?.title], [0, 1, "T"]);
  assert.deepEqual(fb.reelJudgeOf(j), j);   // the page parses the API's answer again
  assert.equal(fb.reelJudgeOf(undefined), null);
  assert.equal(fb.reelJudgeOf({ ...file, kinds: "x" }), null);
  assert.equal(fb.buildFacebook(input(), NOW).judge, null);
});

test("fillDays: every IST day to today, 0 plays where nothing was gained, null before the first reading, followers carried on", () => {
  const out = fb.fillDays({ plays: [{ day: "2026-12-20", plays: 50 }, { day: "2026-12-22", plays: 30 }], followers: [{ day: "2026-12-19", followers: 5 }, { day: "2026-12-21", followers: 8 }] }, NOW);
  assert.deepEqual(out, [
    { day: "2026-12-19", plays: null, followers: 5 }, { day: "2026-12-20", plays: 50, followers: 5 }, { day: "2026-12-21", plays: 0, followers: 8 },
    { day: "2026-12-22", plays: 30, followers: 8 }, { day: "2026-12-23", plays: 0, followers: 8 },
  ]);
  assert.deepEqual(fb.fillDays({ plays: [], followers: [] }, NOW), []);
  assert.equal(fb.fillDays({ plays: [{ day: "2026-11-01", plays: 1 }], followers: [] }, NOW, 28).length, 28);
  // after 18:30 UTC it is already tomorrow in India
  assert.equal(fb.fillDays({ plays: [{ day: "2026-12-23", plays: 1 }], followers: [] }, Date.parse("2026-12-23T19:00:00Z")).at(-1)?.day, "2026-12-24");
});

test("growthOf: 7 days against the 7 before, without today and the first day read", () => {
  // the first day's 9,999 and today's 5,000 must not count
  const g = fb.growthOf(series([9999, ...Array(7).fill(100), ...Array(7).fill(200)], 5000));
  assert.deepEqual([g.days, g.plays, g.playsPrev, g.status], [7, 1400, 700, "Growing"]);
  assert.deepEqual([g.followers, g.followersPrev, g.followersPer1k], [7, 7, 5]);
  assert.match(g.why, /plays \+100% on the 7 days before, \+7 followers/);
  assert.equal(fb.growthOf(series([1, ...Array(7).fill(200), ...Array(7).fill(100)])).status, "Falling");
  assert.equal(fb.growthOf(series([1, ...Array(14).fill(100)])).status, "Flat");
});

test("growthOf: 3 days while there are under two weeks, then too early", () => {
  const g = fb.growthOf(series([1, 10, 10, 10, 20, 20, 20]));
  assert.deepEqual([g.days, g.plays, g.playsPrev, g.status], [3, 60, 30, "Growing"]);
  const early = fb.growthOf(series([1, 10, 10, 10, 20, 20]));
  assert.deepEqual([early.days, early.plays, early.followers, early.status], [0, null, null, "Too early"]);
  assert.equal(fb.growthOf([]).status, "Too early");
  assert.equal(fb.growthOf(series([1, ...Array(14).fill(100)], 0, () => null)).followers, null);
});

test("finishReel: breakout at once, stalled only after 48 hours, unknown without plays or a posting time", () => {
  assert.equal(finish({ plays: 1000, postedAt: ago(2) }).state, "breakout");
  assert.equal(finish({ plays: 999, postedAt: ago(48) }).state, "stalled");
  assert.equal(finish({ plays: 999, postedAt: ago(47) }).state, "new");
  assert.equal(finish({ plays: null }).state, "unknown");
  assert.equal(finish({ plays: 300, postedAt: null }).state, "unknown");
  const r = fb.finishReel(reel({ reelId: "77", story: "how_it_works", plays: 200, likes: 6, comments: null, shares: 4, avgWatchSec: 50 }), { how_it_works: "Machines" }, NOW);
  assert.deepEqual([r.url, r.storyLabel, r.watchShare, r.engagement], ["https://www.facebook.com/reel/77", "Machines", 1, 0.05]);
  assert.equal(finish({ story: "size_battle" }).storyLabel, "Size battle");
});

test("rates leave out Reels too new to judge and long videos", () => {
  const out = fb.buildFacebook(input({ reels: [
    reel({ plays: 5000, postedAt: ago(60) }), reel(), reel({ postedAt: ago(5) }), reel({ plays: 9000, format: "long" }), reel({ plays: null }),
    reel({ postedAt: ago(10 * 24) }), reel({ plays: 2000, postedAt: ago(40 * 24) }),
  ] }), NOW);
  assert.deepEqual(out.breakout7, { out: 1, of: 2 });
  assert.deepEqual(out.breakout28, { out: 1, of: 3 });
  assert.deepEqual(out.totals, { reels: 7, plays: 16_750 });
  assert.equal(out.insights, true);
  assert.equal(out.statsAt, ago(1));
});

test("what works: a group under 5 judged Reels is early and sorts last", () => {
  const reels = [...Array.from({ length: 5 }, (_, i) => reel({ story: "big", plays: i < 2 ? 4000 : 250 })), ...Array.from({ length: 4 }, () => reel({ story: "small", plays: 9000 }))];
  const { works } = fb.buildFacebook(input({ reels }), NOW);
  assert.deepEqual(works.story.map((g) => [g.key, g.early, g.rate]), [["big", false, { out: 2, of: 5 }], ["small", true, { out: 4, of: 4 }]]);
  assert.equal(works.story[0]?.medianPlays, 250);
  // posted 12:00 UTC: 17:30 IST
  assert.deepEqual(works.time.map((g) => [g.key, g.label]), [["17", "17:00–18:00"]]);
  assert.deepEqual(works.length.map((g) => g.label), ["30–45 s"]);
});

test("the verdict names what broke out, what stalled and the group that does better than the Page", () => {
  const good = Array.from({ length: 5 }, (_, i) => reel({ story: "good", title: `G${i}`, plays: 2000 + i }));
  const bad = Array.from({ length: 5 }, () => reel({ story: "bad", plays: 240 }));
  const v = fb.buildFacebook(input({ reels: [...good, ...bad], storyNames: { good: "Good ones" } }), NOW).verdict;
  assert.equal(v.brokeOut, "5 videos broke out, led by “G4” (2,004 plays)");
  assert.equal(v.stalled, "5 of 10 Shorts stalled at about 240 plays");
  assert.equal(v.suggestion, "More “Good ones”: 5 of 5 broke out, against 5 of 10 on the whole Page.");
  const none = fb.buildFacebook(input(), NOW).verdict;
  assert.equal(none.brokeOut, "Nothing was posted this week");
  assert.match(none.suggestion, /^Too early/);
});

test("summaryOf: the week's best video and image posts", () => {
  const item = (slot: string, state: string, reach: number | null): fb.SocialItem => ({ id: slot, kind: "post", format: "f", title: "t", slot, state, tries: 1, error: null, url: null, postedAt: null,
    reach, views: null, reactions: null, comments: null, shares: null, clicks: null });
  const f = fb.buildFacebook(input({
    reels: [reel({ id: "old", plays: 90_000, postedAt: ago(9 * 24) }), reel({ id: "best", plays: 3000 }), reel({ id: "low" })],
    social: { ...fb.NO_SOCIAL, items: [item("2026-12-23 09:00", "posted", 100), item("2026-12-17 09:00", "posted", 50), item("2026-12-20 09:00", "failed", null), item("2026-12-16 09:00", "posted", 999)] },
  }), NOW);
  const s = fb.summaryOf("india-maps", "Naksha Bharat", f, NOW);
  assert.deepEqual([s.channel, s.channelName, s.best7?.id], ["india-maps", "Naksha Bharat", "best"]);
  assert.deepEqual(s.social7, { posted: 2, failed: 1, reach: 150 });
  assert.equal("reels" in s, false);
  assert.doesNotThrow(() => fb.FacebookAllSchema.parse({ pages: [s] }));
  assert.doesNotThrow(() => fb.FacebookSchema.parse(f));
});

// All Facebook pages drew Reel plays per IST day while Analytics drew Facebook's Page views per US day (owner, 2026-12-30)
test("views so far: the running total ends at the sum of the months, whatever days are kept", () => {
  const v: fb.FbViews = { days: [{ day: "2026-12-02", views: 30 }, { day: "2026-12-04", views: 20 }], months: [{ month: "2026-11", views: 100, from: "2026-11-20" }, { month: "2026-12", views: 55, from: "2026-12-01" }] };
  assert.equal(fb.viewsTotal(v), 155);
  assert.deepEqual(fb.runningTotal(v, ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"]), [null, 135, 135, 155, 155]);
  assert.equal(fb.viewsTotal(fb.NO_VIEWS), null);
  assert.deepEqual(fb.runningTotal(fb.NO_VIEWS, ["2026-12-01"]), [null]);
  const f = fb.buildFacebook(input({ views: v }), NOW);
  assert.deepEqual(fb.summaryOf("c", "C", f, NOW).views, f.views);
});

test("monthly views: whole days make the average, 30 days the estimate, today only the total (owner, 2027-01-02)", () => {
  const day = (d: string, views: number) => ({ day: d, views, follows: null, unfollows: null });
  const months = [{ month: "2026-11", views: 1, days: 1 }, { month: "2026-12", views: 3100, days: 31 }, { month: "2027-01", views: 650, days: 3 }];
  const days = [day("2026-12-30", 100), day("2026-12-31", 300), day("2027-01-01", 200), day("2027-01-02", 400), day("2027-01-03", 50)];
  const { past, current } = monthlyViews({ days, months }, new Date("2027-01-03T20:00:00Z"));
  assert.deepEqual(past, [{ month: "2026-12", total: 3100, perDay: 100, days: 31 }]);   // November's single day says nothing
  assert.deepEqual(current, { month: "2027-01", total: 650, perDay: 300, days: 2, estimate: 9000, firstDay: false });
  // the 1st of the month in the US: no whole day yet, so that day so far, never December's pace
  const first = monthlyViews({ days: [day("2026-12-30", 9000), ...days.slice(1, 3)], months: [months[1]!, { month: "2027-01", views: 200, days: 1 }] }, new Date("2027-01-02T06:00:00Z")).current;
  assert.deepEqual(first, { month: "2027-01", total: 200, perDay: 200, days: 0, estimate: 6000, firstDay: true });
  assert.equal(monthlyViews({ days: [], months: [] }).current.estimate, null);
});
