import assert from "node:assert/strict";
import { test } from "node:test";

// The Long videos tab's calculations (apps/dashboard/src/lib/long-calc.ts): plain TypeScript, no zod or prisma, so the
// workers' CI (which installs only the workers' packages) can import it.
import {
  alignPrevious, BRIDGE_KEYS, breakdownDays, chapterShares, END_SCREEN_KEYS, etaDay, fillSlots, funnel, funnelRates, launchArray, launchFromSnapshots,
  longSlots, medianLaunch, nextLongFormat, rangeDays, rangeWindow, reachByDay, reachTotals, shareOutside, stopRule, trafficShare, views7Of, ypp, yppHours,
} from "../../apps/dashboard/src/lib/long-calc.ts";

test("rangeWindow: fixed ranges end on through with a previous period just before; all starts at the first publish", () => {
  assert.deepEqual(rangeWindow("7", "2026-12-08", "2026-11-01"), { from: "2026-12-02", to: "2026-12-08", days: 7, prevFrom: "2026-11-25", prevTo: "2026-12-01" });
  assert.deepEqual(rangeWindow("all", "2026-12-08", "2026-11-29"), { from: "2026-11-29", to: "2026-12-08", days: 10, prevFrom: null, prevTo: null });
  assert.equal(rangeWindow("all", "2026-12-08", null).days, 1);
  assert.equal(rangeDays("365", "2026-12-08", null), 365);
  assert.equal(rangeDays("all", "2026-12-08", "2026-12-01"), 8);
});

test("breakdownDays: the nearest stored range at or above, all → the largest", () => {
  assert.equal(breakdownDays("7", [28, 90, 365]), 28);
  assert.equal(breakdownDays("28", [7, 28, 90, 365]), 28);
  assert.equal(breakdownDays("90", [7, 28]), 28);
  assert.equal(breakdownDays("all", [7, 28, 90, 365]), 365);
  assert.equal(breakdownDays("28", []), null);
});

test("alignPrevious: day i of the previous period at index i, missing days filled", () => {
  const out = alignPrevious([{ day: "2026-11-26", v: 5 }], "2026-11-25", 3, (day) => ({ day, v: 0 }));
  assert.deepEqual(out, [{ day: "2026-11-25", v: 0 }, { day: "2026-11-26", v: 5 }, { day: "2026-11-27", v: 0 }]);
  assert.deepEqual(alignPrevious([{ day: "x" }], null, 3, (day) => ({ day })), []);
});

test("reach: impressions summed, CTR weighted by impressions; null without impressions", () => {
  assert.deepEqual(reachTotals([{ impressions: 1000, ctr: 0.1 }, { impressions: 3000, ctr: 0.02 }, { impressions: null, ctr: null }]), { impressions: 4000, ctr: 0.04 });
  assert.deepEqual(reachTotals([{ impressions: null, ctr: null }]), { impressions: null, ctr: null });
  const by = reachByDay([{ day: "d", impressions: 100, ctr: 0.1 }, { day: "d", impressions: 300, ctr: 0.05 }, { day: "e", impressions: null, ctr: 0.5 }]);
  assert.equal(by.get("d")!.impressions, 400);
  assert.ok(Math.abs(by.get("d")!.ctr - 0.0625) < 1e-12);
  assert.equal(by.has("e"), false);
});

test("trafficShare: the Shorts bridge and end screens out of all long traffic", () => {
  const t = [{ key: "RELATED_VIDEO", views: 600 }, { key: "RELATED_VIDEO_SHORTS", views: 150 }, { key: "SHORTS_CONTENT_LINKS", views: 50 }, { key: "END_SCREEN", views: 200 }];
  assert.deepEqual(trafficShare(t, BRIDGE_KEYS), { views: 200, share: 0.2 });
  assert.deepEqual(trafficShare(t, END_SCREEN_KEYS), { views: 200, share: 0.2 });
  assert.deepEqual(trafficShare([], BRIDGE_KEYS), { views: 0, share: 0 });
});

test("funnel: views from impressions, held 30 s and reached the end per video, rates against the step before", () => {
  const f = funnel({ impressions: 10_000, ctr: 0.05, views: 800, subsGained: 12, videos: [{ views: 500, hookHold: 0.7, endHold: 0.3 }, { views: 300, hookHold: 0.5, endHold: null }, { views: 0, hookHold: 1.2, endHold: 1 }] });
  assert.deepEqual(f, { impressions: 10_000, viewsFromImpressions: 500, views: 800, held30: 500, reachedEnd: 150, subscribed: 12 });
  const none = funnel({ impressions: null, ctr: null, views: 10, subsGained: 0, videos: [{ views: 10, hookHold: null, endHold: null }] });
  assert.equal(none.viewsFromImpressions, null);
  assert.equal(none.held30, null);
  assert.deepEqual(funnelRates([10_000, 500, null, 0, 5]), [null, 0.05, null, null, null]);
});

test("views7Of: the first 7 report days, null until the 7th has arrived", () => {
  const days = Array.from({ length: 6 }, (_, i) => ({ day: `2026-12-0${i + 1}`, views: 100 }));
  assert.equal(views7Of(days, "2026-12-01"), null);
  assert.equal(views7Of([...days, { day: "2026-12-07", views: 50 }, { day: "2026-12-08", views: 999 }], "2026-12-01"), 650);
});

test("stopRule: generator/formats.py long_stop's pause, and the page's status", () => {
  const v = (n: number, views7: number | null, created = `2026-12-1${n}T00:00:00Z`) => ({ videoId: `L-${n}`, title: `t${n}`, createdAt: created, publishAt: "2026-12-20T00:00:00Z", views: views7 ?? 0, views7 });
  const cfg = { first: 4, minViews7d: 2000, since: "2026-12-10" };
  // made before `since`: not counted
  const old = { ...v(0, 50), createdAt: "2026-12-01T00:00:00Z" };
  const paused = stopRule(cfg, [v(4, 300), v(2, 100), v(3, 1999), v(1, 10), old]);
  assert.equal(paused.status, "paused");
  assert.deepEqual(paused.videos.map((x) => x.videoId), ["L-1", "L-2", "L-3", "L-4"]);
  assert.equal(stopRule({ ...cfg, override: true }, [v(1, 10), v(2, 10), v(3, 10), v(4, 10)]).status, "off");
  assert.equal(stopRule(cfg, [v(1, 10), v(2, 10), v(3, null), v(4, null)]).status, "at_risk");
  assert.equal(stopRule(cfg, [v(1, 10), v(2, null)]).status, "safe");
  const passed = stopRule(cfg, [v(1, 2000), v(2, 10), v(3, 10), v(4, 10)]);
  assert.equal(passed.status, "safe");
  assert.match(passed.note, /will not pause/);
  // three of four: not all `first` made yet, so never paused
  assert.equal(stopRule(cfg, [v(1, 10), v(2, 10), v(3, 10)]).status, "at_risk");
  // defaults from LONG_STOP
  const d = stopRule({}, []);
  assert.deepEqual([d.first, d.days, d.minViews7d, d.status], [4, 7, 2000, "safe"]);
});

test("nextLongFormat: generator/formats.py long_due order", () => {
  const rot = ["long_elimination", "long_world_rule", "long_map_history"];
  assert.equal(nextLongFormat(rot, []), "long_elimination");
  assert.equal(nextLongFormat(rot, ["long_elimination"]), "long_world_rule");
  assert.equal(nextLongFormat(rot, ["long_map_history", "long_elimination", "long_world_rule"]), "long_map_history");
  assert.equal(nextLongFormat(rot, ["long_elimination", "long_world_rule", "long_elimination", "long_map_history"]), "long_world_rule");
  assert.equal(nextLongFormat(["a"], ["a", "a"]), "a");
  assert.equal(nextLongFormat([], ["a"]), null);
});

test("chapterShares: start and end share read off the curve; the last ends on the curve's end", () => {
  const curve: [number, number][] = [[0, 1], [0.5, 0.6], [1, 0.2]];
  const out = chapterShares([{ title: "B", startSec: 50 }, { title: "A", startSec: 0 }], curve, 100);
  assert.deepEqual(out, [{ title: "A", startSec: 0, startShare: 1, endShare: 0.6 }, { title: "B", startSec: 50, startShare: 0.6, endShare: 0.2 }]);
  assert.deepEqual(chapterShares([{ title: "A", startSec: 0 }], [], 100), [{ title: "A", startSec: 0, startShare: null, endShare: null }]);
});

test("ypp: long hours plus Shorts hours off the feed, pace from 28 days, ETA days", () => {
  assert.deepEqual(yppHours(6000, 60_000, 0.1), { longHours: 100, otherHours: 100, watchHours: 200 });
  assert.equal(shareOutside([{ key: "SHORTS", watchMinutes: 90 }, { key: "YT_SEARCH", watchMinutes: 10 }], ["SHORTS"]), 0.1);
  assert.equal(shareOutside([], ["SHORTS"]), 0);
  assert.equal(etaDay(3990, 4000, 2, "2026-12-09"), "2026-12-14");
  assert.equal(etaDay(4000, 4000, 2, "2026-12-09"), null);
  assert.equal(etaDay(10, 4000, 0, "2026-12-09"), null);
  const y = ypp({ longMinutes365: 60 * 3972, shortMinutes365: 0, shortsOffFeedShare: 0, subscribers: 990, hours28: 28, subs28: 56, today: "2026-12-09" });
  assert.equal(y.watchHours, 3972);
  assert.equal(y.hoursPerDay, 1);
  assert.equal(y.etaHours, "2027-01-06");
  assert.equal(y.etaSubs, "2026-12-14");
  assert.equal(ypp({ longMinutes365: 0, shortMinutes365: 0, shortsOffFeedShare: 0, subscribers: null, hours28: 0, subs28: null, today: "2026-12-09" }).etaSubs, null);
});

test("launchFromSnapshots: cumulative views by hour since publish, interpolated, never falling, capped at 72 h", () => {
  const pub = new Date("2026-12-08T14:07:00Z");
  const h = (n: number) => new Date(pub.getTime() + n * 3_600_000);
  const snaps = [{ hour: h(1), views: 10 }, { hour: h(3), views: 30 }, { hour: h(4), views: 28 }];
  assert.deepEqual(launchFromSnapshots(snaps, pub, h(10)), [0, 10, 20, 30, 30]);
  assert.deepEqual(launchFromSnapshots(snaps, pub, h(2)), [0, 10, 20]);
  assert.deepEqual(launchFromSnapshots([], pub, h(5)), []);
  const long = Array.from({ length: 100 }, (_, i) => ({ hour: h(i + 1), views: i + 1 }));
  assert.equal(launchFromSnapshots(long, pub, h(200)).length, 73);
});

test("medianLaunch: hour by hour over the curves that reach it", () => {
  assert.deepEqual(medianLaunch([[0, 10, 20], [0, 30], [0, 20, 40, 50]]), [0, 20, 30, 50]);
  assert.deepEqual(medianLaunch([]), []);
  assert.deepEqual(launchArray([0, 1, 2]), [0, 1, 2]);
  assert.equal(launchArray([0, "x"]), null);
  assert.equal(launchArray(null), null);
});

test("longSlots and fillSlots: IST upload days and times for 14 days, scheduled then ready videos", () => {
  const now = new Date("2026-12-09T00:00:00Z");   // Wed 05:30 IST
  const slots = longSlots(now, [2, 4, 6], ["19:37"], 14);   // Tue, Thu, Sat
  assert.equal(slots[0]!.toISOString(), "2026-12-10T14:07:00.000Z");   // Thu 19:37 IST
  assert.equal(slots.length, 6);
  const filled = fillSlots(slots, [{ videoId: "L-a", title: "A", at: new Date("2026-12-12T14:10:00Z") }], [{ videoId: "L-b", title: "B" }]);
  assert.deepEqual(filled.slice(0, 3).map((s) => [s.state, s.videoId]), [["ready", "L-b"], ["scheduled", "L-a"], ["open", null]]);
  assert.deepEqual(longSlots(now, [], ["19:37"]), []);
});

test("trimDoc longRules: only the long rotation, the stop rule and the long formats of research/formats.json", async () => {
  const { trimDoc } = await import("../lib/agents-sync.ts");
  const raw = {
    note: "x", mixSince: "2026-12-09", longRotation: { formats: ["long_a"] }, longStop: { first: 4, since: "2026-12-08" },
    formats: [{ id: "short_a", format: "short", examples: [{ views: 1 }] }, { id: "long_a", name: "A", format: "long", examples: [{ views: 120_000 }, { views: "9" }] }, { id: "long_b", format: "long", retired: true }],
  };
  assert.deepEqual(trimDoc("longRules", raw), {
    longRotation: { formats: ["long_a"] }, longStop: { first: 4, since: "2026-12-08" },
    formats: [{ id: "long_a", name: "A", format: "long", retired: false, bestViews: 120_000 }, { id: "long_b", name: null, format: "long", retired: true, bestViews: 0 }],
  });
});
