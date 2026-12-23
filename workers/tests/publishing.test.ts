import assert from "node:assert/strict";
import { test } from "node:test";

import { channelPack, disclaimerOf } from "../lib/channels.ts";
import { dueSoon, istDay, istSlot, nextSlot, slotKey, youtubeMeta } from "../lib/publishing.ts";

const at = (iso: string) => new Date(iso);

test("IST days and slots", () => {
  assert.equal(istDay(at("2026-10-14T18:29:00Z")), "2026-10-14");
  assert.equal(istDay(at("2026-10-14T18:31:00Z")), "2026-10-15"); // 00:01 IST next day
  assert.equal(istSlot("2026-10-14", "19:07").toISOString(), "2026-10-14T13:37:00.000Z");
});

const TIMES = ["19:07", "12:37"];
const none = () => [new Set<string>(), new Map<string, number>()] as const;

test("the earliest free slot today, in time order", () => {
  assert.equal(nextSlot(at("2026-10-14T04:37:00Z"), TIMES, ...none()).toISOString(), "2026-10-14T07:07:00.000Z"); // 12:37 IST
});

test("the second slot once the first is taken, past or too close", () => {
  const taken = new Set([slotKey(at("2026-10-14T07:07:00Z"))]);
  assert.equal(nextSlot(at("2026-10-14T04:37:00Z"), TIMES, taken, new Map([["2026-10-14", 1]])).toISOString(), "2026-10-14T13:37:00.000Z");
  assert.equal(nextSlot(at("2026-10-14T06:50:00Z"), TIMES, ...none()).toISOString(), "2026-10-14T13:37:00.000Z"); // 17 min before 12:37
  assert.equal(nextSlot(at("2026-10-14T09:00:00Z"), TIMES, ...none()).toISOString(), "2026-10-14T13:37:00.000Z");
});

test("tomorrow once today's slots are used or past", () => {
  assert.equal(nextSlot(at("2026-10-14T15:00:00Z"), TIMES, ...none()).toISOString(), "2026-10-15T07:07:00.000Z");
  const taken = new Set([slotKey(at("2026-10-14T07:07:00Z")), slotKey(at("2026-10-14T13:37:00Z"))]);
  assert.equal(nextSlot(at("2026-10-14T04:37:00Z"), TIMES, taken, new Map([["2026-10-14", 2]])).toISOString(), "2026-10-15T07:07:00.000Z");
});

test("never more uploads a day than slots, even after manual uploads at other times", () => {
  // two videos already went out today by hand at odd times: today is full
  assert.equal(nextSlot(at("2026-10-14T04:37:00Z"), TIMES, new Set(), new Map([["2026-10-14", 2]])).toISOString(), "2026-10-15T07:07:00.000Z");
});

test("a single upload time still works", () => {
  assert.equal(nextSlot(at("2026-10-14T04:37:00Z"), ["19:07"], ...none()).toISOString(), "2026-10-14T13:37:00.000Z");
});

test("metadata stays inside YouTube's limits and keeps the disclaimer", () => {
  const m = youtubeMeta({ title: "x".repeat(150), description: "A <b>video</b>.", tags: ["#SIP", "Personal Finance", "sip"] });
  assert.ok(m.title.length <= 100);
  assert.ok(!/[<>]/.test(m.description));
  assert.match(m.description, /Illustrative only\. Not financial advice\./);
  assert.match(m.description, /#Shorts #SIP #PersonalFinance/);
  assert.equal(m.tags.join(",").length <= 500, true);
  assert.deepEqual(m.tags.slice(0, 3), ["Shorts", "SIP", "PersonalFinance"]);
});

test("the disclaimer is not added twice", () => {
  const m = youtubeMeta({ title: "t", description: "Hello. Illustrative only. Not financial advice.", tags: [] });
  assert.equal(m.description.match(/Illustrative only/g)?.length, 1);
});

test("a channel's posts carry its own disclaimer and only the video's own tags", () => {
  const platform = "Illustrative only. Not financial advice.";
  for (const slug of ["kaise-chalta-hai", "india-maps", "geography-maps-geopolitical-mysteries", "how-tech-and-ai-actually-work-chips-ai-p"]) {
    const own = channelPack(slug).disclaimer;
    assert.ok(own, slug);
    const m = youtubeMeta({ title: "t", description: `A dam.\n${own}`, tags: ["Dam"] }, disclaimerOf(slug, platform));
    assert.doesNotMatch(m.description, /financial/i);
    assert.equal(m.description.split(own).length, 2);
    assert.deepEqual(m.tags, ["Shorts", "Dam"]);
  }
  assert.equal(disclaimerOf("no-such-channel", platform), platform);
});

test("many long tags are cut to 500 characters", () => {
  const m = youtubeMeta({ title: "t", description: "d", tags: Array.from({ length: 60 }, (_, i) => `longtagnumber${i}`) });
  assert.ok(m.tags.reduce((a, t) => a + t.length + 1, 0) <= 501);
});

// ---------------- long-form slots ----------------

test("long videos only go out on their own days", () => {
  const days = [2, 4, 6];   // Tue, Thu, Sat
  // Wednesday 2026-10-14 09:00 IST: the next long slot is Thursday 20:07
  const slot = nextSlot(at("2026-10-14T03:30:00Z"), ["20:07"], ...none(), 30, days);
  assert.equal(slot.toISOString(), "2026-10-15T14:37:00.000Z");   // 20:07 IST Thu
  assert.equal(istDay(slot), "2026-10-15");
  // on a Thursday before the slot, it is today
  assert.equal(istDay(nextSlot(at("2026-10-15T04:00:00Z"), ["20:07"], ...none(), 30, days)), "2026-10-15");
  // once Thursday's slot is taken, the next is Saturday
  const taken = new Set([slotKey(at("2026-10-15T14:37:00Z"))]);
  const used = new Map([["2026-10-15", 1]]);
  assert.equal(istDay(nextSlot(at("2026-10-15T04:00:00Z"), ["20:07"], taken, used, 30, days)), "2026-10-17");
});

test("without a day filter every day is a candidate, as before", () => {
  assert.equal(istDay(nextSlot(at("2026-10-14T03:30:00Z"), ["20:07"], ...none())), "2026-10-14");
});

test("only Shorts are tagged #Shorts", () => {
  const v = { title: "What a SIP really returns", description: "A look at the numbers.", tags: ["SIP"] };
  assert.ok(youtubeMeta(v, undefined, "short").tags.includes("Shorts"));
  assert.ok(youtubeMeta(v).tags.includes("Shorts"));                        // defaults to short
  assert.ok(!youtubeMeta(v, undefined, "long").tags.includes("Shorts"));
  assert.ok(!youtubeMeta(v, undefined, "long").description.includes("#Shorts"));
  assert.ok(youtubeMeta(v, undefined, "long").description.includes("Illustrative only"));
});

test("a slot is filled only within the lookahead, so a midday trend can still take the evening slot", () => {
  const evening = new Date("2026-10-17T13:37:00Z");                     // 19:07 IST
  assert.equal(dueSoon(new Date("2026-10-17T04:37:00Z"), evening), false); // 10:07 IST run: 9 h ahead
  assert.equal(dueSoon(new Date("2026-10-17T07:37:00Z"), evening), false); // 13:07 IST run: 6 h ahead
  assert.equal(dueSoon(new Date("2026-10-17T10:37:00Z"), evening), true);  // 16:07 IST run: 3 h ahead
  assert.equal(dueSoon(new Date("2026-10-17T04:37:00Z"), new Date("2026-10-17T07:07:00Z")), true); // 12:37 at 10:07
  assert.equal(dueSoon(new Date("2026-10-17T10:37:00Z"), new Date("2026-10-17T14:37:00Z")), true); // long 20:07 at 16:07
});

test("trend slots: IST time of day and the urgent marker", async () => {
  const { istTime, isUrgent } = await import("../lib/publishing.ts");
  assert.equal(istTime(at("2026-10-19T10:37:00Z")), "16:07");
  assert.equal(isUrgent({ source: { urgent: { level: "trending", until: "2026-10-19" } } }, "2026-10-19"), true);
  assert.equal(isUrgent({ source: { urgent: { level: "breaking", until: "2026-10-18" } } }, "2026-10-19"), false);
  assert.equal(isUrgent({ source: { urgent: null } }, "2026-10-19"), false);
  assert.equal(isUrgent(null, "2026-10-19"), false);
});

test("one Short every 48 hours: the day after an upload rests, manual uploads included (owner, 2026-10-30)", async () => {
  const { restDay } = await import("../lib/publishing.ts");
  const posted = new Map([["2026-11-02", 1]]);          // Monday's Short (posted by hand or by the job)
  assert.equal(restDay("2026-11-03", posted, 2), true);   // Tuesday rests
  assert.equal(restDay("2026-11-04", posted, 2), false);  // Wednesday is the next slot
  assert.equal(restDay("2026-11-03", posted, 1), false);  // every day, as before
  // asked on Monday evening after the 19:07 Short: the next slot is Wednesday 19:07 IST
  const next = nextSlot(new Date("2026-11-02T14:00:00Z"), ["19:07"], new Set(), posted, 30, undefined, 2);
  assert.equal(next.toISOString(), "2026-11-04T13:37:00.000Z");
});

// 12 Nov 2026: GitHub dropped every Publish run for 9 hours; the watchdog now flags a slot that
// passed 20+ minutes ago today with nothing uploaded for it (missedSlots with lead -20, a day back)
test("the watchdog finds today's empty slots", async () => {
  const { missedSlots } = await import("../lib/publishing.ts");
  const T = ["07:07", "12:37", "19:07"];
  const day = (iso: string) => missedSlots(at(iso), T, [at("2026-11-12T01:37:00Z"), at("2026-11-12T07:07:00Z")], -20, 24).map((d) => d.toISOString());
  assert.deepEqual(day("2026-11-12T13:50:00Z"), []);                              // 19:07 passed only 13 min ago
  assert.deepEqual(day("2026-11-12T14:00:00Z"), ["2026-11-12T13:37:00.000Z"]);    // 23 min past, still empty
  assert.deepEqual(day("2026-11-12T18:00:00Z"), ["2026-11-12T13:37:00.000Z"]);    // stays flagged all evening
});

// 9 Nov 2026: GitHub ran the publish job 26 min before the 07:07 slot and 18 min before the 19:07 one;
// with a 30-minute lead both Shorts were skipped. Late slots are now filled or caught up.
test("missed slots are caught up for two hours, once", async () => {
  const { missedSlots, soonSlot, MIN_LEAD_MINUTES } = await import("../lib/publishing.ts");
  const T = ["07:07", "12:37", "19:07"];
  // 18 min before 19:07 IST: still fillable as a normal slot, so not missed
  assert.deepEqual(missedSlots(at("2026-11-09T13:19:00Z"), T, []), []);
  assert.equal(nextSlot(at("2026-11-09T13:19:00Z"), T, new Set(), new Map(), MIN_LEAD_MINUTES).toISOString(), "2026-11-09T13:37:00.000Z");
  // 5 min before it: too close to schedule, so it is caught up
  assert.deepEqual(missedSlots(at("2026-11-09T13:32:00Z"), T, []).map((d) => d.toISOString()), ["2026-11-09T13:37:00.000Z"]);
  // 1.5 h after it, nothing uploaded: caught up; 07:07 (6 h ago) is too old
  assert.deepEqual(missedSlots(at("2026-11-09T15:05:00Z"), T, [at("2026-11-09T07:07:00Z")]).map((d) => d.toISOString()), ["2026-11-09T13:37:00.000Z"]);
  // once caught up (public at 15:20), the next run leaves it alone
  assert.deepEqual(missedSlots(at("2026-11-09T15:30:00Z"), T, [at("2026-11-09T07:07:00Z"), at("2026-11-09T15:20:00Z")]), []);
  // filled on time: nothing to do; 2 h 5 min late: given up
  assert.deepEqual(missedSlots(at("2026-11-09T14:00:00Z"), T, [at("2026-11-09T13:37:00Z")]), []);
  assert.deepEqual(missedSlots(at("2026-11-09T15:42:00Z"), T, []), []);
  // a caught-up video goes public 15 min after the next whole minute, the next one 5 min later
  assert.equal(soonSlot(at("2026-11-09T15:05:30Z")).toISOString(), "2026-11-09T15:21:00.000Z");
  assert.equal(soonSlot(at("2026-11-09T15:05:00Z"), 1).toISOString(), "2026-11-09T15:25:00.000Z");
});

test("promo Shorts go out only after their long video, newest long first (owner, 2026-11-25)", async () => {
  const { pickPromo, withPromoLink } = await import("../lib/publishing.ts");
  const slot = at("2026-11-25T17:47:00Z");
  const v = (id: string, promoOf?: string, pickedAt: Date | null = null) => ({ id, style: promoOf ? { promoOf } : {}, pickedAt });
  const up = (publishAt: string, youtubeId: string | null = "yt") => ({ youtubeId, publishAt: at(publishAt), state: "scheduled" });
  const parents = new Map([
    ["L-20261122-41", up("2026-11-23T17:17:00Z")],          // went out two days ago
    ["L-20261124-41", up("2026-11-25T17:17:00Z")],          // goes out half an hour before the slot
    ["L-20261126-41", up("2026-11-27T17:17:00Z")],          // not public until Friday
    ["L-20261101-41", up("2026-11-02T17:17:00Z")],          // over a week ago
  ]);
  const queue = [v("old", "L-20261122-41"), v("future", "L-20261126-41"), v("today", "L-20261124-41"), v("stale", "L-20261101-41")];
  assert.equal(pickPromo(queue, parents, slot)?.id, "today");
  assert.equal(pickPromo([v("future", "L-20261126-41"), v("stale", "L-20261101-41")], parents, slot), null);
  assert.equal(pickPromo([v("nolong", "L-20261199-41")], parents, slot), null);           // its long is not uploaded yet
  assert.equal(pickPromo([v("old", "L-20261122-41"), v("mine", "L-20261122-41", at("2026-11-25T01:00:00Z")), v("today", "L-20261124-41")], parents, slot)?.id, "mine");
  // a channel without promos keeps the queue order
  assert.equal(pickPromo([v("a"), v("b")], new Map(), slot)?.id, "a");
  assert.match(withPromoLink("Hook line", "abc123"), /^Full story: https:\/\/youtu\.be\/abc123\n\nHook line$/);
});

// India Maps, 25 Nov 2026: slots 18:17 and 20:07 IST are under 3 h apart; the 18:17 upload must not fill 20:07
test("two slots under three hours apart each need their own upload", async () => {
  const { missedSlots } = await import("../lib/publishing.ts");
  const { postingPlan } = await import("../../apps/dashboard/src/lib/posting-plan.ts");
  const T = ["18:17", "20:07"];
  // 18:17 (12:47Z) missed, 20:07 (14:37Z) already scheduled: 18:17 is still caught up
  assert.deepEqual(missedSlots(at("2026-11-25T13:30:00Z"), T, [at("2026-11-25T14:37:00Z")]).map((d) => d.toISOString()), ["2026-11-25T12:47:00.000Z"]);
  // 18:17 uploaded, 20:07 missed: 20:07 is caught up
  assert.deepEqual(missedSlots(at("2026-11-25T14:50:00Z"), T, [at("2026-11-25T12:47:00Z")]).map((d) => d.toISOString()), ["2026-11-25T14:37:00.000Z"]);
  const video = (id: string, publishAt?: string) => ({ id, format: "short", style: {}, ...(publishAt ? { upload: { publishAt } } : {}) }) as never;
  const plan = postingPlan("short", [video("next")], [video("sent", "2026-11-25T12:47:00.000Z")],
    { uploadTimes: T, trendUploadTimes: [], longUploadTimes: [], longUploadDays: [] }, Date.parse("2026-11-25T09:00:00Z"));
  assert.equal(plan.find((p) => p.video)?.at, Date.parse("2026-11-25T14:37:00Z"));   // today 20:07, not tomorrow
});
